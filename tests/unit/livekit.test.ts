// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LIVEKIT_SIGNAL, sdpSchema } from "@/lib/validation/hire-chat";
import {
  LIVEKIT_TOKEN_TTL_SECONDS,
  liveKitConfig,
  liveKitTokenFor,
  roomForCall,
} from "@/server/livekit";

const config = {
  url: "wss://example-project.livekit.cloud",
  apiKey: "APIexample123",
  apiSecret: "a-long-example-secret-for-tests-only-000000",
};
const user = "00000000-0000-4000-8000-000000000001";
const call = "11111111-1111-4111-8111-111111111111";

const claims = (jwt: string) =>
  JSON.parse(Buffer.from(jwt.split(".")[1]!, "base64url").toString("utf8")) as Record<
    string,
    unknown
  > & { video: Record<string, unknown>; exp: number; nbf?: number; iat?: number };

describe("LiveKit settings", () => {
  it("is on only when all three values are set and the address is secure", () => {
    const env = {
      LIVEKIT_URL: config.url,
      LIVEKIT_API_KEY: config.apiKey,
      LIVEKIT_API_SECRET: config.apiSecret,
    };
    expect(liveKitConfig(env)).toEqual(config);
    expect(liveKitConfig({ ...env, LIVEKIT_URL: ` ${config.url} ` })?.url).toBe(config.url);
    expect(liveKitConfig({})).toBeNull();
    expect(liveKitConfig({ ...env, LIVEKIT_API_SECRET: "" })).toBeNull();
    expect(liveKitConfig({ ...env, LIVEKIT_API_KEY: undefined })).toBeNull();
    // Plain ws:// only for a server on this machine; never http or another host.
    expect(liveKitConfig({ ...env, LIVEKIT_URL: "ws://example-project.livekit.cloud" })).toBeNull();
    expect(
      liveKitConfig({ ...env, LIVEKIT_URL: "https://example-project.livekit.cloud" }),
    ).toBeNull();
    expect(liveKitConfig({ ...env, LIVEKIT_URL: "wss://evil.example/path?x=1" })).toBeNull();
    expect(liveKitConfig({ ...env, LIVEKIT_URL: "ws://127.0.0.1:7880" })?.url).toBe(
      "ws://127.0.0.1:7880",
    );
  });
});

describe("LiveKit join pass", () => {
  it("lets one person into one call's room, briefly, with camera and microphone only", async () => {
    const before = Math.floor(Date.now() / 1000);
    const c = claims(await liveKitTokenFor(config, user, call));
    expect(c.sub).toBe(user);
    expect(c.iss).toBe(config.apiKey);
    expect(c.video).toMatchObject({
      room: roomForCall(call),
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: false,
      canUpdateOwnMetadata: false,
      canPublishSources: ["camera", "microphone"],
    });
    for (const power of ["roomCreate", "roomAdmin", "roomList", "roomRecord"]) {
      expect(c.video[power] ?? false).toBe(false);
    }
    expect(c.exp - before).toBeGreaterThan(LIVEKIT_TOKEN_TTL_SECONDS - 5);
    expect(c.exp - before).toBeLessThanOrEqual(LIVEKIT_TOKEN_TTL_SECONDS + 5);
    expect(roomForCall(call)).toBe(`hire-call-${call}`);
  });

  it("never puts the secret in the pass", async () => {
    const jwt = await liveKitTokenFor(config, user, call);
    expect(jwt).not.toContain(config.apiSecret);
    expect(Buffer.from(jwt.split(".")[1]!, "base64url").toString()).not.toContain(config.apiSecret);
  });
});

describe("call marker", () => {
  it("a LiveKit call stores a fixed marker instead of connection details", () => {
    expect(LIVEKIT_SIGNAL.length).toBeGreaterThanOrEqual(10);
    expect(sdpSchema.safeParse(LIVEKIT_SIGNAL).success).toBe(true);
    expect(sdpSchema.safeParse("livekit:v2").success).toBe(false);
    expect(sdpSchema.safeParse("v=0\r\no=- 1 2 IN IP4 127.0.0.1").success).toBe(true);
  });
});

// --- Who gets a pass -------------------------------------------------------
const filters: [string, string][] = [];
let row: { id: string } | null = null;
let allowed = true;
vi.mock("@/server/rate-limit", () => ({
  RATE_LIMITS: { callServersPerUser: { limit: 40, windowSeconds: 600 } },
  consumeRateLimit: vi.fn(async () => allowed),
}));
vi.mock("@/server/auth", () => ({ getSessionUser: vi.fn() }));
vi.mock("@/server/supabase/server", () => ({ createSupabaseServerClient: vi.fn() }));
vi.mock("@/server/supabase/admin", () => ({
  createSupabaseAdminClient: () => {
    const q = {
      select: () => q,
      eq: (col: string, val: string) => (filters.push([col, val]), q),
      or: (expr: string) => (filters.push(["or", expr]), q),
      maybeSingle: async () => ({ data: row, error: null }),
    };
    return { from: (table: string) => (filters.push(["from", table]), q) };
  },
}));

describe("LiveKit join check", () => {
  const env = { ...process.env };
  beforeEach(() => {
    filters.length = 0;
    row = { id: call };
    allowed = true;
    process.env.LIVEKIT_URL = config.url;
    process.env.LIVEKIT_API_KEY = config.apiKey;
    process.env.LIVEKIT_API_SECRET = config.apiSecret;
  });
  afterEach(() => {
    process.env = { ...env };
  });

  it("gives a pass only for a live call this person is on", async () => {
    const { getLiveKitJoin } = await import("@/server/hire-chat");
    const result = await getLiveKitJoin(user, call);
    expect(result).toMatchObject({ ok: true, url: config.url });
    expect(filters).toEqual([
      ["from", "hire_calls"],
      ["id", call],
      ["status", "active"],
      ["or", `caller_id.eq.${user},callee_id.eq.${user}`],
    ]);
    if (result.ok) expect(claims(result.token).video.room).toBe(roomForCall(call));
  });

  it("refuses someone else's, a ringing or an ended call", async () => {
    const { getLiveKitJoin } = await import("@/server/hire-chat");
    row = null;
    expect(await getLiveKitJoin(user, call)).toEqual({
      ok: false,
      error: "This call has already ended.",
    });
  });

  it("refuses when rate limited or when LiveKit is not set up", async () => {
    const { getLiveKitJoin } = await import("@/server/hire-chat");
    allowed = false;
    expect((await getLiveKitJoin(user, call)).ok).toBe(false);
    allowed = true;
    delete process.env.LIVEKIT_API_SECRET;
    expect(await getLiveKitJoin(user, call)).toEqual({
      ok: false,
      error: "Video calls are not set up on this server.",
    });
    expect(filters).toEqual([]);
  });
});

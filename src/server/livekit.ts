import "server-only";
import { AccessToken, TrackSource } from "livekit-server-sdk";
import { z } from "zod";

/**
 * Video calls through LiveKit (https://livekit.io). When LIVEKIT_URL,
 * LIVEKIT_API_KEY and LIVEKIT_API_SECRET are set, a call's audio and video go
 * through LiveKit's servers instead of straight between the two browsers, so
 * calls connect on networks that block direct connections. Ringing, answering
 * and ending a call still go through our database exactly as before.
 *
 * The API secret never leaves the server. Each person gets a join pass for
 * one call's room only, valid for a few minutes, that can publish their camera
 * and microphone and nothing else.
 */

/** How long a join pass can be used to enter the room. A live call keeps going after it expires. */
export const LIVEKIT_TOKEN_TTL_SECONDS = 10 * 60;

export interface LiveKitConfig {
  url: string;
  apiKey: string;
  apiSecret: string;
}

const configSchema = z.object({
  // wss:// for the real service; plain ws:// only for a server on this machine (tests).
  url: z
    .string()
    .trim()
    .regex(
      /^(wss:\/\/[A-Za-z0-9.-]{1,200}(:\d{1,5})?\/?|ws:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?\/?)$/,
    ),
  apiKey: z.string().trim().min(3).max(200),
  apiSecret: z.string().trim().min(6).max(500),
});

/** The LiveKit settings, or null when calls should stay browser-to-browser. */
export function liveKitConfig(
  env: Record<string, string | undefined> = process.env,
): LiveKitConfig | null {
  const parsed = configSchema.safeParse(readEnv(env));
  return parsed.success ? parsed.data : null;
}

/** Strips quotes people paste by mistake and turns an https:// project address into wss://. */
function readEnv(env: Record<string, string | undefined>) {
  const clean = (v: string | undefined) =>
    (v ?? "")
      .trim()
      .replace(/^["']|["']$/g, "")
      .trim();
  return {
    url: clean(env.LIVEKIT_URL).replace(/^https:\/\//i, "wss://"),
    apiKey: clean(env.LIVEKIT_API_KEY),
    apiSecret: clean(env.LIVEKIT_API_SECRET),
  };
}

export type LiveKitStatus =
  | { mode: "p2p"; reason: "not_set" }
  | { mode: "p2p"; reason: "invalid"; problems: string[] }
  | { mode: "livekit"; host: string; keys: "accepted" | "rejected" | "unreachable" };

/**
 * Whether calls go through LiveKit and, if so, whether LiveKit accepts the
 * key and secret (one small "list rooms" request). Never returns the values.
 */
export async function liveKitStatus(
  env: Record<string, string | undefined> = process.env,
  fetcher: typeof fetch = fetch,
): Promise<LiveKitStatus> {
  const raw = readEnv(env);
  if (!raw.url && !raw.apiKey && !raw.apiSecret) return { mode: "p2p", reason: "not_set" };
  const config = liveKitConfig(env);
  if (!config) {
    const problems: string[] = [];
    if (!raw.url) problems.push("LIVEKIT_URL is empty");
    else if (!configSchema.shape.url.safeParse(raw.url).success)
      problems.push(
        "LIVEKIT_URL is not a LiveKit project address (it should look like wss://your-project.livekit.cloud, not the dashboard page link)",
      );
    if (!raw.apiKey) problems.push("LIVEKIT_API_KEY is empty");
    if (!raw.apiSecret) problems.push("LIVEKIT_API_SECRET is empty");
    else if (!configSchema.shape.apiSecret.safeParse(raw.apiSecret).success)
      problems.push("LIVEKIT_API_SECRET is too short");
    return { mode: "p2p", reason: "invalid", problems };
  }
  const host = new URL(config.url.replace(/^ws/, "http")).host;
  const token = new AccessToken(config.apiKey, config.apiSecret, { ttl: 60 });
  token.addGrant({ roomList: true });
  try {
    const res = await fetcher(
      `${config.url.replace(/^ws/, "http").replace(/\/$/, "")}/twirp/livekit.RoomService/ListRooms`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${await token.toJwt()}`,
          "Content-Type": "application/json",
        },
        body: "{}",
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      },
    );
    if (res.ok) return { mode: "livekit", host, keys: "accepted" };
    return {
      mode: "livekit",
      host,
      keys: res.status === 401 || res.status === 403 ? "rejected" : "unreachable",
    };
  } catch {
    return { mode: "livekit", host, keys: "unreachable" };
  }
}

/** One private room per call. */
export const roomForCall = (callId: string) => `hire-call-${callId}`;

/** A short-lived pass for `userId` to join the room of `callId`. */
export async function liveKitTokenFor(
  config: LiveKitConfig,
  userId: string,
  callId: string,
): Promise<string> {
  const token = new AccessToken(config.apiKey, config.apiSecret, {
    identity: userId,
    ttl: LIVEKIT_TOKEN_TTL_SECONDS,
  });
  token.addGrant({
    room: roomForCall(callId),
    roomJoin: true,
    roomCreate: false,
    roomList: false,
    roomAdmin: false,
    roomRecord: false,
    canPublish: true,
    canSubscribe: true,
    canPublishData: false,
    canUpdateOwnMetadata: false,
    canPublishSources: [TrackSource.CAMERA, TrackSource.MICROPHONE],
  });
  return token.toJwt();
}

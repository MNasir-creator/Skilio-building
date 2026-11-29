import { describe, expect, it, vi } from "vitest";
import { checkHealth } from "@/server/health";

const env = {
  NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
};

describe("checkHealth", () => {
  it("reports missing configuration without calling the network", async () => {
    const fetchImpl = vi.fn();
    const report = await checkHealth({}, fetchImpl);
    expect(report.supabase).toBe("not_configured");
    expect(report.missingEnv).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("reports connected when Supabase Auth answers", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    const report = await checkHealth(env, fetchImpl);
    expect(report).toEqual({ status: "ok", supabase: "connected" });
    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(String(url)).toBe("https://abc.supabase.co/auth/v1/health");
    expect(init.headers).toEqual({ apikey: "sb_publishable_test" });
  });

  it("reports unreachable on errors and never leaks the key", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("boom"));
    const report = await checkHealth(env, fetchImpl);
    expect(report.supabase).toBe("unreachable");
    expect(JSON.stringify(report)).not.toContain("sb_publishable_test");
  });
});

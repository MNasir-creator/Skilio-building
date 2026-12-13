import "server-only";
import { createHmac } from "node:crypto";
import { z } from "zod";
import type { IceServer } from "@/lib/validation/hire-chat";

/** How long a TURN password works. Long enough for one long call. */
export const TURN_TTL_SECONDS = 4 * 60 * 60;

const turnUrls = z
  .array(z.string().regex(/^turns?:[^\s,]{1,250}$/))
  .min(1)
  .max(4);

/**
 * Short-lived TURN credentials for one person (the "TURN REST API" scheme that
 * coturn's `use-auth-secret` and most hosted relays support). The shared
 * secret stays on the server; the browser only gets a username that ends at
 * `expires` and a password derived from it, so a leaked pair stops working.
 *
 * Returns nothing unless both `urls` (comma separated) and a secret of at
 * least 16 characters are set.
 */
export function turnServerFor(
  userId: string,
  urls: string | undefined,
  secret: string | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
): IceServer | null {
  if (!urls?.trim() || !secret || secret.length < 16) return null;
  const parsed = turnUrls.safeParse(
    urls
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean),
  );
  if (!parsed.success) return null;
  const username = `${nowSeconds + TURN_TTL_SECONDS}:${userId}`;
  const credential = createHmac("sha1", secret).update(username).digest("base64");
  return { urls: parsed.data, username, credential };
}

const cloudflareServer = z.object({
  urls: z.union([z.string(), z.array(z.string())]),
  username: z.string().min(1).max(512).optional(),
  credential: z.string().min(1).max(512).optional(),
});
const cloudflareReply = z.object({
  iceServers: z.union([cloudflareServer, z.array(cloudflareServer).min(1).max(8)]),
});
const turnUrl = /^turns?:[^\s]{1,250}$/;

/**
 * Short-lived relay credentials from Cloudflare's TURN service
 * (https://developers.cloudflare.com/realtime/turn/). The key id and API
 * token stay on the server; the browser gets a username and password that
 * expire after TURN_TTL_SECONDS.
 *
 * Returns nothing when the key is not set or Cloudflare does not answer in
 * time, so a call still works on networks that allow a direct connection.
 * Port 53 addresses are dropped: browsers block them and the attempt only
 * slows the call down.
 */
export async function cloudflareTurnServer(
  keyId: string | undefined,
  apiToken: string | undefined,
  fetcher: typeof fetch = fetch,
): Promise<IceServer | null> {
  if (!keyId?.trim() || !apiToken?.trim() || !/^[A-Za-z0-9_-]{8,128}$/.test(keyId.trim())) {
    return null;
  }
  try {
    const res = await fetcher(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${keyId.trim()}/credentials/generate-ice-servers`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ttl: TURN_TTL_SECONDS }),
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!res.ok) {
      console.error("TURN credentials request failed", res.status);
      return null;
    }
    const parsed = cloudflareReply.safeParse(await res.json());
    if (!parsed.success) return null;
    const servers = Array.isArray(parsed.data.iceServers)
      ? parsed.data.iceServers
      : [parsed.data.iceServers];
    for (const s of servers) {
      if (!s.username || !s.credential) continue;
      const urls = (Array.isArray(s.urls) ? s.urls : [s.urls]).filter(
        (u) => turnUrl.test(u) && !/:53(\?|$)/.test(u),
      );
      if (urls.length)
        return { urls: urls.slice(0, 8), username: s.username, credential: s.credential };
    }
    return null;
  } catch (e) {
    console.error("TURN credentials request failed", e instanceof Error ? e.name : "error");
    return null;
  }
}

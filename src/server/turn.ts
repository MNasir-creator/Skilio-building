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

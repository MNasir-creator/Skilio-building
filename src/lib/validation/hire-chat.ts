import { z } from "zod";

export { messageSchema } from "@/lib/validation/community";

/**
 * A WebRTC session description (SDP) passed between the two browsers. The
 * server never reads it; it only checks the shape and size before storing it.
 */
export const sdpSchema = z
  .string()
  .min(10, "The call could not be set up.")
  .max(20000, "The call could not be set up.")
  .refine((v) => v.startsWith("v=0"), "The call could not be set up.");

export type IceServer = { urls: string | string[]; username?: string; credential?: string };

/** Free public STUN servers: they only tell a browser its public address. */
export const DEFAULT_ICE_SERVERS: IceServer[] = [
  { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
  { urls: "stun:stun.cloudflare.com:3478" },
];

const iceUrl = z.string().regex(/^(stun|turn|turns):[^\s]{1,250}$/);
const iceServerSchema = z
  .object({
    urls: z.union([iceUrl, z.array(iceUrl).min(1).max(8)]),
    username: z.string().max(200).optional(),
    credential: z.string().max(500).optional(),
  })
  .strict();

/**
 * Reads WEBRTC_ICE_SERVERS (a JSON array, e.g. to add a TURN relay). Missing
 * or invalid values fall back to the free STUN servers.
 */
export function parseIceServers(raw: string | undefined): IceServer[] {
  if (!raw?.trim()) return DEFAULT_ICE_SERVERS;
  try {
    const parsed = z.array(iceServerSchema).min(1).max(8).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_ICE_SERVERS;
  } catch {
    return DEFAULT_ICE_SERVERS;
  }
}

/** Waiting time before an unanswered call counts as missed (the database allows 60 s). */
export const RING_SECONDS = 45;

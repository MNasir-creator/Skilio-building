import { z } from "zod";

export { messageSchema } from "@/lib/validation/community";

/**
 * Stored as the offer and answer of a call that runs through LiveKit, where
 * the browsers do not exchange connection details (10 characters: the
 * database's minimum).
 */
export const LIVEKIT_SIGNAL = "livekit:v1";

/**
 * A WebRTC session description (SDP) passed between the two browsers. The
 * server never reads it; it only checks the shape and size before storing it.
 */
export const sdpSchema = z
  .string()
  .min(10, "The call could not be set up.")
  .max(20000, "The call could not be set up.")
  .refine((v) => v.startsWith("v=0") || v === LIVEKIT_SIGNAL, "The call could not be set up.");

/** Why a ringing call stopped when it was not a refusal. */
export const endCallSchema = z.object({
  callId: z.uuid(),
  reason: z.enum(["timeout", "media"]).optional(),
});
export type EndCallReason = NonNullable<z.infer<typeof endCallSchema>["reason"]>;

export type IceServer = { urls: string | string[]; username?: string; credential?: string };

/** Free public STUN servers: they only tell a browser its public address. */
export const DEFAULT_ICE_SERVERS: IceServer[] = [
  { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
  { urls: "stun:stun.cloudflare.com:3478" },
];

const iceUrl = z.string().regex(/^(stun|turn|turns):[^\s]{1,250}$/);
// No username or password here: this list reaches every signed-in browser.
// A TURN relay gets short-lived passwords instead (WEBRTC_TURN_URLS and
// WEBRTC_TURN_SECRET, see src/server/turn.ts).
const iceServerSchema = z
  .object({ urls: z.union([iceUrl, z.array(iceUrl).min(1).max(8)]) })
  .strict();

/**
 * Reads WEBRTC_ICE_SERVERS (a JSON array of public STUN servers). Missing or
 * invalid values, including entries with a password, fall back to the free
 * STUN servers.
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

/** Who may take part in calls in this browser, and how calls travel. */
export type CallSession = {
  meId: string;
  iceServers: IceServer[];
  transport: "livekit" | "p2p";
} | null;

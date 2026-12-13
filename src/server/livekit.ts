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
  const parsed = configSchema.safeParse({
    url: env.LIVEKIT_URL ?? "",
    apiKey: env.LIVEKIT_API_KEY ?? "",
    apiSecret: env.LIVEKIT_API_SECRET ?? "",
  });
  return parsed.success ? parsed.data : null;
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

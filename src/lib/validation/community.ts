import { z } from "zod";
import { sniffFileType } from "@/lib/validation/portfolio";

const text = (max: number, message: string) => z.string().trim().max(max, message);

export const communitySettingsSchema = z.object({
  isListed: z.boolean(),
  headline: text(120, "Use 120 characters or fewer."),
  openToCollaborate: z.boolean(),
  collaborateNote: text(300, "Use 300 characters or fewer."),
});

export const connectionNoteSchema = text(300, "Use 300 characters or fewer.");

export const messageSchema = z
  .string()
  .trim()
  .min(1, "Write a message.")
  .max(2000, "Messages can be up to 2,000 characters.");

export const communitySearchSchema = z.object({
  q: text(80, "Too long.").optional(),
  skill: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .optional(),
  skillLevel: z.coerce.number().int().min(1).max(100).optional(),
  level: z.coerce.number().int().min(1).max(1000).optional(),
  verified: z.literal("1").optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  open: z.literal("1").optional(),
  page: z.coerce.number().int().min(1).max(50).optional(),
});

// Profile pictures: PNG, JPG or WebP up to 2 MB, checked by their bytes.
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;
export type AvatarMime = keyof typeof AVATAR_TYPES;

export function checkAvatar(
  bytes: Uint8Array,
  size: number,
): { ok: true; mime: AvatarMime } | { ok: false; message: string } {
  if (size <= 0) return { ok: false, message: "Choose a picture." };
  if (size > MAX_AVATAR_BYTES) return { ok: false, message: "Pictures can be up to 2 MB." };
  const mime = sniffFileType(bytes);
  if (mime === "image/png" || mime === "image/jpeg" || mime === "image/webp")
    return { ok: true, mime };
  return { ok: false, message: "Use a PNG, JPG or WebP picture." };
}

/** Up to two initials for a picture placeholder. */
export function initials(name: string): string {
  const parts = name
    .replace(/[_\-.]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const second = parts.length > 1 ? parts[parts.length - 1]![0] : "";
  return (first + (second ?? "")).toUpperCase();
}

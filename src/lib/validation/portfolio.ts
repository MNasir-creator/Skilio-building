import { z } from "zod";

export const JOB_STATUSES = [
  "unemployed_looking",
  "employed_open",
  "employed_not_looking",
  "student",
  "freelancer",
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const jobStatusLabel: Record<JobStatus, string> = {
  unemployed_looking: "Looking for work",
  employed_open: "Employed, open to offers",
  employed_not_looking: "Employed, not looking",
  student: "Student",
  freelancer: "Freelancer",
};

export const VISIBILITIES = ["public", "clients"] as const;
export type Visibility = (typeof VISIBILITIES)[number];
export const visibilityLabel: Record<Visibility, string> = {
  public: "Anyone who opens my portfolio",
  clients: "Signed-in clients only",
};

const text = (max: number, message: string) => z.string().trim().max(max, message);
const httpsUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || (/^https:\/\/[^\s<>"]+$/.test(v) && v.length <= 300),
    "Use an https:// link.",
  );

export const portfolioSchema = z.object({
  isPublic: z.boolean(),
  headline: text(120, "Use 120 characters or fewer."),
  about: text(3000, "Use 3,000 characters or fewer."),
  city: text(60, "Use 60 characters or fewer."),
  country: text(60, "Use 60 characters or fewer."),
  locationVisibility: z.enum(VISIBILITIES),
  jobStatus: z.union([z.enum(JOB_STATUSES), z.literal("")]),
  jobStatusVisibility: z.enum(VISIBILITIES),
  qualificationsVisibility: z.enum(VISIBILITIES),
});

export const contactSchema = z.object({
  email: z.email("Enter a valid email address.").max(254),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^\+?[0-9 ()-]{6,24}$/.test(v),
      "Use digits, spaces and + ( ) - only.",
    ),
});

export const itemSchema = z.object({
  title: text(120, "Use 120 characters or fewer.").min(1, "Give the project a title."),
  description: text(2000, "Use 2,000 characters or fewer."),
  url: httpsUrl,
});

export const qualificationSchema = z.object({
  title: text(120, "Use 120 characters or fewer.").min(1, "Name the qualification."),
  institution: text(120, "Use 120 characters or fewer."),
  year: z.union([z.literal(""), z.coerce.number().int().min(1950).max(2100)]),
});

export const companySchema = z.object({
  companyName: text(100, "Use 100 characters or fewer."),
  website: httpsUrl,
});

export const hireRequestSchema = z.object({
  title: text(120, "Use 120 characters or fewer.").min(3, "Give the request a short title."),
  message: text(3000, "Use 3,000 characters or fewer.").min(
    10,
    "Describe the work in a sentence or two.",
  ),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Choose 1 to 5 stars.").max(5, "Choose 1 to 5 stars."),
  comment: text(2000, "Use 2,000 characters or fewer."),
});

export const REPORT_REASONS = [
  "spam",
  "harassment",
  "fake",
  "inappropriate",
  "scam",
  "other",
] as const;
export const reportReasonLabel: Record<(typeof REPORT_REASONS)[number], string> = {
  spam: "Spam",
  harassment: "Harassment",
  fake: "Fake or misleading",
  inappropriate: "Inappropriate content",
  scam: "Scam or payment request",
  other: "Something else",
};
export const reportSchema = z.object({
  kind: z.enum(["profile", "review", "request"]),
  targetId: z.uuid(),
  reason: z.enum(REPORT_REASONS),
  details: text(1000, "Use 1,000 characters or fewer."),
});

export const searchSchema = z.object({
  q: text(80, "Too long.").optional(),
  skill: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .optional(),
  level: z.coerce.number().int().min(1).max(100).optional(),
  status: z.enum(JOB_STATUSES).optional(),
  country: text(60, "Too long.").optional(),
  verified: z.literal("1").optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  page: z.coerce.number().int().min(1).max(50).optional(),
});

// ---------------------------------------------------------------------------
// Files: only PDFs and common images, checked by their first bytes (the name
// and the browser's claimed type are not trusted).
// ---------------------------------------------------------------------------
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const FILE_TYPES = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;
export type FileMime = keyof typeof FILE_TYPES;

export function sniffFileType(bytes: Uint8Array): FileMime | null {
  const starts = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  if (starts([0x25, 0x50, 0x44, 0x46, 0x2d])) return "application/pdf"; // %PDF-
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (starts([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  return null;
}

/** A safe display name: no folders, control characters or odd symbols. */
export function cleanFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const cleaned = base
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N} ._()-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return cleaned.replace(/^\.+/, "") || "file";
}

export const uploadRequestSchema = z.object({
  target: z.enum(["item", "qualification"]),
  targetId: z.uuid(),
  fileName: z.string().min(1).max(300),
  size: z.number().int().min(1).max(MAX_FILE_BYTES, "Files can be up to 10 MB."),
  mime: z.enum(Object.keys(FILE_TYPES) as [FileMime, ...FileMime[]], {
    message: "Upload a PDF, PNG, JPG or WebP file.",
  }),
});

/** Whole-star rating to show, e.g. 4.3 → "4.3 out of 5". */
export function ratingText(average: number | null, count: number) {
  if (!count || average === null) return "No reviews yet";
  return `${average.toFixed(1)} out of 5 (${count} ${count === 1 ? "review" : "reviews"})`;
}

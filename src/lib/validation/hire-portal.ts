import { z } from "zod";
import { JOB_STATUSES } from "@/lib/validation/portfolio";

const slug = z.string().regex(/^[a-z0-9-]{1,40}$/, "Unknown skill.");

/** What kind of talent a client is looking for (Hire portal → Hiring needs). */
export const hiringNeedsSchema = z.object({
  skills: z.array(slug).max(8, "Choose up to 8 skills.").default([]),
  minLevel: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : v),
    z.coerce.number().int().min(1).max(100).optional(),
  ),
  jobStatus: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.enum(JOB_STATUSES, "Choose a job status.").optional(),
  ),
  country: z.string().trim().max(60, "Use up to 60 characters.").default(""),
  roleNote: z.string().trim().max(500, "Use up to 500 characters.").default(""),
});

export type HiringNeeds = z.infer<typeof hiringNeedsSchema>;

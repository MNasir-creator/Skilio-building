import { z } from "zod";

export const LEAD_BASES = ["consent", "contract", "legitimate_interest", "public_record"] as const;
export type LeadBasis = (typeof LEAD_BASES)[number];
export const leadBasisLabel: Record<LeadBasis, string> = {
  consent: "Consent from the business",
  contract: "Contract or data licence that allows sharing",
  legitimate_interest: "Legitimate interest (documented assessment)",
  public_record: "Official public register",
};

const text = (max: number, message: string) => z.string().trim().max(max, message);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");

export const leadSchema = z
  .object({
    businessName: text(120, "Use 120 characters or fewer.").min(2, "Name the business."),
    industry: text(60, "Use 60 characters or fewer.").min(2, "Add the industry."),
    city: text(60, "Use 60 characters or fewer."),
    country: text(60, "Use 60 characters or fewer.").min(2, "Add the country."),
    summary: text(1000, "Use 1,000 characters or fewer."),
    website: z
      .string()
      .trim()
      .refine(
        (v) => v === "" || (/^https:\/\/[^\s<>"]+$/.test(v) && v.length <= 200),
        "Use an https:// link.",
      ),
    contactName: text(100, "Use 100 characters or fewer."),
    contactEmail: z.union([z.literal(""), z.email("Enter a valid email address.").max(254)]),
    contactPhone: z
      .string()
      .trim()
      .refine(
        (v) => v === "" || /^\+?[0-9 ()-]{6,24}$/.test(v),
        "Use digits, spaces and + ( ) - only.",
      ),
    source: text(300, "Use 300 characters or fewer.").min(3, "Say where this lead comes from."),
    lawfulBasis: z.enum(LEAD_BASES, { message: "Choose the lawful basis." }),
    basisDetails: text(1000, "Use 1,000 characters or fewer.").min(
      3,
      "Describe the proof (for example the consent form or licence).",
    ),
    checkedOn: date,
    expiresOn: date,
  })
  .refine((v) => v.website || v.contactEmail || v.contactPhone, {
    path: ["contactEmail"],
    message: "Add at least an email, a phone number or a website.",
  })
  .refine((v) => v.expiresOn > v.checkedOn, {
    path: ["expiresOn"],
    message: "The expiry must be after the check date.",
  });

export const removalSchema = z
  .object({
    name: text(100, "Use 100 characters or fewer.").min(2, "Enter your name."),
    email: z.email("Enter a valid email address.").max(254),
    businessName: text(120, "Use 120 characters or fewer."),
    website: text(200, "Use 200 characters or fewer."),
    details: text(2000, "Use 2,000 characters or fewer."),
  })
  .refine((v) => v.businessName || v.website, {
    path: ["businessName"],
    message: "Name the business or its website.",
  });

export const leadSearchSchema = z.object({
  q: text(80, "Too long.").optional(),
  industry: text(60, "Too long.").optional(),
  country: text(60, "Too long.").optional(),
  city: text(60, "Too long.").optional(),
  page: z.coerce.number().int().min(1).max(50).optional(),
});

/**
 * Single source of truth for the product name and public site metadata.
 * Rename the product here only.
 */
export const siteConfig = {
  name: "Skilio",
  tagline: "Learn in-demand technical skills by doing.",
  description:
    "Learn data science and other technical skills, solve problems, build verified work and get hired.",
} as const;

export type SiteConfig = typeof siteConfig;

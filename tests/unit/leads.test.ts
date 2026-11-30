import { describe, expect, it } from "vitest";
import { leadSchema, removalSchema } from "@/lib/validation/leads";

const lead = {
  businessName: "Acme Bakery",
  industry: "Food",
  city: "Lisbon",
  country: "Portugal",
  summary: "",
  website: "",
  contactName: "",
  contactEmail: "owner@acme.example",
  contactPhone: "",
  source: "Signed partner form",
  lawfulBasis: "consent",
  basisDetails: "Owner opted in on 2026-11-01",
  checkedOn: "2026-11-30",
  expiresOn: "2027-11-30",
};

describe("lead listings", () => {
  it("need a source, a lawful basis, proof and dates", () => {
    expect(leadSchema.safeParse(lead).success).toBe(true);
    expect(leadSchema.safeParse({ ...lead, source: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, basisDetails: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, lawfulBasis: "we scraped it" }).success).toBe(false);
  });
  it("expire after they were checked", () => {
    expect(leadSchema.safeParse({ ...lead, expiresOn: "2026-11-30" }).success).toBe(false);
  });
  it("need some way to reach the business", () => {
    expect(leadSchema.safeParse({ ...lead, contactEmail: "" }).success).toBe(false);
    expect(
      leadSchema.safeParse({ ...lead, contactEmail: "", website: "https://acme.example" }).success,
    ).toBe(true);
    expect(leadSchema.safeParse({ ...lead, website: "http://insecure.example" }).success).toBe(
      false,
    );
  });
});

describe("removal requests", () => {
  const r = {
    name: "A Owner",
    email: "a@acme.example",
    businessName: "Acme",
    website: "",
    details: "",
  };
  it("need a name, an email and the business or website", () => {
    expect(removalSchema.safeParse(r).success).toBe(true);
    expect(removalSchema.safeParse({ ...r, email: "nope" }).success).toBe(false);
    expect(removalSchema.safeParse({ ...r, businessName: "", website: "" }).success).toBe(false);
    expect(
      removalSchema.safeParse({ ...r, businessName: "", website: "acme.example" }).success,
    ).toBe(true);
  });
});

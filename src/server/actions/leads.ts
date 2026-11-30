"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/components/forms/form-state";
import { leadSchema, removalSchema } from "@/lib/validation/leads";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import { RATE_LIMITS, consumeRateLimit } from "@/server/rate-limit";
import { viewLead } from "@/server/leads";
import { getClientIp } from "@/server/request";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};
const isUuid = (v: string) => z.uuid().safeParse(v).success;
const NOT_ALLOWED: FormState = {
  status: "error",
  message: "You do not have permission to do that.",
};

async function adminUser() {
  const { user } = await requireOnboardedUser("/admin/leads");
  if (!(await isAdmin())) return null;
  const { limit, windowSeconds } = RATE_LIMITS.adminPerUser;
  if (!(await consumeRateLimit(`adminPerUser:${user.id}`, limit, windowSeconds))) return null;
  return user;
}

/** Public, no login: a business asks to be removed. Never says whether it matched. */
export async function requestRemovalAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = {
    name: text(formData, "name"),
    email: text(formData, "email").trim(),
    businessName: text(formData, "businessName"),
    website: text(formData, "website"),
    details: text(formData, "details"),
  };
  const parsed = removalSchema.safeParse(values);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return { status: "error", fields: { [String(issue.path[0])]: issue.message }, values };
  }
  const ip = await getClientIp();
  const { limit, windowSeconds } = RATE_LIMITS.removalRequestPerIp;
  if (!(await consumeRateLimit(`removalRequestPerIp:${ip}`, limit, windowSeconds))) {
    return {
      status: "error",
      message: "Too many requests from this connection. Please try again later.",
      values,
    };
  }
  const { error } = await createSupabaseAdminClient().rpc("request_lead_removal", {
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_business: parsed.data.businessName,
    p_website: parsed.data.website,
    p_details: parsed.data.details,
  });
  if (error) {
    console.error("removal request failed", error.message);
    return {
      status: "error",
      message: "Your request could not be sent. Please try again.",
      values,
    };
  }
  return {
    status: "success",
    message:
      "Thank you. If we list a business matching these details, it is hidden now, and a person will confirm the removal within 7 days.",
  };
}

export async function saveLeadAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await adminUser();
  if (!user) return NOT_ALLOWED;
  const id = text(formData, "leadId");
  const values = Object.fromEntries(
    [
      "businessName",
      "industry",
      "city",
      "country",
      "summary",
      "website",
      "contactName",
      "contactEmail",
      "contactPhone",
      "source",
      "lawfulBasis",
      "basisDetails",
      "checkedOn",
      "expiresOn",
    ].map((k) => [k, text(formData, k)]),
  );
  const parsed = leadSchema.safeParse(values);
  if (id && !isUuid(id)) return { status: "error", message: "Unknown lead." };
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    return { status: "error", fields: { [String(issue.path[0])]: issue.message }, values };
  }
  const v = parsed.data;
  const { error } = await createSupabaseAdminClient().rpc("save_lead", {
    p_admin: user.id,
    p_lead: id || null,
    p: {
      business_name: v.businessName,
      industry: v.industry,
      city: v.city,
      country: v.country,
      summary: v.summary,
      website: v.website,
      contact_name: v.contactName,
      contact_email: v.contactEmail,
      contact_phone: v.contactPhone,
      source: v.source,
      lawful_basis: v.lawfulBasis,
      basis_details: v.basisDetails,
      checked_on: v.checkedOn,
      expires_on: v.expiresOn,
    },
  });
  if (error) {
    console.error("save lead failed", error.message);
    return { status: "error", message: "The lead could not be saved.", values };
  }
  revalidatePath("/admin/leads");
  return { status: "success", message: "Saved. It stays hidden until it is approved." };
}

export async function reviewLeadAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await adminUser();
  if (!user) return NOT_ALLOWED;
  const id = text(formData, "leadId");
  if (!isUuid(id)) return { status: "error", message: "Unknown lead." };
  const { error } = await createSupabaseAdminClient().rpc("review_lead", {
    p_admin: user.id,
    p_lead: id,
    p_approve: text(formData, "decision") === "approve",
  });
  if (error) return { status: "error", message: "That could not be done." };
  revalidatePath("/admin/leads");
  revalidatePath("/leads");
  return { status: "success" };
}

export async function processRemovalAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await adminUser();
  if (!user) return NOT_ALLOWED;
  const id = text(formData, "requestId");
  if (!isUuid(id)) return { status: "error", message: "Unknown request." };
  const { error } = await createSupabaseAdminClient().rpc("process_removal", {
    p_admin: user.id,
    p_request: id,
    p_remove: text(formData, "decision") === "remove",
    p_note: text(formData, "note").slice(0, 500),
  });
  if (error) return { status: "error", message: "That could not be done." };
  revalidatePath("/admin/leads");
  revalidatePath("/leads");
  return { status: "success" };
}

export async function attachRemovalAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await adminUser();
  if (!user) return NOT_ALLOWED;
  const request = text(formData, "requestId");
  const lead = text(formData, "leadId");
  if (!isUuid(request) || !isUuid(lead)) return { status: "error", message: "Choose a lead." };
  const { error } = await createSupabaseAdminClient().rpc("attach_removal", {
    p_admin: user.id,
    p_request: request,
    p_lead: lead,
  });
  if (error) return { status: "error", message: "That could not be done." };
  revalidatePath("/admin/leads");
  return { status: "success" };
}

/** Opens a lead's contact details (Premium, within the monthly limit; logged). */
export async function openLeadAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireOnboardedUser("/leads");
  const id = text(formData, "leadId");
  const result = await viewLead(id);
  if (!result.ok) {
    return {
      status: "error",
      message:
        result.reason === "premium_required"
          ? "Leads are part of Premium."
          : result.reason === "view_limit"
            ? "You have opened this month's limit of leads. It resets on the 1st."
            : "This lead is no longer available.",
    };
  }
  const l = result.lead;
  revalidatePath("/leads");
  return {
    status: "success",
    values: {
      contactName: l.contact_name,
      contactEmail: l.contact_email ?? "",
      contactPhone: l.contact_phone ?? "",
      website: l.website ?? "",
      source: l.source,
      lawfulBasis: l.lawful_basis,
      checkedOn: l.checked_on,
      expiresOn: l.expires_on,
    },
  };
}

import "server-only";
import { z } from "zod";
import type { LeadBasis } from "@/lib/validation/leads";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

export interface LeadCard {
  id: string;
  business_name: string;
  industry: string;
  city: string;
  country: string;
  summary: string;
  has_email: boolean;
  has_phone: boolean;
  has_website: boolean;
  checked_on: string;
  expires_on: string;
  is_sample: boolean;
  viewed_this_month: boolean;
}

export const LEADS_PAGE_SIZE = 24;

/** Premium only (the database refuses everyone else). No contact details. */
export async function searchLeads(f: {
  q?: string;
  industry?: string;
  country?: string;
  city?: string;
  page?: number;
}) {
  const supabase = await createSupabaseServerClient();
  const page = f.page ?? 1;
  const [{ data, error }, filters, quota] = await Promise.all([
    supabase.rpc("lead_search", {
      p_query: f.q || null,
      p_industry: f.industry || null,
      p_country: f.country || null,
      p_city: f.city || null,
      p_limit: LEADS_PAGE_SIZE + 1,
      p_offset: (page - 1) * LEADS_PAGE_SIZE,
    }),
    supabase.rpc("lead_filters"),
    supabase.rpc("lead_quota"),
  ]);
  if (error) throw new Error("Leads are not available right now.");
  const f0 = (filters.data as { industries: string[]; countries: string[] }[] | null)?.[0];
  const q0 = (quota.data as { used: number; monthly_limit: number }[] | null)?.[0];
  return {
    leads: (data ?? []) as LeadCard[],
    industries: f0?.industries ?? [],
    countries: f0?.countries ?? [],
    used: q0?.used ?? 0,
    limit: q0?.monthly_limit ?? 50,
  };
}

export interface LeadDetail {
  id: string;
  business_name: string;
  industry: string;
  city: string;
  country: string;
  summary: string;
  website: string | null;
  contact_name: string;
  contact_email: string | null;
  contact_phone: string | null;
  source: string;
  lawful_basis: LeadBasis;
  checked_on: string;
  expires_on: string;
  is_sample: boolean;
}

/** Opens one lead: Premium, listed, within the limit; logged by the database. */
export async function viewLead(
  id: string,
): Promise<
  | { ok: true; lead: LeadDetail }
  | { ok: false; reason: "premium_required" | "view_limit" | "not_found" }
> {
  if (!z.uuid().safeParse(id).success) return { ok: false, reason: "not_found" };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("view_lead", { p_lead: id });
  if (error) {
    if (error.message.includes("premium_required"))
      return { ok: false, reason: "premium_required" };
    if (error.message.includes("view_limit")) return { ok: false, reason: "view_limit" };
    return { ok: false, reason: "not_found" };
  }
  const lead = ((data ?? []) as LeadDetail[])[0];
  return lead ? { ok: true, lead } : { ok: false, reason: "not_found" };
}

export async function getLeadQuota() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.rpc("lead_quota");
  return (
    (data as { used: number; monthly_limit: number }[] | null)?.[0] ?? {
      used: 0,
      monthly_limit: 50,
    }
  );
}

// ---------------------------------------------------------------------------
// Admins (the caller must be checked with requireAdmin first)
// ---------------------------------------------------------------------------
export interface AdminLead extends LeadDetail {
  review: "pending" | "approved" | "rejected";
  on_hold: boolean;
  removed_at: string | null;
  basis_details: string;
}

export async function adminListLeads(): Promise<AdminLead[]> {
  const { data } = await createSupabaseAdminClient()
    .from("lead_listings")
    .select(
      "id, business_name, industry, city, country, summary, website, contact_name, contact_email, contact_phone, source, lawful_basis, basis_details, checked_on, expires_on, is_sample, review, on_hold, removed_at",
    )
    .is("removed_at", null)
    .order("created_at", { ascending: false })
    .limit(200);
  return (data ?? []) as AdminLead[];
}

export interface RemovalRequestView {
  id: string;
  requester_name: string;
  requester_email: string;
  business_name: string;
  website: string;
  details: string;
  matched_lead_ids: string[];
  status: "pending" | "removed" | "rejected";
  due_at: string;
  created_at: string;
  admin_note: string | null;
}

export async function adminListRemovals(): Promise<RemovalRequestView[]> {
  const { data } = await createSupabaseAdminClient()
    .from("lead_removal_requests")
    .select(
      "id, requester_name, requester_email, business_name, website, details, matched_lead_ids, status, due_at, created_at, admin_note",
    )
    .order("status")
    .order("due_at")
    .limit(100);
  return (data ?? []) as RemovalRequestView[];
}

export async function adminRecentViews() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("lead_access_log")
    .select("id, lead_id, user_id, counted, viewed_at")
    .order("viewed_at", { ascending: false })
    .limit(50);
  const rows = data ?? [];
  const userIds = [...new Set(rows.map((r) => r.user_id).filter(Boolean) as string[])];
  const leadIds = [...new Set(rows.map((r) => r.lead_id).filter(Boolean) as string[])];
  const [{ data: users }, { data: leads }] = await Promise.all([
    userIds.length
      ? admin.from("profiles").select("id, username").in("id", userIds)
      : Promise.resolve({ data: [] }),
    leadIds.length
      ? admin.from("lead_listings").select("id, business_name").in("id", leadIds)
      : Promise.resolve({ data: [] }),
  ]);
  const uname = new Map(
    (users ?? []).map((u: { id: string; username: string }) => [u.id, u.username]),
  );
  const lname = new Map(
    (leads ?? []).map((l: { id: string; business_name: string }) => [l.id, l.business_name]),
  );
  return rows.map((r) => ({
    id: r.id as number,
    user: r.user_id ? (uname.get(r.user_id) ?? "deleted") : "deleted",
    lead: r.lead_id ? (lname.get(r.lead_id) ?? "removed") : "removed",
    counted: r.counted as boolean,
    viewed_at: r.viewed_at as string,
  }));
}

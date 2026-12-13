import "server-only";
import { z } from "zod";
import { readPublicEnv } from "@/lib/env";
import type { JobStatus, Visibility } from "@/lib/validation/portfolio";
import { getSessionUser } from "@/server/auth";
import { createSupabaseAdminClient } from "@/server/supabase/admin";
import { createSupabaseServerClient } from "@/server/supabase/server";

const configured = () => readPublicEnv().ok;

// ---------------------------------------------------------------------------
// The owner's own portfolio (RLS: owner only)
// ---------------------------------------------------------------------------
export interface OwnPortfolio {
  isPublic: boolean;
  hiddenByAdmin: boolean;
  hiddenReason: string | null;
  headline: string;
  about: string;
  city: string;
  country: string;
  locationVisibility: Visibility;
  jobStatus: JobStatus | null;
  jobStatusVisibility: Visibility;
  qualificationsVisibility: Visibility;
  contact: { email: string; phone: string } | null;
  items: { id: string; title: string; description: string; url: string | null }[];
  qualifications: { id: string; title: string; institution: string; year: number | null }[];
  files: {
    id: string;
    file_name: string;
    mime_type: string;
    size_bytes: number;
    item_id: string | null;
    qualification_id: string | null;
  }[];
}

export async function getOwnPortfolio(): Promise<OwnPortfolio> {
  const supabase = await createSupabaseServerClient();
  const [po, contact, items, quals, files] = await Promise.all([
    supabase.from("portfolios").select("*").maybeSingle(),
    supabase.from("portfolio_contacts").select("email, phone").maybeSingle(),
    supabase
      .from("portfolio_items")
      .select("id, title, description, url")
      .order("position")
      .order("created_at"),
    supabase
      .from("qualifications")
      .select("id, title, institution, year")
      .order("position")
      .order("created_at"),
    supabase
      .from("portfolio_files")
      .select("id, file_name, mime_type, size_bytes, item_id, qualification_id")
      .order("created_at"),
  ]);
  const p = po.data;
  return {
    isPublic: p?.is_public ?? false,
    hiddenByAdmin: p?.hidden_by_admin ?? false,
    hiddenReason: p?.hidden_reason ?? null,
    headline: p?.headline ?? "",
    about: p?.about ?? "",
    city: p?.city ?? "",
    country: p?.country ?? "",
    locationVisibility: p?.location_visibility ?? "clients",
    jobStatus: p?.job_status ?? null,
    jobStatusVisibility: p?.job_status_visibility ?? "clients",
    qualificationsVisibility: p?.qualifications_visibility ?? "clients",
    contact: contact.data ? { email: contact.data.email, phone: contact.data.phone ?? "" } : null,
    items: (items.data ?? []) as OwnPortfolio["items"],
    qualifications: (quals.data ?? []) as OwnPortfolio["qualifications"],
    files: (files.data ?? []) as OwnPortfolio["files"],
  };
}

// ---------------------------------------------------------------------------
// What others see (database applies every rule; null = not visible)
// ---------------------------------------------------------------------------
export interface PortfolioFileRef {
  id: string;
  file_name: string;
  mime_type: string;
}
export interface PublicPortfolio {
  user_id: string;
  username: string;
  display_name: string;
  headline: string;
  about: string;
  is_public: boolean;
  hidden_by_admin: boolean;
  is_owner: boolean;
  viewer_is_client: boolean;
  location: { city: string; country: string } | null;
  job_status: JobStatus | null;
  qualifications_hidden: boolean;
  qualifications: {
    id: string;
    title: string;
    institution: string;
    year: number | null;
    files: PortfolioFileRef[];
  }[];
  items: {
    id: string;
    title: string;
    description: string;
    url: string | null;
    files: PortfolioFileRef[];
  }[];
  skills: { name: string; level: number }[];
  verified_projects: { title: string; kind: string; verified_at: string }[];
  event_medals: { hackathon: string; slug: string; medal: "gold" | "silver" | "bronze" }[];
  rating: { average: number | null; count: number };
  reviews: {
    id: string;
    rating: number;
    comment: string;
    reply: string | null;
    client: string;
    created_at: string;
  }[];
}

export async function getPublicPortfolio(username: string): Promise<PublicPortfolio | null> {
  if (!configured() || !/^[a-z0-9_]{3,30}$/.test(username)) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("public_portfolio", { p_username: username });
  if (error) {
    console.error("portfolio: read failed", error.message);
    throw new Error("Could not load this portfolio.");
  }
  if (!data) return null;
  const p = data as PublicPortfolio;
  return {
    ...p,
    rating: {
      average: p.rating?.average === null ? null : Number(p.rating?.average),
      count: Number(p.rating?.count ?? 0),
    },
  };
}

export interface TalentResult {
  username: string;
  display_name: string;
  headline: string;
  city: string;
  country: string;
  job_status: JobStatus | null;
  rating: number | null;
  review_count: number;
  verified_count: number;
  top_skills: { name: string; slug: string; level: number }[];
}

export interface TalentFilters {
  q?: string;
  skill?: string;
  level?: number;
  status?: JobStatus;
  country?: string;
  verified?: boolean;
  rating?: number;
  /** Any of these skills (Hire portal matches); people matching more come first. */
  skills?: string[];
  page?: number;
}

export const SEARCH_PAGE_SIZE = 20;

/** Clients and admins only (the database refuses everyone else). */
export async function searchTalent(f: TalentFilters): Promise<TalentResult[]> {
  const supabase = await createSupabaseServerClient();
  const page = f.page ?? 1;
  const { data, error } = await supabase.rpc("search_talent", {
    p_query: f.q || null,
    p_skill: f.skill || null,
    p_min_level: f.level ?? null,
    p_job_status: f.status ?? null,
    p_country: f.country || null,
    p_verified_only: f.verified ?? false,
    p_min_rating: f.rating ?? null,
    p_skills: f.skills?.length ? f.skills : null,
    p_limit: SEARCH_PAGE_SIZE + 1,
    p_offset: (page - 1) * SEARCH_PAGE_SIZE,
  });
  if (error) {
    console.error("talent search failed", error.message);
    throw new Error("Search is not available right now.");
  }
  return ((data ?? []) as TalentResult[]).map((r) => ({
    ...r,
    rating: r.rating === null ? null : Number(r.rating),
    review_count: Number(r.review_count),
    verified_count: Number(r.verified_count),
  }));
}

export async function listSkills(): Promise<{ slug: string; name: string }[]> {
  if (!configured()) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("skills").select("slug, name").order("position");
  return (data ?? []) as { slug: string; name: string }[];
}

// ---------------------------------------------------------------------------
// Clients
// ---------------------------------------------------------------------------
export async function getOwnCompany(): Promise<{ companyName: string; website: string }> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("client_profiles")
    .select("company_name, website")
    .maybeSingle();
  return { companyName: data?.company_name ?? "", website: data?.website ?? "" };
}

export async function getOwnHiringRestriction(): Promise<{
  suspended: boolean;
  reason: string;
} | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("hiring_restrictions")
    .select("suspended, reason")
    .maybeSingle();
  return data?.suspended ? { suspended: true, reason: data.reason } : null;
}

// ---------------------------------------------------------------------------
// Hire requests (RLS: the two sides only)
// ---------------------------------------------------------------------------
export type RequestStatus = "pending" | "accepted" | "declined" | "withdrawn" | "completed";
export interface HireRequestView {
  id: string;
  title: string;
  message: string;
  status: RequestStatus;
  created_at: string;
  role: "client" | "learner";
  other: { id: string; name: string; username: string | null; hasAvatar: boolean };
  review: {
    id: string;
    rating: number;
    comment: string;
    reply: string | null;
    hidden: boolean;
  } | null;
  contact: { email: string; phone: string | null } | null;
}

export async function listMyRequests(): Promise<HireRequestView[]> {
  if (!configured()) return [];
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("hire_requests")
    .select(
      "id, title, message, status, created_at, client_id, learner_id, talent_reviews (id, rating, comment, reply, hidden)",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  type Row = {
    id: string;
    title: string;
    message: string;
    status: RequestStatus;
    created_at: string;
    client_id: string;
    learner_id: string;
    talent_reviews: HireRequestView["review"] | NonNullable<HireRequestView["review"]>[];
  };
  const rows = (data ?? []) as unknown as Row[];
  const others = [
    ...new Set(rows.map((r) => (r.client_id === user.id ? r.learner_id : r.client_id))),
  ];
  // Names of the other side (display name or company); never contact details.
  const names = new Map<string, { name: string; username: string | null; hasAvatar: boolean }>();
  if (others.length) {
    const admin = createSupabaseAdminClient();
    const [{ data: profiles }, { data: companies }] = await Promise.all([
      admin.from("profiles").select("id, username, display_name, avatar_path").in("id", others),
      admin.from("client_profiles").select("user_id, company_name").in("user_id", others),
    ]);
    const company = new Map(
      (companies ?? []).map((c) => [c.user_id as string, c.company_name as string]),
    );
    for (const p of profiles ?? []) {
      names.set(p.id, {
        name: company.get(p.id) || p.display_name || p.username,
        username: p.username,
        hasAvatar: Boolean(p.avatar_path),
      });
    }
  }
  return Promise.all(
    rows.map(async (r) => {
      const role = r.client_id === user.id ? "client" : "learner";
      const otherId = role === "client" ? r.learner_id : r.client_id;
      const review = Array.isArray(r.talent_reviews)
        ? (r.talent_reviews[0] ?? null)
        : r.talent_reviews;
      let contact: HireRequestView["contact"] = null;
      if (role === "client" && (r.status === "accepted" || r.status === "completed")) {
        // The database decides: rows only for this client's accepted request, no block.
        const { data: c } = await supabase.rpc("hire_request_contact", { p_request: r.id });
        const first = (c as { email: string; phone: string | null }[] | null)?.[0];
        contact = first ?? null;
      }
      return {
        id: r.id,
        title: r.title,
        message: r.message,
        status: r.status,
        created_at: r.created_at,
        role,
        other: {
          id: otherId,
          ...(names.get(otherId) ?? { name: "Deleted account", username: null, hasAvatar: false }),
        },
        review,
        contact,
      } satisfies HireRequestView;
    }),
  );
}

export async function listMyBlocks(): Promise<{ id: string; username: string }[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("blocks").select("blocked_id");
  const ids = (data ?? []).map((b) => b.blocked_id as string);
  if (!ids.length) return [];
  const { data: profiles } = await createSupabaseAdminClient()
    .from("profiles")
    .select("id, username")
    .in("id", ids);
  return (profiles ?? []) as { id: string; username: string }[];
}

// ---------------------------------------------------------------------------
// Notifications (RLS: owner only)
// ---------------------------------------------------------------------------
export interface NotificationView {
  id: number;
  kind: string;
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

export async function listNotifications(): Promise<NotificationView[]> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("notifications")
    .select("id, kind, title, body, link, read_at, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  return (data ?? []) as NotificationView[];
}

export async function unreadNotificationCount(): Promise<number> {
  if (!configured()) return 0;
  const supabase = await createSupabaseServerClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .is("read_at", null);
  return count ?? 0;
}

// ---------------------------------------------------------------------------
// Moderation (the caller must be checked with requireAdmin first)
// ---------------------------------------------------------------------------
export interface ReportView {
  id: string;
  target_kind: "profile" | "review" | "request";
  target_id: string;
  target_user_id: string | null;
  target_username: string | null;
  reporter_username: string | null;
  reason: string;
  details: string;
  status: "open" | "actioned" | "dismissed";
  resolution: string | null;
  created_at: string;
  excerpt: string;
}

export async function getModerationQueue(status: "open" | "closed"): Promise<ReportView[]> {
  const admin = createSupabaseAdminClient();
  let query = admin
    .from("reports")
    .select(
      "id, target_kind, target_id, target_user_id, reporter_id, reason, details, status, resolution, created_at",
    )
    .order("created_at", { ascending: status === "open" })
    .limit(100);
  query = status === "open" ? query.eq("status", "open") : query.neq("status", "open");
  const { data } = await query;
  const rows = data ?? [];
  const userIds = [
    ...new Set(rows.flatMap((r) => [r.target_user_id, r.reporter_id]).filter(Boolean) as string[]),
  ];
  const { data: profiles } = userIds.length
    ? await admin.from("profiles").select("id, username").in("id", userIds)
    : { data: [] as { id: string; username: string }[] };
  const names = new Map((profiles ?? []).map((p) => [p.id, p.username]));
  const reviewIds = rows.filter((r) => r.target_kind === "review").map((r) => r.target_id);
  const requestIds = rows.filter((r) => r.target_kind === "request").map((r) => r.target_id);
  const [{ data: reviews }, { data: requests }] = await Promise.all([
    reviewIds.length
      ? admin.from("talent_reviews").select("id, rating, comment, hidden").in("id", reviewIds)
      : Promise.resolve({
          data: [] as { id: string; rating: number; comment: string; hidden: boolean }[],
        }),
    requestIds.length
      ? admin.from("hire_requests").select("id, title, message").in("id", requestIds)
      : Promise.resolve({ data: [] as { id: string; title: string; message: string }[] }),
  ]);
  const reviewText = new Map(
    (reviews ?? []).map((r) => [r.id, `${r.rating}★ ${r.comment}${r.hidden ? " (hidden)" : ""}`]),
  );
  const requestText = new Map((requests ?? []).map((r) => [r.id, `${r.title}: ${r.message}`]));
  return rows.map((r) => ({
    id: r.id,
    target_kind: r.target_kind,
    target_id: r.target_id,
    target_user_id: r.target_user_id,
    target_username: r.target_user_id ? (names.get(r.target_user_id) ?? null) : null,
    reporter_username: r.reporter_id ? (names.get(r.reporter_id) ?? null) : null,
    reason: r.reason,
    details: r.details,
    status: r.status,
    resolution: r.resolution,
    created_at: r.created_at,
    excerpt:
      r.target_kind === "review"
        ? (reviewText.get(r.target_id) ?? "Deleted review")
        : r.target_kind === "request"
          ? (requestText.get(r.target_id) ?? "Deleted request")
          : "",
  }));
}

export async function listModeratedPeople(): Promise<
  {
    user_id: string;
    username: string | null;
    kind: "hidden_portfolio" | "suspended" | "hidden_community";
    reason: string;
  }[]
> {
  const admin = createSupabaseAdminClient();
  const [{ data: hidden }, { data: suspended }, { data: community }] = await Promise.all([
    admin.from("portfolios").select("user_id, hidden_reason").eq("hidden_by_admin", true),
    admin.from("hiring_restrictions").select("user_id, reason").eq("suspended", true),
    admin.from("community_profiles").select("user_id").eq("hidden_by_admin", true),
  ]);
  const ids = [
    ...(hidden ?? []).map((h) => h.user_id as string),
    ...(suspended ?? []).map((s) => s.user_id as string),
    ...(community ?? []).map((c) => c.user_id as string),
  ];
  const { data: profiles } = ids.length
    ? await admin.from("profiles").select("id, username").in("id", ids)
    : { data: [] as { id: string; username: string }[] };
  const names = new Map((profiles ?? []).map((p) => [p.id, p.username]));
  return [
    ...(hidden ?? []).map((h) => ({
      user_id: h.user_id as string,
      username: names.get(h.user_id) ?? null,
      kind: "hidden_portfolio" as const,
      reason: (h.hidden_reason as string | null) ?? "",
    })),
    ...(suspended ?? []).map((s) => ({
      user_id: s.user_id as string,
      username: names.get(s.user_id) ?? null,
      kind: "suspended" as const,
      reason: (s.reason as string) ?? "",
    })),
    ...(community ?? []).map((c) => ({
      user_id: c.user_id as string,
      username: names.get(c.user_id) ?? null,
      kind: "hidden_community" as const,
      reason: "",
    })),
  ];
}

export const uuid = (v: string) => z.uuid().safeParse(v).success;

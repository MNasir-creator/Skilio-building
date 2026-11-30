import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/server/supabase/server";

export interface SessionUser {
  id: string;
  email: string | null;
}

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  account_type: "learner" | "client";
  timezone: string;
  timezone_changed_at: string | null;
  onboarded_at: string | null;
  avatar_path: string | null;
}

/**
 * The signed-in user, verified by Supabase (JWT signature checked by
 * getClaims). Returns null when signed out or when Supabase is not configured.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  // Always read the request first, so pages that check the session are never
  // prerendered as static HTML (even when Supabase is not configured).
  await cookies();
  // Supabase's session code reads the clock; mark this as request-time work.
  await connection();
  if (!readPublicEnv().ok) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  return { id: data.claims.sub, email: (data.claims.email as string | undefined) ?? null };
}

export async function requireUser(next?: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in");
  return user;
}

/** Reads the user's own profile through RLS (never another user's). */
export async function getOwnProfile(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("profiles")
    .select(
      "id, username, display_name, bio, account_type, timezone, timezone_changed_at, onboarded_at, avatar_path",
    )
    .maybeSingle<Profile>();
  return data ?? null;
}

export async function requireOnboardedUser(next?: string) {
  const user = await requireUser(next);
  const profile = await getOwnProfile();
  if (!profile?.onboarded_at) redirect("/onboarding");
  return { user, profile };
}

export async function isAdmin(): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("has_role", { p_role: "admin" });
  return !error && data === true;
}

/** Mentors (and admins) review projects. */
export async function isReviewer(): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const [mentor, admin] = await Promise.all([
    supabase.rpc("has_role", { p_role: "mentor" }),
    supabase.rpc("has_role", { p_role: "admin" }),
  ]);
  return (!mentor.error && mentor.data === true) || (!admin.error && admin.data === true);
}

/** Judges score hackathon entries they are assigned to. */
export async function isJudge(): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("has_role", { p_role: "judge" });
  return !error && data === true;
}

/** Review pages answer 404 to non-reviewers. (The database checks again on every review.) */
export async function requireReviewer(next = "/review") {
  const ctx = await requireOnboardedUser(next);
  if (!(await isReviewer())) notFound();
  return ctx;
}

/** Admin pages answer 404 to everyone else, so the area is not advertised. */
export async function requireAdmin() {
  const ctx = await requireOnboardedUser("/admin");
  if (!(await isAdmin())) notFound();
  return ctx;
}

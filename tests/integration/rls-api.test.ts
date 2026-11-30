/**
 * Row Level Security through the real Supabase API (PostgREST), exactly as a
 * browser would call it with the publishable key and a user's session.
 *
 * Needs a running Supabase (CI starts a local one). Refuses to run against a
 * non-local project unless ALLOW_REMOTE_INTEGRATION=1, because it creates
 * and deletes its own test users.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.SUPABASE_URL ?? "";
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
const secretKey = process.env.SUPABASE_SECRET_KEY ?? "";
const configured = Boolean(url && publishableKey && secretKey);
const isLocal = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/.test(url);

if (process.env.CI && !configured) {
  throw new Error(
    "Integration tests need SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY in CI.",
  );
}
if (configured && !isLocal && process.env.ALLOW_REMOTE_INTEGRATION !== "1") {
  throw new Error(
    `Refusing to run against non-local Supabase (${url}). Set ALLOW_REMOTE_INTEGRATION=1 to allow.`,
  );
}

const run = Date.now().toString(36);
const password = "Integration-test-1";
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

let admin: SupabaseClient;
let alice: SupabaseClient;
let anon: SupabaseClient;
const ids: { alice?: string; bob?: string } = {};

async function createOnboardedUser(name: string) {
  const email = `rls-${name}-${run}@example.test`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  const { error: onboardError } = await admin.rpc("complete_onboarding", {
    p_user: data.user.id,
    p_username: `${name}_${run}`.slice(0, 30),
    p_display_name: name,
    p_date_of_birth: "1990-05-05",
    p_timezone: "UTC",
    p_account_type: "learner",
  });
  if (onboardError) throw onboardError;
  return { id: data.user.id, email };
}

describe.skipIf(!configured)("RLS through the public API", () => {
  beforeAll(async () => {
    admin = createClient(url, secretKey, noSession);
    anon = createClient(url, publishableKey, noSession);
    const a = await createOnboardedUser("alice");
    const b = await createOnboardedUser("bob");
    ids.alice = a.id;
    ids.bob = b.id;
    alice = createClient(url, publishableKey, noSession);
    const { error } = await alice.auth.signInWithPassword({ email: a.email, password });
    if (error) throw error;
  });

  afterAll(async () => {
    // Removes only the users this test created.
    for (const id of [ids.alice, ids.bob]) if (id) await admin.auth.admin.deleteUser(id);
  });

  it("a user reads only their own profile", async () => {
    const { data, error } = await alice.from("profiles").select("id");
    expect(error).toBeNull();
    expect(data).toEqual([{ id: ids.alice }]);
  });

  it("a user cannot read another user's date of birth, privacy settings or roles", async () => {
    for (const [table, column] of [
      ["profile_private", "user_id"],
      ["privacy_settings", "user_id"],
      ["user_roles", "user_id"],
    ] as const) {
      const { data } = await alice.from(table).select("*").eq(column, ids.bob!);
      expect(data ?? [], table).toEqual([]);
    }
  });

  it("a user cannot edit another user's profile", async () => {
    const { data } = await alice
      .from("profiles")
      .update({ display_name: "hacked", bio: "hacked" })
      .eq("id", ids.bob!)
      .select();
    expect(data ?? []).toEqual([]);
    const { data: bob } = await admin
      .from("profiles")
      .select("display_name, bio")
      .eq("id", ids.bob!)
      .single();
    expect(bob).toEqual({ display_name: "bob", bio: null });
  });

  it("a user cannot edit another user's privacy settings", async () => {
    const { data } = await alice
      .from("privacy_settings")
      .update({ leaderboard_visible: true })
      .eq("user_id", ids.bob!)
      .select();
    expect(data ?? []).toEqual([]);
    const { data: bob } = await admin
      .from("privacy_settings")
      .select("leaderboard_visible")
      .eq("user_id", ids.bob!)
      .single();
    expect(bob?.leaderboard_visible).toBe(false);
  });

  it("a user can edit their own display name", async () => {
    const { data, error } = await alice
      .from("profiles")
      .update({ display_name: "Alice" })
      .eq("id", ids.alice!)
      .select("display_name");
    expect(error).toBeNull();
    expect(data).toEqual([{ display_name: "Alice" }]);
  });

  it("a user cannot change protected fields on their own profile", async () => {
    for (const patch of [
      { account_type: "client" },
      { username: "admin" },
      { timezone: "Asia/Tokyo" },
    ]) {
      const { error } = await alice.from("profiles").update(patch).eq("id", ids.alice!);
      expect(error?.code, JSON.stringify(patch)).toBe("42501");
    }
  });

  it("a user cannot give themselves a role", async () => {
    const insert = await alice.from("user_roles").insert({ user_id: ids.alice!, role: "admin" });
    expect(insert.error?.code).toBe("42501");

    const upsert = await alice.from("user_roles").upsert({ user_id: ids.alice!, role: "mentor" });
    expect(upsert.error).not.toBeNull();

    for (const [fn, args] of [
      [
        "admin_set_role",
        { p_actor: ids.alice, p_target: ids.alice, p_role: "admin", p_grant: true },
      ],
      ["bootstrap_first_admin", { p_email: "anyone@example.test" }],
      [
        "complete_onboarding",
        {
          p_user: ids.alice,
          p_username: "x_x_x",
          p_display_name: "",
          p_date_of_birth: "1990-01-01",
          p_timezone: "UTC",
          p_account_type: "client",
        },
      ],
      ["change_timezone", { p_user: ids.alice, p_timezone: "Asia/Tokyo", p_cooldown_days: 0 }],
    ] as const) {
      const { error } = await alice.rpc(fn, args);
      expect(error, fn).not.toBeNull();
    }

    const { data: hasAdmin } = await alice.rpc("has_role", { p_role: "admin" });
    expect(hasAdmin).toBe(false);
    const { data: roles } = await admin.from("user_roles").select("role").eq("user_id", ids.alice!);
    expect(roles).toEqual([]);
  });

  it("a user cannot read the audit log or rate limits", async () => {
    for (const table of ["audit_log", "rate_limits"]) {
      const { data, error } = await alice.from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0, table).toBe(true);
    }
  });

  it("nobody outside the server can read quiz answer keys", async () => {
    for (const client of [alice, anon]) {
      const { data, error } = await client.from("quiz_answer_keys").select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    }
  });

  it("drafts are hidden and progress cannot be written directly", async () => {
    const { data: drafts } = await anon.from("lessons").select("slug").eq("status", "draft");
    expect(drafts ?? []).toEqual([]);

    const { data: anyLesson } = await admin.from("lessons").select("id").limit(1).single();
    if (anyLesson) {
      const insert = await alice
        .from("lesson_completions")
        .insert({ user_id: ids.alice!, lesson_id: anyLesson.id });
      expect(insert.error).not.toBeNull();
    }
    const { data: quiz } = await admin.from("quizzes").select("id").limit(1).single();
    if (quiz) {
      const fake = await alice.from("quiz_attempts").insert({
        user_id: ids.alice!,
        quiz_id: quiz.id,
        answers: {},
        correct_count: 3,
        total_count: 3,
        score_percent: 100,
        passed: true,
      });
      expect(fake.error).not.toBeNull();
      const rpc = await alice.rpc("submit_quiz_attempt", {
        p_user: ids.alice,
        p_quiz: quiz.id,
        p_answers: {},
      });
      expect(rpc.error).not.toBeNull();
    }
  });

  it("anonymous visitors can read nothing", async () => {
    for (const table of ["profiles", "profile_private", "privacy_settings", "user_roles"]) {
      const { data, error } = await anon.from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0, table).toBe(true);
    }
  });
});

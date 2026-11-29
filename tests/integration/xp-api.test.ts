/**
 * XP engine through the real Supabase API: simultaneous requests award once,
 * and a signed-in browser session cannot change XP in any way.
 * Needs a local Supabase (CI); same safety rules as rls-api.test.ts.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const url = process.env.SUPABASE_URL ?? "";
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
const secretKey = process.env.SUPABASE_SECRET_KEY ?? "";
const configured = Boolean(url && publishableKey && secretKey);
const isLocal = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/.test(url);
if (configured && !isLocal && process.env.ALLOW_REMOTE_INTEGRATION !== "1") {
  throw new Error(`Refusing to run against non-local Supabase (${url}).`);
}

const run = Date.now().toString(36);
const password = "Integration-test-1";
const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

let admin: SupabaseClient;
let learner: SupabaseClient;
let userId = "";
const content: Record<string, string> = {};

async function insertOne(table: string, row: Record<string, unknown>) {
  const { data, error } = await admin.from(table).insert(row).select("id").single();
  if (error) throw new Error(`${table}: ${error.message}`);
  return (data as { id: string }).id;
}

describe.skipIf(!configured)("XP engine through the public API", () => {
  beforeAll(async () => {
    admin = createClient(url, secretKey, noSession);
    const email = `xp-${run}@example.test`;
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error || !data.user) throw error ?? new Error("createUser failed");
    userId = data.user.id;
    const { error: onboardError } = await admin.rpc("complete_onboarding", {
      p_user: userId,
      p_username: `xp_${run}`.slice(0, 30),
      p_display_name: "XP tester",
      p_date_of_birth: "1990-05-05",
      p_timezone: "Asia/Kolkata",
      p_account_type: "learner",
    });
    if (onboardError) throw onboardError;
    learner = createClient(url, publishableKey, noSession);
    const { error: signInError } = await learner.auth.signInWithPassword({ email, password });
    if (signInError) throw signInError;

    content.path = await insertOne("learning_paths", {
      slug: `xp-${run}`,
      title: "XP path",
      status: "published",
    });
    content.course = await insertOne("courses", {
      path_id: content.path,
      slug: `xp-course-${run}`,
      title: "XP course",
      status: "published",
    });
    content.module = await insertOne("modules", { course_id: content.course, title: "M" });
    content.lesson = await insertOne("lessons", {
      module_id: content.module,
      slug: `xp-lesson-${run}`,
      title: "XP lesson",
      status: "published",
    });
    content.quiz = await insertOne("quizzes", { lesson_id: content.lesson, pass_percent: 100 });
    content.question = await insertOne("quiz_questions", {
      quiz_id: content.quiz,
      position: 1,
      prompt: "Pick A",
      kind: "single",
      options: [
        { id: "a", text: "A" },
        { id: "b", text: "B" },
      ],
    });
    const { error: keyError } = await admin
      .from("quiz_answer_keys")
      .insert({ question_id: content.question, correct_option_ids: ["a"], explanation: "" });
    if (keyError) throw keyError;
  });

  afterAll(async () => {
    // Deleting the account also removes its XP rows (account deletion must keep working).
    if (userId) await admin.auth.admin.deleteUser(userId);
    if (content.path) await admin.from("learning_paths").delete().eq("id", content.path);
  });

  it("20 simultaneous passing attempts award quiz XP once and count one streak day", async () => {
    const answers = { [content.question!]: ["a"] };
    const results = await Promise.all(
      Array.from({ length: 20 }, () =>
        admin.rpc("submit_quiz_attempt", {
          p_user: userId,
          p_quiz: content.quiz,
          p_answers: answers,
        }),
      ),
    );
    expect(results.every((r) => r.error === null && r.data?.passed === true)).toBe(true);

    const { data: rows } = await admin
      .from("xp_ledger")
      .select("amount")
      .eq("idempotency_key", `quiz:${content.quiz}:${userId}`);
    expect(rows).toEqual([{ amount: 20 }]);
    const { data: days } = await admin.from("streak_days").select("kind").eq("user_id", userId);
    expect(days).toEqual([{ kind: "active" }]);
  });

  it("10 simultaneous lesson completions award lesson XP once", async () => {
    await Promise.all(
      Array.from({ length: 10 }, () =>
        admin.rpc("complete_lesson", { p_user: userId, p_lesson: content.lesson }),
      ),
    );
    const { data: stats } = await admin
      .from("user_stats")
      .select("total_xp")
      .eq("user_id", userId)
      .single();
    expect(stats?.total_xp).toBe(30);
    const { data: rebuilt, error } = await admin.rpc("rebuild_user_stats", { p_user: userId });
    expect(error).toBeNull();
    expect(rebuilt.total_xp).toBe(30);
  });

  it("the learner reads their own XP but cannot change it", async () => {
    const { data: own } = await learner.from("user_stats").select("total_xp");
    expect(own).toEqual([{ total_xp: 30 }]);

    const insert = await learner.from("xp_ledger").insert({
      user_id: userId,
      amount: 100000,
      source_type: "quiz",
      idempotency_key: `fake-${run}`,
    });
    expect(insert.error).not.toBeNull();

    await learner.from("user_stats").update({ total_xp: 999999, level: 99 }).eq("user_id", userId);
    await learner.from("user_medals").insert({ user_id: userId, medal: "gold" });
    await learner.from("game_settings").update({ value: 9999 }).eq("key", "xp.quiz_passed");
    for (const fn of [
      "rebuild_user_stats",
      "rebuild_all_user_stats",
      "award_xp",
      "record_streak_day",
    ]) {
      const { error } = await learner.rpc(fn, { p_user: userId });
      expect(error, `${fn} must not be callable from the browser`).not.toBeNull();
    }

    const { data: after } = await admin
      .from("user_stats")
      .select("total_xp, level")
      .eq("user_id", userId)
      .single();
    expect(after).toEqual({ total_xp: 30, level: 1 });
    const { data: medals } = await admin.from("user_medals").select("medal").eq("user_id", userId);
    expect(medals).toEqual([]);
    const { data: setting } = await admin
      .from("game_settings")
      .select("value")
      .eq("key", "xp.quiz_passed")
      .single();
    expect(setting?.value).toBe(20);
  });

  it("the leaderboard needs a session and hides learners who did not opt in", async () => {
    const anon = createClient(url, publishableKey, noSession);
    expect((await anon.rpc("leaderboard", { p_period: "all" })).error).not.toBeNull();
    const { data, error } = await learner.rpc("leaderboard", { p_period: "week" });
    expect(error).toBeNull();
    expect((data as { is_me: boolean }[]).some((r) => r.is_me)).toBe(false);
  });
});

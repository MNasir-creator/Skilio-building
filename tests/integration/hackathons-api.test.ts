/**
 * Phase 3 "done when", through the real Supabase API: a full event from a
 * company's draft to medals, and non-judges can never see or change scores.
 * Browser sessions (publishable key + user token) are used for every
 * "cannot" check; trusted writes go through the server key like the app.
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
const HOUR = 3_600_000;

let admin: SupabaseClient;
const users: Record<string, { id: string; username: string; client: SupabaseClient }> = {};
let hackathonId = "";
let teamId = "";
let criteria: { id: string; weight: number }[] = [];
const entries: Record<string, string> = {};

async function makeUser(name: string, accountType: "learner" | "client" = "learner") {
  const email = `hack-${name}-${run}@example.test`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  const username = `${name}_${run}`.slice(0, 30);
  const { error: onboardError } = await admin.rpc("complete_onboarding", {
    p_user: data.user.id,
    p_username: username,
    p_display_name: name,
    p_date_of_birth: "1990-01-01",
    p_timezone: "UTC",
    p_account_type: accountType,
  });
  if (onboardError) throw onboardError;
  const client = createClient(url, publishableKey, noSession);
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  users[name] = { id: data.user.id, username, client };
}

async function rpc<T = unknown>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await admin.rpc(fn, args);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data as T;
}

const at = (offset: number) => new Date(Date.now() + offset).toISOString();

describe.skipIf(!configured)("a hackathon from registration to medals", () => {
  beforeAll(async () => {
    admin = createClient(url, secretKey, noSession);
    await makeUser("company", "client");
    for (const name of ["boss", "j1", "j2", "solo", "ana", "ben", "late", "out"])
      await makeUser(name);
    await admin.from("user_roles").insert([
      { user_id: users.boss!.id, role: "admin" },
      { user_id: users.j1!.id, role: "judge" },
      { user_id: users.j2!.id, role: "judge" },
    ]);
  });

  afterAll(async () => {
    if (hackathonId) await admin.from("hackathons").delete().eq("id", hackathonId);
    if (teamId) await admin.from("teams").delete().eq("id", teamId);
    for (const u of Object.values(users)) await admin.auth.admin.deleteUser(u.id);
  });

  it("a company creates an event that stays private until an admin approves it", async () => {
    // Learners cannot organise.
    const refused = await admin.rpc("create_hackathon", {
      p_user: users.out!.id,
      p: { slug: `nope-${run}`, title: "Nope", organizer_name: "Nobody" },
    });
    expect(refused.error?.message).toContain("not_an_organizer");

    hackathonId = await rpc<string>("create_hackathon", {
      p_user: users.company!.id,
      p: {
        slug: `api-sprint-${run}`,
        title: "API Sprint",
        organizer_name: "Acme Data",
        registration_opens_at: at(-HOUR),
        registration_closes_at: at(HOUR),
        submission_deadline: at(2 * HOUR),
        allow_solo: true,
        min_team_size: 1,
        max_team_size: 4,
      },
    });
    await rpc("set_hackathon_criteria", {
      p_user: users.company!.id,
      p_hackathon: hackathonId,
      p_criteria: [
        { title: "Insight", description: "", weight: 3 },
        { title: "Code", description: "", weight: 1 },
      ],
    });
    await rpc("post_announcement", {
      p_user: users.company!.id,
      p_hackathon: hackathonId,
      p_title: "Kick-off",
      p_body: "Welcome!",
    });

    const anon = createClient(url, publishableKey, noSession);
    expect((await anon.from("hackathons").select("id").eq("id", hackathonId)).data).toEqual([]);
    expect(
      (await anon.from("hackathon_announcements").select("id").eq("hackathon_id", hackathonId))
        .data,
    ).toEqual([]);
    // The company may not publish its own event; it only asks for approval.
    const selfPublish = await admin.rpc("set_hackathon_status", {
      p_user: users.company!.id,
      p_hackathon: hackathonId,
      p_status: "published",
    });
    expect(selfPublish.error?.message).toContain("admin_approval_needed");
    // Browser sessions cannot publish by writing the row either.
    await users
      .company!.client.from("hackathons")
      .update({ status: "published" })
      .eq("id", hackathonId);

    await rpc("set_hackathon_status", {
      p_user: users.boss!.id,
      p_hackathon: hackathonId,
      p_status: "published",
    });
    expect((await anon.from("hackathons").select("status").eq("id", hackathonId)).data).toEqual([
      { status: "published" },
    ]);
    const { data: rubric } = await admin
      .from("hackathon_criteria")
      .select("id, weight")
      .eq("hackathon_id", hackathonId)
      .order("position");
    criteria = rubric as { id: string; weight: number }[];
  });

  it("people register alone or as a team; judges cannot enter", async () => {
    for (const j of ["j1", "j2"]) {
      await rpc("assign_judge", {
        p_user: users.company!.id,
        p_hackathon: hackathonId,
        p_username: users[j]!.username,
      });
    }
    // A learner without the judge role cannot be assigned.
    const notJudge = await admin.rpc("assign_judge", {
      p_user: users.company!.id,
      p_hackathon: hackathonId,
      p_username: users.out!.username,
    });
    expect(notJudge.error?.message).toContain("not_a_judge");

    teamId = await rpc<string>("create_team", {
      p_user: users.ana!.id,
      p_name: `Hack crew ${run}`,
      p_description: "",
    });
    const invite = await rpc<string>("invite_by_username", {
      p_actor: users.ana!.id,
      p_team: teamId,
      p_username: users.ben!.username,
    });
    await rpc("respond_to_invite", { p_user: users.ben!.id, p_invite: invite, p_accept: true });
    await rpc("set_team_role", {
      p_actor: users.ana!.id,
      p_team: teamId,
      p_user: users.ben!.id,
      p_role: "maintainer",
    });

    const judgeEnters = await admin.rpc("register_for_hackathon", {
      p_user: users.j1!.id,
      p_hackathon: hackathonId,
      p_team: null,
    });
    expect(judgeEnters.error?.message).toContain("organizer_or_judge");

    const soloReg = await rpc<string>("register_for_hackathon", {
      p_user: users.solo!.id,
      p_hackathon: hackathonId,
      p_team: null,
    });
    const teamReg = await rpc<string>("register_for_hackathon", {
      p_user: users.ana!.id,
      p_hackathon: hackathonId,
      p_team: teamId,
    });
    // Ben is in the team, so he cannot register a second time on his own.
    const twice = await admin.rpc("register_for_hackathon", {
      p_user: users.ben!.id,
      p_hackathon: hackathonId,
      p_team: null,
    });
    expect(twice.error?.message).toContain("already_registered");

    entries.solo = await rpc<string>("submit_hackathon_entry", {
      p_user: users.solo!.id,
      p_registration: soloReg,
      p_repo_url: "https://github.com/solo/sprint",
      p_demo_url: null,
      p_description: "Solo entry",
    });
    entries.team = await rpc<string>("submit_hackathon_entry", {
      p_user: users.ana!.id,
      p_registration: teamReg,
      p_repo_url: "https://github.com/crew/sprint",
      p_demo_url: "https://crew.example.test",
      p_description: "Team entry",
    });

    // Both team members log work on the hackathon; each accepts the other's.
    for (const name of ["ana", "ben"] as const) {
      const { error } = await users[name]!.client.from("contributions").insert({
        team_id: teamId,
        hackathon_id: hackathonId,
        user_id: users[name]!.id,
        title: `${name} built a part`,
      });
      expect(error).toBeNull();
    }
    const { data: contribs } = await admin
      .from("contributions")
      .select("id, user_id")
      .eq("team_id", teamId);
    for (const c of contribs!) {
      const approver = c.user_id === users.ana!.id ? users.ben!.id : users.ana!.id;
      await rpc("review_contribution", { p_actor: approver, p_contribution: c.id, p_accept: true });
    }

    // Before the deadline, judges cannot see entries or score.
    const early = await admin.rpc("save_judge_scores", {
      p_judge: users.j1!.id,
      p_entry: entries.solo,
      p_scores: Object.fromEntries(criteria.map((c) => [c.id, 4])),
      p_comments: "",
    });
    expect(early.error?.message).toContain("judging_not_open");
    expect(
      (
        await users
          .j1!.client.from("hackathon_entries")
          .select("id")
          .eq("hackathon_id", hackathonId)
      ).data,
    ).toEqual([]);
  });

  it("after the deadline entries are locked, and only assigned judges score", async () => {
    // Move the event's clock: the deadline has passed.
    const { error } = await admin
      .from("hackathons")
      .update({
        registration_opens_at: at(-3 * HOUR),
        registration_closes_at: at(-2 * HOUR),
        submission_deadline: at(-HOUR),
      })
      .eq("id", hackathonId);
    expect(error).toBeNull();
    // Team members joined well before the deadline.
    await admin
      .from("team_members")
      .update({ joined_at: at(-4 * HOUR) })
      .eq("team_id", teamId);

    const lateReg = await admin.rpc("register_for_hackathon", {
      p_user: users.late!.id,
      p_hackathon: hackathonId,
      p_team: null,
    });
    expect(lateReg.error?.message).toContain("registration_closed");
    const { data: soloReg } = await admin
      .from("hackathon_registrations")
      .select("id")
      .eq("hackathon_id", hackathonId)
      .is("team_id", null)
      .single();
    const lateEdit = await admin.rpc("submit_hackathon_entry", {
      p_user: users.solo!.id,
      p_registration: soloReg!.id,
      p_repo_url: "https://github.com/solo/changed",
      p_demo_url: null,
      p_description: "",
    });
    expect(lateEdit.error?.message).toContain("deadline_passed");

    const all = (s: number) => Object.fromEntries(criteria.map((c) => [c.id, s]));
    // Judge 1: team 4/4, solo 2/2. Judge 2: team 3/3, solo 3/3.
    await rpc("save_judge_scores", {
      p_judge: users.j1!.id,
      p_entry: entries.team,
      p_scores: all(4),
      p_comments: "Strong insight.",
    });
    await rpc("save_judge_scores", {
      p_judge: users.j1!.id,
      p_entry: entries.solo,
      p_scores: all(2),
      p_comments: "Good start.",
    });
    await rpc("save_judge_scores", {
      p_judge: users.j2!.id,
      p_entry: entries.team,
      p_scores: all(3),
      p_comments: "",
    });
    await rpc("save_judge_scores", {
      p_judge: users.j2!.id,
      p_entry: entries.solo,
      p_scores: all(3),
      p_comments: "Clear charts.",
    });

    // Someone who is not an assigned judge cannot score through the server function.
    const intruder = await admin.rpc("save_judge_scores", {
      p_judge: users.out!.id,
      p_entry: entries.solo,
      p_scores: all(4),
      p_comments: "",
    });
    expect(intruder.error?.message).toContain("not_a_judge_here");
  });

  it("non-judges cannot see or change scores", async () => {
    const anon = createClient(url, publishableKey, noSession);
    for (const [who, client] of [
      ["solo (entrant)", users.solo!.client],
      ["ana (entrant)", users.ana!.client],
      ["out (outsider)", users.out!.client],
      ["anon", anon],
    ] as const) {
      const scores = await client.from("judge_scores").select("score").eq("entry_id", entries.solo);
      expect(scores.data ?? [], `${who} reads scores`).toEqual([]);
      const feedback = await client
        .from("judge_feedback")
        .select("comments")
        .eq("entry_id", entries.solo);
      expect(feedback.data ?? [], `${who} reads feedback`).toEqual([]);
      const standings = await client.rpc("hackathon_standings", { p_hackathon: hackathonId });
      expect(standings.error, `${who} reads standings`).not.toBeNull();
      const forged = await client.from("judge_scores").insert({
        entry_id: entries.solo,
        judge_id: users.solo!.id,
        criterion_id: criteria[0]!.id,
        score: 4,
      });
      expect(forged.error, `${who} inserts a score`).not.toBeNull();
      const save = await client.rpc("save_judge_scores", {
        p_judge: users.j1!.id,
        p_entry: entries.solo,
        p_scores: Object.fromEntries(criteria.map((c) => [c.id, 4])),
        p_comments: "",
      });
      expect(save.error, `${who} calls save_judge_scores`).not.toBeNull();
      const publish = await client.rpc("publish_hackathon_results", {
        p_user: users.company!.id,
        p_hackathon: hackathonId,
      });
      expect(publish.error, `${who} publishes results`).not.toBeNull();
    }
    // Updates and deletes from a browser session change nothing.
    await users.j1!.client.from("judge_scores").update({ score: 0 }).eq("entry_id", entries.team);
    await users.out!.client.from("judge_scores").delete().eq("entry_id", entries.team);
    const { data: kept } = await admin
      .from("judge_scores")
      .select("score")
      .eq("entry_id", entries.team)
      .eq("judge_id", users.j1!.id);
    expect(kept!.every((s) => s.score === 4)).toBe(true);

    // A judge sees only their own scores; the organizer sees everyone's.
    const own = await users
      .j1!.client.from("judge_scores")
      .select("judge_id")
      .eq("entry_id", entries.solo);
    expect(new Set(own.data!.map((r) => r.judge_id))).toEqual(new Set([users.j1!.id]));
    const org = await users
      .company!.client.from("judge_scores")
      .select("judge_id")
      .eq("entry_id", entries.solo);
    expect(new Set(org.data!.map((r) => r.judge_id))).toEqual(
      new Set([users.j1!.id, users.j2!.id]),
    );
  });

  it("publishing results ranks entries, awards medals and team XP once", async () => {
    const ranked = await rpc<number>("publish_hackathon_results", {
      p_user: users.company!.id,
      p_hackathon: hackathonId,
    });
    expect(ranked).toBe(2);
    const again = await admin.rpc("publish_hackathon_results", {
      p_user: users.company!.id,
      p_hackathon: hackathonId,
    });
    expect(again.error?.message).toContain("not_publishable");

    // Team: (100% + 75%) / 2 = 87.5. Solo: (50% + 75%) / 2 = 62.5.
    const anon = createClient(url, publishableKey, noSession);
    const { data: results } = await anon.rpc("hackathon_public_results", {
      p_hackathon: hackathonId,
    });
    expect(
      (results as { rank: number; final_score: number; medal: string; is_team: boolean }[]).map(
        (r) => [r.rank, Number(r.final_score), r.medal, r.is_team],
      ),
    ).toEqual([
      [1, 87.5, "gold", true],
      [2, 62.5, "silver", false],
    ]);
    // The public result has no judge names or per-judge scores.
    expect(JSON.stringify(results)).not.toContain(users.j1!.username);

    for (const [name, medal] of [
      ["ana", "gold"],
      ["ben", "gold"],
      ["solo", "silver"],
    ] as const) {
      const { data } = await users[name]!.client.from("event_medals").select("medal, user_id");
      expect(data, `${name} medals`).toEqual([{ medal, user_id: users[name]!.id }]);
    }
    // Medals are private: nobody reads someone else's.
    expect((await users.out!.client.from("event_medals").select("user_id")).data).toEqual([]);
    const forgedMedal = await users.out!.client.from("event_medals").insert({
      hackathon_id: hackathonId,
      user_id: users.out!.id,
      entry_id: entries.solo,
      medal: "gold",
    });
    expect(forgedMedal.error).not.toBeNull();

    const { data: teamXp } = await admin
      .from("team_xp_ledger")
      .select("amount, idempotency_key")
      .eq("team_id", teamId);
    expect(teamXp).toEqual([
      { amount: 300, idempotency_key: `hackathon:${hackathonId}:${teamId}` },
    ]);

    // Entrants read their feedback without judge names; judges can no longer change scores.
    const feedback = await users.solo!.client.rpc("my_entry_feedback", { p_entry: entries.solo });
    expect((feedback.data as { comments: string }[]).map((f) => f.comments).sort()).toEqual([
      "Clear charts.",
      "Good start.",
    ]);
    const afterwards = await admin.rpc("save_judge_scores", {
      p_judge: users.j1!.id,
      p_entry: entries.solo,
      p_scores: Object.fromEntries(criteria.map((c) => [c.id, 4])),
      p_comments: "",
    });
    expect(afterwards.error?.message).toContain("scores_locked");
  });
});

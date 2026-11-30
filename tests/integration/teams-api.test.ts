/**
 * Teams and project reviews through the real Supabase API: simultaneous reviews
 * award once, and browser sessions cannot read other teams or fake approvals.
 * Needs a local Supabase with the seeded sample projects (CI).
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
const users: Record<string, { id: string; client: SupabaseClient }> = {};
let teamId = "";
let projectId = "";
let rubric: { id: string }[] = [];

async function makeUser(name: string) {
  const email = `team-${name}-${run}@example.test`;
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
    p_date_of_birth: "1995-01-01",
    p_timezone: "UTC",
    p_account_type: "learner",
  });
  if (onboardError) throw onboardError;
  const client = createClient(url, publishableKey, noSession);
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  users[name] = { id: data.user.id, client };
}

async function rpc(fn: string, args: Record<string, unknown>) {
  const { data, error } = await admin.rpc(fn, args);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data;
}

describe.skipIf(!configured)("teams and reviews through the public API", () => {
  beforeAll(async () => {
    admin = createClient(url, secretKey, noSession);
    for (const name of ["ana", "ben", "out", "m1", "m2"]) await makeUser(name);
    await admin.from("user_roles").insert([
      { user_id: users.m1!.id, role: "mentor" },
      { user_id: users.m2!.id, role: "mentor" },
    ]);
    const { data: project } = await admin
      .from("projects")
      .select("id, rubric_criteria (id)")
      .eq("slug", "city-weather-report")
      .single();
    projectId = project!.id;
    rubric = project!.rubric_criteria as { id: string }[];

    teamId = await rpc("create_team", {
      p_user: users.ana!.id,
      p_name: `Crew ${run}`,
      p_description: "",
    });
    const invite = await rpc("invite_by_username", {
      p_actor: users.ana!.id,
      p_team: teamId,
      p_username: `ben_${run}`.slice(0, 30),
    });
    await rpc("respond_to_invite", { p_user: users.ben!.id, p_invite: invite, p_accept: true });
    await rpc("set_team_role", {
      p_actor: users.ana!.id,
      p_team: teamId,
      p_user: users.ben!.id,
      p_role: "maintainer",
    });
  });

  afterAll(async () => {
    if (teamId) await admin.from("teams").delete().eq("id", teamId);
    for (const u of Object.values(users)) await admin.auth.admin.deleteUser(u.id);
  });

  it("outsiders and signed-out visitors cannot see the team", async () => {
    expect((await users.out!.client.from("teams").select("id").eq("id", teamId)).data).toEqual([]);
    expect(
      (await users.out!.client.from("team_messages").select("id").eq("team_id", teamId)).data,
    ).toEqual([]);
    const anon = createClient(url, publishableKey, noSession);
    expect((await anon.from("teams").select("id")).error).not.toBeNull();
    expect((await users.ana!.client.from("teams").select("id").eq("id", teamId)).data).toEqual([
      { id: teamId },
    ]);
  });

  it("members log their own work but cannot approve it or call server functions", async () => {
    for (const name of ["ana", "ben"] as const) {
      const { error } = await users[name]!.client.from("contributions").insert({
        team_id: teamId,
        project_id: projectId,
        user_id: users[name]!.id,
        title: `${name} did a part`,
      });
      expect(error).toBeNull();
    }
    const forged = await users.ana!.client.from("contributions").insert({
      team_id: teamId,
      project_id: projectId,
      user_id: users.ana!.id,
      title: "Pre-approved",
      status: "accepted",
    });
    expect(forged.error).not.toBeNull();
    await users
      .ana!.client.from("contributions")
      .update({ status: "accepted" })
      .eq("team_id", teamId);
    const { data: rows } = await admin.from("contributions").select("status").eq("team_id", teamId);
    expect(rows!.every((r) => r.status === "pending")).toBe(true);
    for (const fn of [
      "review_contribution",
      "review_submission",
      "submit_project",
      "send_team_message",
    ]) {
      expect((await users.ana!.client.rpc(fn, {})).error, fn).not.toBeNull();
    }
  });

  it("live chat reaches members through Realtime, and never outsiders", async () => {
    const received: Record<string, string[]> = { ben: [], out: [], server: [] };
    const channels: { client: SupabaseClient; channel: ReturnType<SupabaseClient["channel"]> }[] =
      [];
    // The server key bypasses RLS, so it shows whether changes flow at all.
    const server = createClient(url, secretKey, noSession);
    for (const name of ["ben", "out", "server"] as const) {
      const client = name === "server" ? server : users[name]!.client;
      if (name !== "server") {
        const { data } = await client.auth.getSession();
        await client.realtime.setAuth(data.session!.access_token);
      }
      const status = await new Promise<string>((resolve) => {
        const channel = client
          .channel(`test-chat-${name}-${run}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "team_messages",
              filter: `team_id=eq.${teamId}`,
            },
            (payload) => received[name]!.push((payload.new as { body: string }).body),
          )
          .subscribe((s) => {
            if (s !== "CHANNEL_ERROR" && s !== "SUBSCRIBED" && s !== "TIMED_OUT") return;
            resolve(s);
          });
        channels.push({ client, channel });
      });
      expect(status, `${name} subscription`).toBe("SUBSCRIBED");
    }
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    // On a freshly started stack, Realtime drops changes until it has loaded
    // the table. Warm up until the server-key listener hears a message
    // (it bypasses RLS), then test the real delivery rules.
    for (let i = 0; i < 15 && received.server!.length === 0; i += 1) {
      await rpc("send_team_message", { p_user: users.ana!.id, p_team: teamId, p_body: "warm-up" });
      for (let j = 0; j < 8 && received.server!.length === 0; j += 1) await wait(250);
    }
    expect(received.server!.length, "Realtime never delivered a change").toBeGreaterThan(0);
    await wait(1000);
    for (const list of Object.values(received)) list.length = 0;

    await rpc("send_team_message", {
      p_user: users.ana!.id,
      p_team: teamId,
      p_body: `hello ${run}`,
    });
    for (let i = 0; i < 40 && received.ben!.length === 0; i += 1) await wait(250);
    expect(received.ben).toEqual([`hello ${run}`]);
    await wait(1500);
    expect(received.out).toEqual([]);
    for (const { client, channel } of channels) await client.removeChannel(channel);
  });

  it("two mentors reviewing at the same moment: one review, awards once", async () => {
    const { data: contribs } = await admin
      .from("contributions")
      .select("id, user_id")
      .eq("team_id", teamId);
    for (const c of contribs!) {
      const approver = c.user_id === users.ana!.id ? users.ben!.id : users.ana!.id;
      await rpc("review_contribution", { p_actor: approver, p_contribution: c.id, p_accept: true });
    }
    const submission = await rpc("submit_project", {
      p_user: users.ana!.id,
      p_project: projectId,
      p_team: teamId,
      p_repo_url: "https://github.com/crew/weather-report",
      p_notes: "",
    });
    const scores = Object.fromEntries(rubric.map((c) => [c.id, { score: 4, comment: "" }]));
    const results = await Promise.all(
      [users.m1!.id, users.m2!.id, users.m1!.id].map((reviewer) =>
        admin.rpc("review_submission", {
          p_reviewer: reviewer,
          p_submission: submission,
          p_scores: scores,
          p_comments: "",
        }),
      ),
    );
    expect(results.filter((r) => r.error === null)).toHaveLength(1);

    const { data: reviews } = await admin
      .from("reviews")
      .select("id")
      .eq("submission_id", submission);
    expect(reviews).toHaveLength(1);
    for (const name of ["ana", "ben"] as const) {
      const { data: xp } = await admin
        .from("xp_ledger")
        .select("amount")
        .eq("idempotency_key", `project:${projectId}:${users[name]!.id}`);
      expect(xp).toEqual([{ amount: 400 }]);
    }
    const { data: teamXp } = await admin
      .from("team_xp_ledger")
      .select("amount")
      .eq("team_id", teamId);
    expect(teamXp).toEqual([{ amount: 500 }]);
    const { data: own } = await users
      .ben!.client.from("team_stats")
      .select("total_xp, tier")
      .eq("team_id", teamId);
    expect(own).toEqual([{ total_xp: 500, tier: "none" }]);
  });
});

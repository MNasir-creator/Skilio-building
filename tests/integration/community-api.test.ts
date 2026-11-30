/**
 * Community through the real Supabase API: adults only, off by default,
 * signed-in members only; messages only inside an accepted connection and
 * readable only by its two people; profile pictures closed to browsers and
 * shown only to people who may see that person.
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
let anon: SupabaseClient;
const users: Record<string, { id: string; username: string; client: SupabaseClient }> = {};
let connectionId = "";

async function makeUser(name: string, age = 30) {
  const email = `cm-${name}-${run}@example.test`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  const dob = new Date();
  dob.setUTCFullYear(dob.getUTCFullYear() - age);
  const username = `${name}_${run}`.slice(0, 30);
  const { error: onboardError } = await admin.rpc("complete_onboarding", {
    p_user: data.user.id,
    p_username: username,
    p_display_name: name,
    p_date_of_birth: dob.toISOString().slice(0, 10),
    p_timezone: "UTC",
    p_account_type: "learner",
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

describe.skipIf(!configured)("community through the public API", () => {
  beforeAll(async () => {
    admin = createClient(url, secretKey, noSession);
    anon = createClient(url, publishableKey, noSession);
    await makeUser("ana");
    await makeUser("paul");
    await makeUser("tina", 15);
    await makeUser("lee");
    await makeUser("out");
    const listed = await users
      .ana!.client.from("community_profiles")
      .insert({ user_id: users.ana!.id, is_listed: true, headline: `Pandas ${run}` });
    expect(listed.error).toBeNull();
    await users
      .lee!.client.from("community_profiles")
      .insert({ user_id: users.lee!.id, is_listed: true });
    await users
      .paul!.client.from("community_profiles")
      .insert({ user_id: users.paul!.id, is_listed: false, headline: `Hidden ${run}` });
  });

  afterAll(async () => {
    for (const u of Object.values(users)) await admin.auth.admin.deleteUser(u.id);
  });

  it("only adults can be listed", async () => {
    const { error } = await users
      .tina!.client.from("community_profiles")
      .insert({ user_id: users.tina!.id, is_listed: true });
    expect(error?.message).toContain("community_adults_only");
  });

  it("the directory and profiles are for signed-in adults, and hidden profiles never appear", async () => {
    expect((await anon.rpc("community_search", {})).error).not.toBeNull();
    expect(
      (await anon.rpc("community_profile", { p_username: users.ana!.username })).error,
    ).not.toBeNull();
    expect((await users.tina!.client.rpc("community_search", {})).error?.message).toContain(
      "adults_only",
    );
    expect(
      (await users.tina!.client.rpc("community_profile", { p_username: users.ana!.username })).data,
    ).toBeNull();

    const { data, error } = await users.out!.client.rpc("community_search", {
      p_query: run,
      p_limit: 48,
    });
    expect(error).toBeNull();
    const names = (data as { username: string }[]).map((r) => r.username);
    expect(names).toContain(users.ana!.username);
    expect(names).not.toContain(users.paul!.username);
    expect(names).not.toContain(users.tina!.username);
    expect(
      (await users.out!.client.rpc("community_profile", { p_username: users.paul!.username })).data,
    ).toBeNull();
    const profile = (
      await users.out!.client.rpc("community_profile", { p_username: users.ana!.username })
    ).data as { stats: { level: number }; username: string };
    expect(profile.username).toBe(users.ana!.username);
    expect(profile.stats.level).toBeGreaterThanOrEqual(1);
    // No email anywhere in what others see.
    expect(JSON.stringify(profile)).not.toContain("@example.test");
    // Nobody reads the rows directly.
    expect(
      (
        await users
          .out!.client.from("community_profiles")
          .select("user_id")
          .eq("user_id", users.ana!.id)
      ).data,
    ).toEqual([]);
  });

  it("messages flow only inside an accepted connection, and only the two read them", async () => {
    connectionId = await rpc<string>("send_connection_request", {
      p_user: users.lee!.id,
      p_username: users.ana!.username,
      p_note: "Build something together?",
    });
    const early = await admin.rpc("send_direct_message", {
      p_user: users.lee!.id,
      p_connection: connectionId,
      p_body: "Hi",
    });
    expect(early.error?.message).toContain("not_connected");
    // Browsers cannot accept, send or forge.
    expect(
      (
        await users.lee!.client.rpc("respond_connection", {
          p_user: users.ana!.id,
          p_connection: connectionId,
          p_accept: true,
        })
      ).error,
    ).not.toBeNull();
    expect(
      (
        await users
          .lee!.client.from("connections")
          .update({ status: "accepted" })
          .eq("id", connectionId)
      ).error,
    ).not.toBeNull();
    expect(
      (
        await users
          .lee!.client.from("direct_messages")
          .insert({ connection_id: connectionId, sender_id: users.lee!.id, body: "forged" })
      ).error,
    ).not.toBeNull();

    await rpc("respond_connection", {
      p_user: users.ana!.id,
      p_connection: connectionId,
      p_accept: true,
    });
    await rpc("send_direct_message", {
      p_user: users.lee!.id,
      p_connection: connectionId,
      p_body: `hello ${run}`,
    });

    for (const name of ["ana", "lee"] as const) {
      const { data } = await users[name]!.client.from("direct_messages")
        .select("body")
        .eq("connection_id", connectionId);
      expect(data, name).toEqual([{ body: `hello ${run}` }]);
    }
    for (const client of [users.out!.client, users.paul!.client]) {
      expect(
        (await client.from("direct_messages").select("body").eq("connection_id", connectionId))
          .data,
      ).toEqual([]);
      expect((await client.from("connections").select("id").eq("id", connectionId)).data).toEqual(
        [],
      );
    }
    expect((await anon.from("direct_messages").select("body")).error).not.toBeNull();
    // An outsider cannot post into it through the server function either.
    const intruder = await admin.rpc("send_direct_message", {
      p_user: users.out!.id,
      p_connection: connectionId,
      p_body: "x",
    });
    expect(intruder.error?.message).toContain("connection_not_found");
  });

  it("profile pictures: set by the server only, closed bucket, shown only to people who may see the person", async () => {
    expect(
      (
        await users
          .ana!.client.from("profiles")
          .update({ avatar_path: `${users.ana!.id}/x.png` })
          .eq("id", users.ana!.id)
      ).error,
    ).not.toBeNull();
    const path = `${users.ana!.id}/${crypto.randomUUID()}.png`;
    const png = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], {
      type: "image/png",
    });
    expect(
      (await admin.storage.from("avatars").upload(path, png, { contentType: "image/png" })).error,
    ).toBeNull();
    await rpc("set_avatar", { p_user: users.ana!.id, p_path: path });

    for (const client of [anon, users.out!.client, users.ana!.client]) {
      expect((await client.storage.from("avatars").download(path)).error).not.toBeNull();
      expect(
        (await client.storage.from("avatars").upload(`${users.ana!.id}/evil.png`, png)).error,
      ).not.toBeNull();
    }
    expect(
      (await users.out!.client.rpc("avatar_access", { p_username: users.ana!.username })).data,
    ).toBe(path);
    expect(
      (await users.lee!.client.rpc("avatar_access", { p_username: users.ana!.username })).data,
    ).toBe(path);
    expect((await anon.rpc("avatar_access", { p_username: users.ana!.username })).data).toBeNull();
    expect(
      (await users.tina!.client.rpc("avatar_access", { p_username: users.ana!.username })).data,
    ).toBeNull();

    // Switching the profile off hides the picture from strangers, not from connections.
    await users
      .ana!.client.from("community_profiles")
      .update({ is_listed: false })
      .eq("user_id", users.ana!.id);
    expect(
      (await users.out!.client.rpc("avatar_access", { p_username: users.ana!.username })).data,
    ).toBeNull();
    expect(
      (await users.lee!.client.rpc("avatar_access", { p_username: users.ana!.username })).data,
    ).toBe(path);
    // A block hides it from them too.
    await rpc("block_user", { p_user: users.ana!.id, p_username: users.lee!.username });
    expect(
      (await users.lee!.client.rpc("avatar_access", { p_username: users.ana!.username })).data,
    ).toBeNull();
    await rpc("unblock_user", { p_user: users.ana!.id, p_target: users.lee!.id });
    await admin.storage.from("avatars").remove([path]);
  });
});

/**
 * Phase 4 "done when", through the real Supabase API: private profiles never
 * appear in search or by direct link, and contact details stay hidden until a
 * request is accepted (then only that client sees them). Also: the file bucket
 * is closed to browsers, and notifications cannot be forged.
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
let requestId = "";
const filePath = () => `${users.ada!.id}/${crypto.randomUUID()}.pdf`;

async function makeUser(name: string, opts: { type?: "learner" | "client"; age?: number } = {}) {
  const email = `pf-${name}-${run}@example.test`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  const dob = new Date();
  dob.setUTCFullYear(dob.getUTCFullYear() - (opts.age ?? 30));
  const username = `${name}_${run}`.slice(0, 30);
  const { error: onboardError } = await admin.rpc("complete_onboarding", {
    p_user: data.user.id,
    p_username: username,
    p_display_name: name,
    p_date_of_birth: dob.toISOString().slice(0, 10),
    p_timezone: "UTC",
    p_account_type: opts.type ?? "learner",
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

describe.skipIf(!configured)("portfolios and hiring through the public API", () => {
  beforeAll(async () => {
    admin = createClient(url, secretKey, noSession);
    anon = createClient(url, publishableKey, noSession);
    await makeUser("ada");
    await makeUser("pat");
    await makeUser("kim", { age: 16 });
    await makeUser("leo");
    await makeUser("corp", { type: "client" });
    await makeUser("rival", { type: "client" });

    // Each learner edits their own portfolio with their own session (RLS).
    const ada = users.ada!.client;
    expect(
      (
        await ada.from("portfolios").insert({
          user_id: users.ada!.id,
          is_public: true,
          headline: `Analyst ${run}`,
          job_status: "unemployed_looking",
        })
      ).error,
    ).toBeNull();
    expect(
      (
        await ada.from("portfolio_contacts").insert({
          user_id: users.ada!.id,
          email: `ada.contact.${run}@example.test`,
          phone: "+44 20 0000 0000",
        })
      ).error,
    ).toBeNull();
    expect(
      (
        await users
          .pat!.client.from("portfolios")
          .insert({ user_id: users.pat!.id, is_public: false, headline: `Private ${run}` })
      ).error,
    ).toBeNull();
    await users
      .pat!.client.from("portfolio_contacts")
      .insert({ user_id: users.pat!.id, email: `pat.contact.${run}@example.test` });
  });

  afterAll(async () => {
    for (const u of Object.values(users)) await admin.auth.admin.deleteUser(u.id);
  });

  it("a minor cannot switch a portfolio on, even through the API", async () => {
    const { error } = await users
      .kim!.client.from("portfolios")
      .insert({ user_id: users.kim!.id, is_public: true, headline: "Young" });
    expect(error?.message).toContain("portfolio_adults_only");
  });

  it("private profiles never appear by direct link", async () => {
    for (const [who, client] of [
      ["anon", anon],
      ["client", users.corp!.client],
      ["another learner", users.leo!.client],
    ] as const) {
      const priv = await client.rpc("public_portfolio", { p_username: users.pat!.username });
      expect(priv.error, who).toBeNull();
      expect(priv.data, `${who} opens a private portfolio`).toBeNull();
      const minor = await client.rpc("public_portfolio", { p_username: users.kim!.username });
      expect(minor.data, `${who} opens a minor's page`).toBeNull();
      const pub = await client.rpc("public_portfolio", { p_username: users.ada!.username });
      expect((pub.data as { username: string }).username, `${who} opens a public one`).toBe(
        users.ada!.username,
      );
    }
    // The owner still sees their own private page.
    const own = await users.pat!.client.rpc("public_portfolio", {
      p_username: users.pat!.username,
    });
    expect((own.data as { is_owner: boolean }).is_owner).toBe(true);
  });

  it("private profiles never appear in search", async () => {
    expect((await anon.rpc("search_talent", {})).error).not.toBeNull();
    expect((await users.kim!.client.rpc("search_talent", {})).error?.message).toContain(
      "clients_only",
    );
    const { data, error } = await users.corp!.client.rpc("search_talent", { p_limit: 50 });
    expect(error).toBeNull();
    const names = (data as { username: string }[]).map((r) => r.username);
    expect(names).toContain(users.ada!.username);
    expect(names).not.toContain(users.pat!.username);
    expect(names).not.toContain(users.kim!.username);
    // Searching by its exact headline finds nothing either.
    const exact = await users.corp!.client.rpc("search_talent", { p_query: `Private ${run}` });
    expect(exact.data).toEqual([]);
  });

  it("nobody reads portfolio or contact rows directly", async () => {
    for (const client of [users.corp!.client, users.kim!.client]) {
      expect(
        (await client.from("portfolios").select("user_id").eq("user_id", users.ada!.id)).data,
      ).toEqual([]);
      expect((await client.from("portfolio_contacts").select("email")).data).toEqual([]);
    }
    expect((await anon.from("portfolio_contacts").select("email")).error).not.toBeNull();
    // The public page never carries contact details.
    const page = await anon.rpc("public_portfolio", { p_username: users.ada!.username });
    expect(JSON.stringify(page.data)).not.toContain("contact");
    expect(JSON.stringify(page.data)).not.toContain(`ada.contact.${run}`);
    // Clients-only fields are hidden from visitors.
    expect((page.data as { job_status: string | null }).job_status).toBeNull();
  });

  it("contact details stay hidden until the request is accepted, then reach only that client", async () => {
    const refused = await admin.rpc("send_hire_request", {
      p_client: users.corp!.id,
      p_username: users.pat!.username,
      p_title: "Private",
      p_message: "Trying to reach a private profile.",
    });
    expect(refused.error?.message).toContain("profile_not_found");

    requestId = await rpc<string>("send_hire_request", {
      p_client: users.corp!.id,
      p_username: users.ada!.username,
      p_title: "Sales analysis",
      p_message: "We need a three-week sales analysis.",
    });
    const before = await users.corp!.client.rpc("hire_request_contact", { p_request: requestId });
    expect(before.data).toEqual([]);
    // Browsers cannot accept on the learner's behalf.
    expect(
      (
        await users.corp!.client.rpc("respond_hire_request", {
          p_learner: users.ada!.id,
          p_request: requestId,
          p_accept: true,
        })
      ).error,
    ).not.toBeNull();
    await users
      .corp!.client.from("hire_requests")
      .update({ status: "accepted" })
      .eq("id", requestId);
    expect(
      (await users.corp!.client.rpc("hire_request_contact", { p_request: requestId })).data,
    ).toEqual([]);

    await rpc("respond_hire_request", {
      p_learner: users.ada!.id,
      p_request: requestId,
      p_accept: true,
    });
    const after = await users.corp!.client.rpc("hire_request_contact", { p_request: requestId });
    expect(after.data).toEqual([
      { email: `ada.contact.${run}@example.test`, phone: "+44 20 0000 0000" },
    ]);

    for (const client of [users.rival!.client, users.kim!.client, users.ada!.client]) {
      expect((await client.rpc("hire_request_contact", { p_request: requestId })).data).toEqual([]);
    }
    expect((await anon.rpc("hire_request_contact", { p_request: requestId })).error).not.toBeNull();
    // Outsiders cannot even see the request.
    expect(
      (await users.rival!.client.from("hire_requests").select("id").eq("id", requestId)).data,
    ).toEqual([]);

    // Blocking hides the details again.
    await rpc("block_user", { p_user: users.ada!.id, p_username: users.corp!.username });
    expect(
      (await users.corp!.client.rpc("hire_request_contact", { p_request: requestId })).data,
    ).toEqual([]);
    expect(
      (await users.corp!.client.rpc("public_portfolio", { p_username: users.ada!.username })).data,
    ).toBeNull();
    await rpc("unblock_user", { p_user: users.ada!.id, p_target: users.corp!.id });
  });

  it("the file bucket is closed to browsers; files open only through the access check", async () => {
    const path = filePath();
    const pdf = new Blob(["%PDF-1.4 test"], { type: "application/pdf" });
    expect(
      (await admin.storage.from("portfolio").upload(path, pdf, { contentType: "application/pdf" }))
        .error,
    ).toBeNull();
    for (const client of [anon, users.corp!.client, users.ada!.client]) {
      expect((await client.storage.from("portfolio").download(path)).error).not.toBeNull();
      const own = `${users.ada!.id}/${crypto.randomUUID()}.pdf`;
      expect((await client.storage.from("portfolio").upload(own, pdf)).error).not.toBeNull();
    }
    expect((await anon.storage.from("portfolio").list(users.ada!.id)).data ?? []).toEqual([]);

    const { data: item } = await users
      .ada!.client.from("portfolio_items")
      .insert({ user_id: users.ada!.id, title: "Report" })
      .select("id")
      .single();
    const { data: file } = await admin
      .from("portfolio_files")
      .insert({
        user_id: users.ada!.id,
        item_id: item!.id,
        storage_path: path,
        file_name: "report.pdf",
        mime_type: "application/pdf",
        size_bytes: 13,
      })
      .select("id")
      .single();
    expect((await anon.rpc("portfolio_file_access", { p_file: file!.id })).data).toBe(path);
    // Switching the portfolio off closes its files too.
    await users
      .ada!.client.from("portfolios")
      .update({ is_public: false })
      .eq("user_id", users.ada!.id);
    expect((await anon.rpc("portfolio_file_access", { p_file: file!.id })).data).toBeNull();
    expect(
      (await users.corp!.client.rpc("portfolio_file_access", { p_file: file!.id })).data,
    ).toBeNull();
    expect((await users.ada!.client.rpc("portfolio_file_access", { p_file: file!.id })).data).toBe(
      path,
    );
    await users
      .ada!.client.from("portfolios")
      .update({ is_public: true })
      .eq("user_id", users.ada!.id);
    await admin.storage.from("portfolio").remove([path]);
  });

  it("notifications, reviews and moderation cannot be forged from a browser", async () => {
    const ada = users.ada!.client;
    expect(
      (await ada.from("notifications").insert({ user_id: users.ada!.id, kind: "x", title: "Fake" }))
        .error,
    ).not.toBeNull();
    expect(
      (
        await users.corp!.client.from("talent_reviews").insert({
          request_id: requestId,
          client_id: users.corp!.id,
          learner_id: users.ada!.id,
          rating: 5,
        })
      ).error,
    ).not.toBeNull();
    for (const fn of [
      "moderate",
      "leave_review",
      "send_hire_request",
      "file_report",
      "block_user",
    ]) {
      expect((await ada.rpc(fn, {})).error, fn).not.toBeNull();
    }
    expect(
      (await ada.from("portfolios").update({ hidden_by_admin: false }).eq("user_id", users.ada!.id))
        .error,
    ).not.toBeNull();
    const { data: mine } = await ada.from("notifications").select("kind");
    expect((mine ?? []).map((n) => n.kind)).toContain("hire_request");
  });
});

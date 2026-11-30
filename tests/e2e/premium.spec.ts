/**
 * Phase 5 "done when", in the browser and over HTTP: free members cannot use
 * premium APIs; a declined test payment gives nothing; a successful one turns
 * Premium on; repeated and forged webhooks change nothing; cancelling keeps
 * the paid period; an expiry event turns Premium off again. Also AI Tutor
 * Plus (hints first) and a certificate with its public verification page.
 * Runs against a real local Supabase (E2E_AUTH=1) with PAYMENT_WEBHOOK_SECRET set.
 */
import { randomBytes, createHmac } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Browser, type Page } from "@playwright/test";

const enabled = process.env.E2E_AUTH === "1" && Boolean(process.env.PAYMENT_WEBHOOK_SECRET);
test.skip(!enabled, "needs a local Supabase (E2E_AUTH=1) and PAYMENT_WEBHOOK_SECRET");

const password = "Playwright-test-1";
let n = 0;

function adminClient() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function expectAccessible(page: Page) {
  await expect(page).toHaveTitle(/\S/);
  const [scrollWidth, innerWidth] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ]);
  expect(scrollWidth, `${page.url()} is wider than the screen`).toBeLessThanOrEqual(innerWidth);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

async function person(browser: Browser, prefix: string, projectName: string) {
  n += 1;
  const context = await browser.newContext({
    extraHTTPHeaders: { "x-forwarded-for": `10.${(process.pid % 200) + 1}.251.${(n % 250) + 1}` },
    ...(projectName === "mobile"
      ? { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }
      : {}),
  });
  const page = await context.newPage();
  const username = `${prefix}_${projectName[0]}${Date.now().toString(36)}_${n}`.slice(0, 30);
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill(`${username}@example.test`);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByLabel("Username").fill(username);
  const dob = new Date();
  dob.setUTCFullYear(dob.getUTCFullYear() - 30);
  await page.getByLabel("Date of birth").fill(dob.toISOString().slice(0, 10));
  await page.getByLabel("Time zone").selectOption("Europe/London");
  await page.getByRole("button", { name: "Finish setting up" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  const { data } = await adminClient()
    .from("profiles")
    .select("id")
    .eq("username", username)
    .single();
  return { page, context, username, id: data!.id as string };
}

/** Sends a provider event signed like the real provider would. */
async function sendWebhook(
  page: Page,
  event: object,
  secret = process.env.PAYMENT_WEBHOOK_SECRET!,
) {
  const body = JSON.stringify(event);
  const t = Math.floor(Date.now() / 1000);
  const v1 = createHmac("sha256", secret).update(`${t}.${body}`).digest("hex");
  return page.request.post("/api/webhooks/payments", {
    data: body,
    headers: { "content-type": "application/json", "x-payment-signature": `t=${t},v1=${v1}` },
  });
}

test("free members are refused; checkout, webhooks, cancellation and expiry decide Premium", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const admin = adminClient();
  const me = await person(browser, "prem", info.project.name);
  const { data: lessons } = await admin
    .from("lessons")
    .select("id, slug")
    .eq("status", "published")
    .limit(2);
  const [lesson, otherLesson] = lessons as { id: string; slug: string }[];
  const { data: project } = await admin
    .from("projects")
    .select("id, title")
    .eq("slug", "sales-summary")
    .single();
  await admin.from("project_completions").insert({ user_id: me.id, project_id: project!.id });

  // Free: the tutor shows the upgrade, the API refuses, certificates need Premium.
  await me.page.goto(`/learn/lesson/${lesson!.slug}`);
  await expect(me.page.getByRole("link", { name: "See Premium" })).toBeVisible();
  const free = await me.page.request.post("/api/tutor", {
    data: { contextKind: "lesson", contextId: lesson!.id, mode: "hint" },
  });
  expect(free.status()).toBe(403);
  expect((await free.json()).code).toBe("premium_required");
  const visitor = await browser.newContext();
  const signedOut = await visitor.request.post(`${info.project.use.baseURL ?? ""}/api/tutor`, {
    data: { contextKind: "lesson", contextId: lesson!.id, mode: "hint" },
  });
  expect(signedOut.status()).toBe(401);
  await me.page.goto("/certificates");
  await expect(me.page.getByRole("link", { name: "Get Premium to claim" })).toBeVisible();

  // A declined test payment gives nothing.
  await me.page.goto("/premium");
  await expectAccessible(me.page);
  await me.page.getByRole("button", { name: "Choose monthly" }).click();
  await expect(me.page).toHaveURL(/\/checkout\/test\/cs_test_/);
  await expect(me.page.getByText("Test mode: nothing is charged.")).toBeVisible();
  await expectAccessible(me.page);
  await me.page.getByRole("button", { name: "Decline payment (test)" }).click();
  await expect(me.page).toHaveURL(/status=declined/);
  await expect(me.page.getByText("The payment was declined.")).toBeVisible();
  await expect(me.page.getByText("Free", { exact: true })).toBeVisible();

  // A successful one turns Premium on.
  await me.page.goto("/premium");
  await me.page.getByRole("button", { name: "Choose yearly" }).click();
  await me.page.getByRole("button", { name: "Pay with test card" }).click();
  await expect(me.page).toHaveURL(/status=success/);
  await expect(me.page.getByText("Payment received. Premium is on.")).toBeVisible();
  await expect(me.page.getByText(/Renews on/)).toBeVisible();
  await expectAccessible(me.page);

  // AI Tutor Plus: hints first, then the walkthrough.
  await me.page.goto(`/learn/lesson/${lesson!.slug}`);
  const tutor = me.page.getByRole("complementary", { name: "AI Tutor Plus" });
  await expect(tutor.getByRole("button", { name: "Show full walkthrough" })).toBeDisabled();
  await tutor.getByRole("button", { name: "Get a hint" }).click();
  await expect(tutor.getByText(/Hint 1 for/)).toBeVisible();
  await tutor.getByRole("button", { name: "Get a hint" }).click();
  await expect(tutor.getByText(/Hint 2 for/)).toBeVisible();
  await tutor.getByRole("button", { name: "Show full walkthrough" }).click();
  await expect(tutor.getByText(/Walkthrough for/)).toBeVisible();
  await expectAccessible(me.page);
  // The server enforces hints-first, whatever the page shows.
  const early = await me.page.request.post("/api/tutor", {
    data: { contextKind: "lesson", contextId: otherLesson!.id, mode: "answer" },
  });
  expect(early.status()).toBe(409);

  // A certificate, checked on the public page by someone signed out.
  await me.page.goto("/certificates");
  await me.page.getByRole("button", { name: `Claim certificate for ${project!.title}` }).click();
  const codeText = me.page.getByText(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  await expect(codeText).toBeVisible();
  const code = (await codeText.textContent())!.trim();
  const anon = await visitor.newPage();
  await anon.goto(`/verify/${code}`);
  await expect(anon.getByText("Valid certificate")).toBeVisible();
  await expect(anon.getByRole("heading", { level: 1, name: project!.title })).toBeVisible();
  await expectAccessible(anon);

  // Webhooks: forged and repeated events change nothing.
  const { data: sub } = await admin
    .from("subscriptions")
    .select("provider_subscription_id")
    .eq("user_id", me.id)
    .single();
  const forged = await sendWebhook(
    me.page,
    {
      id: `evt_forged_${randomBytes(6).toString("hex")}`,
      type: "subscription.expired",
      occurred_at: new Date().toISOString(),
      data: { subscription_id: sub!.provider_subscription_id },
    },
    "not-the-real-secret-1234",
  );
  expect(forged.status()).toBe(400);
  const renewal = {
    id: `evt_e2e_${randomBytes(6).toString("hex")}`,
    type: "subscription.renewed",
    occurred_at: new Date().toISOString(),
    data: {
      subscription_id: sub!.provider_subscription_id,
      period_end: new Date(Date.now() + 400 * 86_400_000).toISOString(),
    },
  };
  expect(await (await sendWebhook(me.page, renewal)).json()).toEqual({ result: "renewed" });
  expect(await (await sendWebhook(me.page, renewal)).json()).toEqual({ result: "duplicate" });

  // Cancelling keeps the paid period.
  await me.page.goto("/settings/billing");
  me.page.once("dialog", (d) => void d.accept());
  await me.page.getByRole("button", { name: "Cancel subscription" }).click();
  // The page refreshes and shows the new state in place of the button.
  await expect(me.page.getByText(/Cancelled\. Premium ends on/)).toBeVisible();
  await expect(me.page.getByRole("button", { name: "Cancel subscription" })).toHaveCount(0);

  // The provider's expiry event ends it, and the premium API refuses again.
  const expired = await sendWebhook(me.page, {
    id: `evt_e2e_${randomBytes(6).toString("hex")}`,
    type: "subscription.expired",
    occurred_at: new Date(Date.now() + 1000).toISOString(),
    data: { subscription_id: sub!.provider_subscription_id },
  });
  expect(await expired.json()).toEqual({ result: "expired" });
  await me.page.goto("/settings/billing");
  await expect(me.page.getByText("Your Premium subscription has ended.")).toBeVisible();
  const after = await me.page.request.post("/api/tutor", {
    data: { contextKind: "lesson", contextId: lesson!.id, mode: "hint" },
  });
  expect(after.status()).toBe(403);

  await visitor.close();
  await me.context.close();
});

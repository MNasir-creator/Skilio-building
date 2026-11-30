/**
 * Phase 6 "done when", in the browser: only Premium members can view leads;
 * opening a lead counts towards the monthly limit and is logged; a public
 * removal request (no login) hides the matching lead at once; an admin adds,
 * approves and removes listings.
 * Runs against a real local Supabase (E2E_AUTH=1).
 */
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Browser, type Page } from "@playwright/test";

const enabled = process.env.E2E_AUTH === "1";
test.skip(!enabled, "needs a local Supabase (E2E_AUTH=1)");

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
    extraHTTPHeaders: { "x-forwarded-for": `10.${(process.pid % 200) + 1}.252.${(n % 250) + 1}` },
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

const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

test("only Premium members view leads; views are limited and logged; a removal request hides a lead", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const run = `${info.project.name[0]}${Date.now().toString(36)}`;
  const admin = adminClient();
  const free = await person(browser, "lfree", info.project.name);
  const buyer = await person(browser, "lbuy", info.project.name);
  const boss = await person(browser, "lboss", info.project.name);
  // Test setup with the secret key: Premium for the buyer, admin for the boss.
  await admin.from("subscriptions").insert({
    user_id: buyer.id,
    provider: "mock",
    provider_subscription_id: `sub_e2e_${run}`,
    plan: "monthly",
    status: "active",
    current_period_end: new Date(Date.now() + 20 * 86_400_000).toISOString(),
    last_event_at: new Date().toISOString(),
  });
  await admin.from("user_roles").insert({ user_id: boss.id, role: "admin" });

  // Free members are refused.
  await free.page.goto("/leads");
  await expect(free.page.getByText("Business leads are part of Premium")).toBeVisible();
  await expect(free.page.getByRole("button", { name: /Open contact details/ })).toHaveCount(0);
  await expectAccessible(free.page);

  // An admin adds a lead with its source and permission, then approves it.
  const business = `Tidewater Analytics ${run}`;
  const email = `owner.${run}@tidewater.example`;
  await boss.page.goto("/admin/leads");
  await boss.page.getByLabel("Business name").fill(business);
  await boss.page.getByLabel("Industry").fill("Consulting");
  await boss.page.getByLabel("Country").fill("Portugal");
  await boss.page.getByLabel("Contact email").fill(email);
  await boss.page.getByLabel("Source").fill("Signed partner form");
  await boss.page.getByLabel("Proof").fill(`Owner opted in on ${day(-1)} (form #${run})`);
  await boss.page.getByLabel("Date checked").fill(day(-1));
  await boss.page.getByLabel("Valid until").fill(day(180));
  await boss.page.getByRole("button", { name: "Save lead for review" }).click();
  await expect(boss.page.getByText("Saved. It stays hidden until it is approved.")).toBeVisible();
  await expectAccessible(boss.page);
  // Not visible before approval.
  await buyer.page.goto(`/leads?q=${encodeURIComponent(run)}`);
  await expect(buyer.page.getByText("No listings match")).toBeVisible();
  await boss.page.reload();
  await boss.page.getByRole("button", { name: `Approve ${business}` }).click();
  await expect(boss.page.getByRole("button", { name: `Approve ${business}` })).toHaveCount(0);

  // A Premium member finds it and opens it: counted and logged.
  await buyer.page.goto(`/leads?q=${encodeURIComponent(run)}`);
  await expect(buyer.page.getByRole("heading", { level: 3, name: business })).toBeVisible();
  await expect(buyer.page.getByText(email)).toHaveCount(0);
  await expect(buyer.page.getByText("0 of 50")).toBeVisible();
  await expectAccessible(buyer.page);
  await buyer.page.getByRole("button", { name: `Open contact details for ${business}` }).click();
  await expect(buyer.page.getByRole("link", { name: email })).toBeVisible();
  await buyer.page.goto(`/leads?q=${encodeURIComponent(run)}`);
  await expect(buyer.page.getByText("1 of 50")).toBeVisible();
  const { data: lead } = await admin
    .from("lead_listings")
    .select("id")
    .eq("business_name", business)
    .single();
  const { data: log } = await admin
    .from("lead_access_log")
    .select("counted")
    .eq("lead_id", lead!.id)
    .eq("user_id", buyer.id);
  expect(log).toEqual([{ counted: true }]);

  // A signed-out visitor asks for removal: the lead disappears at once.
  const visitor = await browser.newContext();
  const anon = await visitor.newPage();
  await anon.goto("/remove-my-data");
  await expectAccessible(anon);
  await anon.getByLabel("Your name").fill("Tidewater Owner");
  await anon.getByLabel("Your email").fill(email.toUpperCase());
  await anon.getByLabel("Business name").fill(business);
  await anon.getByRole("button", { name: "Ask for removal" }).click();
  await expect(
    anon.getByText(/If we list a business matching these details, it is hidden now/),
  ).toBeVisible();
  await buyer.page.goto(`/leads?q=${encodeURIComponent(run)}`);
  await expect(buyer.page.getByText("No listings match")).toBeVisible();

  // The admin sees the request with its due date and confirms the removal.
  await boss.page.goto("/admin/leads");
  const request = boss.page.getByRole("listitem").filter({ hasText: `On hold: ${business}` });
  await expect(request).toBeVisible();
  await expect(request.getByText(/^Due /)).toBeVisible();
  await request.getByRole("button", { name: "Remove listing" }).click();
  await expect(boss.page.getByText(`On hold: ${business}`)).toHaveCount(0);
  const { data: removed } = await admin
    .from("lead_listings")
    .select("removed_at")
    .eq("id", lead!.id)
    .single();
  expect(removed!.removed_at).not.toBeNull();

  await visitor.close();
  for (const who of [free, buyer, boss]) await who.context.close();
});

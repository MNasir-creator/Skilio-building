/**
 * Phase 3 "done when": a full test event runs from registration to medals in
 * the browser, and someone who is not a judge cannot open the scoring pages.
 * A company creates the event, an admin approves it, a learner enters, a judge
 * scores, the company publishes results and the medal shows on the dashboard.
 * Runs against a real local Supabase (E2E_AUTH=1).
 */
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Browser, type Page } from "@playwright/test";

const enabled = process.env.E2E_AUTH === "1";
test.skip(!enabled, "needs a local Supabase (E2E_AUTH=1)");

const password = "Playwright-test-1";
const HOUR = 3_600_000;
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

async function learner(browser: Browser, prefix: string, projectName: string) {
  n += 1;
  const context = await browser.newContext({
    extraHTTPHeaders: { "x-forwarded-for": `10.${(process.pid % 200) + 1}.230.${(n % 250) + 1}` },
    ...(projectName === "mobile"
      ? { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }
      : {}),
  });
  const page = await context.newPage();
  const username = `${prefix}_${Date.now().toString(36)}_${n}`.slice(0, 30);
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill(`${username}@example.test`);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByLabel("Username").fill(username);
  const dob = new Date();
  dob.setUTCFullYear(dob.getUTCFullYear() - 25);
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

/**
 * The page shows "Page not found" and none of the event. (Streamed pages can
 * answer 200 with the not-found screen, so check what the visitor sees.)
 */
async function expectNotFound(page: Page, path: string, secret: string) {
  const res = await page.goto(path);
  expect([200, 404]).toContain(res?.status());
  await expect(page.getByText("Page not found", { exact: true })).toBeVisible();
  await expect(page.getByText(secret)).toHaveCount(0);
}

/** Accept the next "Are you sure?" dialog, then click. */
async function confirmClick(page: Page, name: string) {
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name }).click();
}

test("a company's hackathon runs from registration to medals", async ({ browser }, info) => {
  test.setTimeout(300_000);
  const admin = adminClient();
  const company = await learner(browser, "acme", info.project.name);
  const boss = await learner(browser, "boss", info.project.name);
  const judge = await learner(browser, "judge", info.project.name);
  const solo = await learner(browser, "solo", info.project.name);
  const outsider = await learner(browser, "out", info.project.name);
  await admin.from("profiles").update({ account_type: "client" }).eq("id", company.id);
  await admin.from("user_roles").insert([
    { user_id: boss.id, role: "admin" },
    { user_id: judge.id, role: "judge" },
  ]);

  // The company drafts an event with a rubric and a judge, then asks for approval.
  const title = `E2E Sprint ${Date.now().toString(36)} ${info.project.name}`;
  await company.page.goto("/organize");
  await company.page.getByRole("link", { name: "New hackathon" }).click();
  await company.page.getByLabel("Title").fill(title);
  await company.page.getByLabel("Organised by").fill("Acme Data");
  await company.page.getByLabel("One-line summary").fill("Answer one question with open data.");
  await company.page.getByLabel("Brief").fill("Build something **useful**.");
  await expectAccessible(company.page);
  await company.page.getByRole("button", { name: "Create draft" }).click();
  await expect(company.page.getByText("Created and sent to an admin for approval.")).toBeVisible();
  const { data: event } = await admin
    .from("hackathons")
    .select("id, slug, status")
    .eq("title", title)
    .single();
  expect(event!.status).toBe("pending_review"); // a company's event always needs approval
  const manageUrl = `/organize/${event!.id}`;

  await company.page.getByRole("textbox", { name: "Criterion 1" }).fill("Insight");
  await company.page.getByLabel("What judges look for").fill("Answers a real question.");
  await company.page.getByRole("button", { name: "Save rubric" }).click();
  await expect(company.page.getByText("Rubric saved.")).toBeVisible();
  await company.page.getByLabel("Add a judge by username").fill(judge.username);
  await company.page.getByRole("button", { name: "Add judge" }).click();
  await expect(company.page.getByText(`@${judge.username} is now a judge`)).toBeVisible();
  await company.page.getByLabel("Announcement title").fill("Kick-off");
  await company.page.getByLabel("Message").fill("Welcome, builders!");
  await company.page.getByRole("button", { name: "Post announcement" }).click();
  await expect(company.page.getByText("Announcement posted.")).toBeVisible();
  await expectAccessible(company.page);

  // Not public until approved.
  await expectNotFound(outsider.page, `/hackathons/${event!.slug}`, title);

  // An admin approves it.
  await boss.page.goto("/organize");
  await expect(boss.page.getByRole("heading", { name: "Waiting for your approval" })).toBeVisible();
  await boss.page.getByRole("link", { name: new RegExp(title) }).click();
  await boss.page.getByRole("button", { name: "Approve and publish" }).click();
  await expect(
    boss.page.getByText("Published", { exact: true }).filter({ visible: true }),
  ).toBeVisible();

  // Open registration now (the event was created with tomorrow's dates).
  await admin
    .from("hackathons")
    .update({
      registration_opens_at: new Date(Date.now() - HOUR).toISOString(),
      registration_closes_at: new Date(Date.now() + HOUR).toISOString(),
      submission_deadline: new Date(Date.now() + 2 * HOUR).toISOString(),
    })
    .eq("id", event!.id);

  // A learner registers alone and submits an entry.
  await solo.page.goto("/hackathons");
  await solo.page.getByRole("link", { name: new RegExp(title) }).click();
  await expect(solo.page.getByText("Welcome, builders!")).toBeVisible();
  await expectAccessible(solo.page);
  await solo.page.getByRole("button", { name: "Register" }).click();
  await expect(solo.page.getByText(/You are registered/).first()).toBeVisible();
  await solo.page.getByLabel("GitHub repository").fill("https://github.com/solo/sprint");
  await solo.page.getByLabel("What you built").fill("A small air quality dashboard.");
  await solo.page.getByRole("button", { name: "Submit entry" }).click();
  await expect(solo.page.getByText("Entry saved. You can update it")).toBeVisible();

  // The deadline passes (the database checks the time itself).
  await admin
    .from("hackathons")
    .update({
      registration_opens_at: new Date(Date.now() - 3 * HOUR).toISOString(),
      registration_closes_at: new Date(Date.now() - 2 * HOUR).toISOString(),
      submission_deadline: new Date(Date.now() - HOUR).toISOString(),
    })
    .eq("id", event!.id);

  // Someone who is not a judge cannot open the judging or organizer pages.
  await expectNotFound(outsider.page, `/judge/${event!.id}`, "Answers a real question.");
  await expectNotFound(solo.page, `/judge/${event!.id}`, "Answers a real question.");
  await expectNotFound(outsider.page, manageUrl, "Judges done");
  await expectNotFound(solo.page, manageUrl, "Judges done");

  // The judge scores the entry on the rubric.
  await judge.page.goto("/judge");
  await judge.page.getByRole("link", { name: new RegExp(title) }).click();
  await judge.page.getByRole("link", { name: /solo_/ }).click();
  await judge.page
    .getByRole("group", { name: /Insight/ })
    .getByText("4", { exact: true })
    .click();
  await judge.page.getByLabel("Feedback for the entrants").fill("Clear and useful.");
  await expectAccessible(judge.page);
  await judge.page.getByRole("button", { name: "Save scores" }).click();
  await expect(judge.page).toHaveURL(/saved=1/);
  await expect(judge.page.getByText("Scored", { exact: true })).toBeVisible();

  // The company publishes results; the medal is awarded once.
  await company.page.goto(manageUrl);
  await expect(company.page.getByText("1 / 1")).toBeVisible();
  await confirmClick(company.page, "Publish results and award medals");
  await expect(
    company.page.getByText("Results are public and medals are awarded.").filter({ visible: true }),
  ).toBeVisible();

  const { data: medals } = await admin
    .from("event_medals")
    .select("user_id, medal")
    .eq("hackathon_id", event!.id);
  expect(medals).toEqual([{ user_id: solo.id, medal: "gold" }]);

  await solo.page.goto(`/hackathons/${event!.slug}`);
  const results = solo.page.getByRole("table", { name: "Final ranking, best first" });
  await expect(results.getByText("gold")).toBeVisible();
  await expect(solo.page.getByText("Clear and useful.")).toBeVisible();
  await expect(solo.page.getByText(judge.username)).toHaveCount(0);
  await expectAccessible(solo.page);
  await solo.page.goto("/dashboard");
  await expect(
    solo.page.getByRole("region", { name: "Hackathon medals" }).getByText(title),
  ).toBeVisible();

  for (const who of [company, boss, judge, solo, outsider]) await who.context.close();
});

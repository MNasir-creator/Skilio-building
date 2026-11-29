/**
 * End-to-end auth flows against a real (local) Supabase.
 * Runs only when E2E_AUTH=1 (the CI "integration" job sets it up).
 */
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";

const enabled = process.env.E2E_AUTH === "1";
test.skip(!enabled, "needs a local Supabase (E2E_AUTH=1)");

const password = "Playwright-test-1";

// Each test acts from its own client address, like separate real visitors.
// (The app rate-limits sign-ups per address; one shared address would trip it.)
let ipCounter = 0;
async function useOwnAddress(page: Page) {
  ipCounter += 1;
  const ip = `10.${(process.pid % 200) + 1}.${Math.floor(ipCounter / 250)}.${(ipCounter % 250) + 1}`;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
}

test.beforeEach(async ({ page }) => {
  await useOwnAddress(page);
});
let counter = 0;
function uniqueName(prefix: string) {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}_${counter}`.slice(0, 30);
}

function adminClient() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function yearsAgo(n: number) {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() - n);
  d.setUTCDate(d.getUTCDate() - 2);
  return d.toISOString().slice(0, 10);
}

async function signUp(page: Page, email: string) {
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
}

async function onboard(
  page: Page,
  opts: { username: string; age?: number; accountType?: "learner" | "client"; timezone?: string },
) {
  await page.getByLabel("Username").fill(opts.username);
  await page.getByLabel("Date of birth").fill(yearsAgo(opts.age ?? 30));
  await page.getByLabel("Time zone").selectOption(opts.timezone ?? "Europe/London");
  if (opts.accountType === "client") await page.getByLabel(/To hire people/).check();
  await page.getByRole("button", { name: "Finish setting up" }).click();
}

async function newUser(page: Page, prefix = "user") {
  const username = uniqueName(prefix);
  const email = `${username}@example.test`;
  await signUp(page, email);
  await onboard(page, { username });
  await expect(page).toHaveURL(/\/dashboard/);
  return { username, email };
}

async function expectNoA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
}

test("signed-out visitors are sent to sign in, and come back after", async ({ page }) => {
  await page.goto("/settings/profile");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fsettings%2Fprofile/);
  await expectNoA11yViolations(page);
});

test("sign up, onboard, edit profile, privacy and time zone, sign out", async ({ page }) => {
  const { username, email } = await newUser(page);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome");
  await expectNoA11yViolations(page);

  // Profile
  await page.goto("/settings/profile");
  await expect(page.locator("dd", { hasText: `@${username}` })).toBeVisible();
  await page.getByLabel("Display name").fill("Test Person");
  await page.getByLabel("About you").fill("Learning Pandas.");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile saved.")).toBeVisible();
  await expectNoA11yViolations(page);

  // Privacy: off by default, can be turned on
  await page.goto("/settings/privacy");
  const toggle = page.getByLabel(/Show me on the leaderboard/);
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  await page.getByRole("button", { name: "Save privacy settings" }).click();
  await expect(page.getByText("Privacy settings saved.")).toBeVisible();

  // Time zone: first change allowed, second refused for 30 days
  await page.getByLabel("Time zone").selectOption("Asia/Tokyo");
  await page.getByRole("button", { name: "Save time zone" }).click();
  await expect(page.getByText("Time zone saved")).toBeVisible();
  await page.reload();
  await page.getByLabel("Time zone").selectOption("America/New_York");
  await page.getByRole("button", { name: "Save time zone" }).click();
  await expect(page.getByText(/once every 30 days/).first()).toBeVisible();
  await expectNoA11yViolations(page);

  // Sign out, then sign back in
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Sign out" }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
});

test("wrong password shows one generic error", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill("nobody@example.test");
  await page.getByLabel("Password").fill("Wrong-password-1");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("The email or password is not correct.")).toBeVisible();
});

test("under-13s are refused and their account is removed", async ({ page }) => {
  const username = uniqueName("kid");
  await signUp(page, `${username}@example.test`);
  await onboard(page, { username, age: 12 });
  await expect(page).toHaveURL(/\/sign-up\?blocked=age/);
  await expect(
    page.getByText(
      "You need to be 13 or older to use this site. We did not keep any of your details.",
    ),
  ).toBeVisible();
  const { data } = await adminClient().from("profiles").select("id").eq("username", username);
  expect(data).toEqual([]);
});

test("under-18s cannot choose a client account", async ({ page }) => {
  const username = uniqueName("teen");
  await signUp(page, `${username}@example.test`);
  await onboard(page, { username, age: 16, accountType: "client" });
  await expect(page.getByText("Client accounts are for people aged 18 or over.")).toBeVisible();
  await expect(page).toHaveURL(/\/onboarding$/);
});

test("non-admins get 404 from the admin area and see no admin link", async ({ page }) => {
  await newUser(page);
  await expect(page.getByRole("link", { name: "Users and roles" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Content" })).toHaveCount(0);
  const contentResponse = await page.goto("/admin/content");
  expect(contentResponse?.status()).toBe(404);
  const response = await page.goto("/admin");
  expect(response?.status()).toBe(404);
});

test("an admin can grant a role, and it is audited", async ({ page, browser }) => {
  // Another user to receive the role.
  const otherContext = await browser.newContext();
  const otherPage = await otherContext.newPage();
  await useOwnAddress(otherPage);
  const target = await newUser(otherPage, "target");
  await otherContext.close();

  const me = await newUser(page, "admin");
  // Test setup: make this user an admin directly with the secret key.
  const admin = adminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id")
    .eq("username", me.username)
    .single();
  await admin.from("user_roles").insert({ user_id: profile!.id, role: "admin" });

  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Admin", level: 1 })).toBeVisible();
  await page.getByLabel("Search by username").fill(target.username);
  await page.getByRole("button", { name: "Search users" }).click();
  await page.getByRole("button", { name: `Grant mentor role to @${target.username}` }).click();
  await expect(
    page.getByRole("button", { name: `Remove mentor role from @${target.username}` }),
  ).toBeVisible();
  await expect(page.getByText("role.granted").first()).toBeVisible();
  await expectNoA11yViolations(page);
});

test("an admin publishes a lesson; a learner finishes it and sees progress", async ({
  page,
  browser,
}) => {
  // Admin publishes the first sample lesson (seeded as a draft).
  const me = await newUser(page, "editor");
  const admin = adminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id")
    .eq("username", me.username)
    .single();
  await admin.from("user_roles").insert({ user_id: profile!.id, role: "admin" });

  await page.goto("/admin/content");
  await expect(page.getByRole("heading", { name: "Content", level: 1 })).toBeVisible();
  const publish = page.getByRole("button", { name: "Publish lesson Your first Python program" });
  if (await publish.isVisible()) await publish.click();
  await expect(
    page.getByRole("button", { name: "Unpublish lesson Your first Python program" }),
  ).toBeVisible();
  await expectNoA11yViolations(page);

  // A learner in another browser.
  const learnerContext = await browser.newContext();
  const learner = await learnerContext.newPage();
  await useOwnAddress(learner);
  await newUser(learner, "learner");

  const lessonUrl = "/learn/lesson/your-first-python-program";
  // Before submitting, the page must not contain any answer or explanation.
  const html = await (await learner.request.get(lessonUrl)).text();
  expect(html).not.toContain("Without quotes, 2 + 3 is maths");
  expect(html).not.toContain("correct_option_ids");
  expect(html).not.toMatch(/correctOptionIds/);

  await learner.goto("/learn/python");
  await expect(learner.getByRole("link", { name: /Your first Python program/ })).toBeVisible();
  await learner.goto(lessonUrl);
  await expect(
    learner.getByRole("heading", { name: "Your first Python program", level: 1 }),
  ).toBeVisible();
  await expect(learner.getByText("Sample").first()).toBeVisible();
  await expectNoA11yViolations(learner);

  // Completing before passing is refused.
  await learner.getByRole("button", { name: "Mark lesson as complete" }).click();
  await expect(
    learner.getByText("Pass the quiz first, then mark the lesson as complete."),
  ).toBeVisible();

  const q = (n: number) => learner.locator("fieldset").nth(n);
  // A wrong attempt: shows which are wrong, but not the answers.
  await q(0).getByLabel("2 + 3", { exact: true }).check();
  await q(1).getByLabel("# say hello").check();
  await q(2).getByLabel("Bottom to top").check();
  await learner.getByRole("button", { name: "Check my answers" }).click();
  await expect(learner.getByText(/Not passed yet: 1 of 3 correct/)).toBeVisible();
  await expect(learner.getByText("Without quotes, 2 + 3 is maths")).toHaveCount(0);
  await expect(learner.getByText("Correct answer")).toHaveCount(0);

  // A passing attempt reveals answers and explanations.
  await q(0).getByLabel("5", { exact: true }).check();
  await q(2).getByLabel("Top to bottom").check();
  await learner.getByRole("button", { name: "Submit again" }).click();
  await expect(learner.getByText(/Passed: 3 of 3 correct/)).toBeVisible();
  await expect(
    learner.getByText("Without quotes, 2 + 3 is maths, so Python prints the result: 5."),
  ).toBeVisible();

  await learner.getByRole("button", { name: "Mark lesson as complete" }).click();
  await expect(learner.getByText("Lesson complete", { exact: true })).toBeVisible();

  // Progress shows on the path page and the dashboard.
  await learner.goto("/learn/python");
  await expect(learner.getByText(/^1\/\d+ lessons$/).first()).toBeVisible();
  await expect(learner.getByRole("img", { name: "Completed" }).first()).toBeVisible();
  await learner.goto("/dashboard");
  await expect(learner.getByText(/^1\/\d+ lessons$/).first()).toBeVisible();
  await learnerContext.close();
});

test("draft lessons are invisible to learners", async ({ page }) => {
  await newUser(page);
  const response = await page.goto("/learn/lesson/making-decisions-with-if");
  expect(response?.status()).toBe(404);
});

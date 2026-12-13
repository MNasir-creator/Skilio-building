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

async function expectFitsScreen(page: Page) {
  const [scrollWidth, innerWidth] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ]);
  expect(scrollWidth, `${page.url()} is wider than the screen`).toBeLessThanOrEqual(innerWidth);
}

async function expectNoA11yViolations(page: Page) {
  // Next.js streams the <title> in; wait for it before scanning.
  await expect(page).toHaveTitle(/\S/);
  await expectFitsScreen(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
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

test("an unconfirmed email is told to confirm and can get the link again", async ({ page }) => {
  // Local Supabase confirms emails automatically, so make an unconfirmed account directly.
  const email = `${uniqueName("unconf")}@example.test`;
  const { error } = await adminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: false,
  });
  expect(error).toBeNull();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText(/Confirm your email first/)).toBeVisible();
  await page.getByRole("button", { name: "Send the confirmation link again" }).click();
  await expect(page.getByText(/we sent a new link/)).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in/);
  await expectNoA11yViolations(page);
});

test("a cancelled Google sign-in explains itself instead of blaming an email link", async ({
  page,
}) => {
  await page.goto("/auth/callback?error=access_denied&error_description=cancelled");
  await expect(page).toHaveURL(/\/sign-in\?error=google/);
  await expect(page.getByText(/Google sign-in did not finish/)).toBeVisible();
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
  await expect(page.getByRole("link", { name: "Users and roles", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Content", exact: true })).toHaveCount(0);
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

  // Admins get visible shortcuts on the dashboard (no hidden menu items on phones).
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Admin tools" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open content" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Content", exact: true })).toBeInViewport();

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
  // A long journey: two sign-ups, publishing, two quiz attempts and progress checks.
  test.setTimeout(120_000);
  const admin = adminClient();
  // Each run gets its own draft lesson (with a quiz) so parallel runs never collide.
  const tag = uniqueName("lesson").replaceAll("_", "-");
  const title = `Test lesson ${tag}`;
  const { data: mod } = await admin
    .from("modules")
    .select("id")
    .eq("id", "30000000-0000-4000-8000-000000000001")
    .single();
  const { data: lesson } = await admin
    .from("lessons")
    .insert({
      module_id: mod!.id,
      slug: tag,
      title,
      summary: "A lesson created by the end-to-end test.",
      body_md: "## Hello\n\nThis lesson checks the **publish to progress** flow.",
      position: 100 + counter,
      is_sample: true,
    })
    .select("id")
    .single();
  const { data: quiz } = await admin
    .from("quizzes")
    .insert({ lesson_id: lesson!.id, pass_percent: 100 })
    .select("id")
    .single();
  const { data: questions } = await admin
    .from("quiz_questions")
    .insert([
      {
        quiz_id: quiz!.id,
        position: 1,
        prompt: "What does `print(2 + 3)` show?",
        kind: "single",
        options: [
          { id: "a", text: "2 + 3" },
          { id: "b", text: "5" },
        ],
      },
      {
        quiz_id: quiz!.id,
        position: 2,
        prompt: "Pick the even numbers.",
        kind: "multiple",
        options: [
          { id: "a", text: "2" },
          { id: "b", text: "3" },
          { id: "c", text: "4" },
        ],
      },
    ])
    .select("id, position");
  const byPos = Object.fromEntries((questions ?? []).map((q) => [q.position, q.id]));
  await admin.from("quiz_answer_keys").insert([
    { question_id: byPos[1], correct_option_ids: ["b"], explanation: "SECRET-EXPLANATION-ONE" },
    {
      question_id: byPos[2],
      correct_option_ids: ["a", "c"],
      explanation: "SECRET-EXPLANATION-TWO",
    },
  ]);

  // The admin publishes it from the editor.
  const me = await newUser(page, "editor");
  const { data: profile } = await admin
    .from("profiles")
    .select("id")
    .eq("username", me.username)
    .single();
  await admin.from("user_roles").insert({ user_id: profile!.id, role: "admin" });
  await page.goto(`/admin/content/lessons/${lesson!.id}`);
  await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
  await page.getByRole("button", { name: `Publish lesson ${title}` }).click();
  await expect(page.getByRole("button", { name: `Unpublish lesson ${title}` })).toBeVisible();
  await expectNoA11yViolations(page);

  // A learner in another browser.
  const learnerContext = await browser.newContext();
  const learner = await learnerContext.newPage();
  await useOwnAddress(learner);
  await newUser(learner, "learner");

  const lessonUrl = `/learn/lesson/${tag}`;
  // Before submitting, the page must not contain any answer or explanation.
  const html = await (await learner.request.get(lessonUrl)).text();
  expect(html).toContain(title);
  expect(html).not.toContain("SECRET-EXPLANATION");
  expect(html).not.toContain("correct_option_ids");
  expect(html).not.toMatch(/correctOptionIds/);

  await learner.goto("/learn/python");
  await learner
    .getByRole("link", { name: new RegExp(title) })
    .first()
    .click();
  await expect(learner.getByRole("heading", { name: title, level: 1 })).toBeVisible();
  await expectNoA11yViolations(learner);

  // Completing before passing is refused.
  await learner.getByRole("button", { name: "Mark lesson as complete" }).click();
  await expect(
    learner.getByText("Pass the quiz first, then mark the lesson as complete."),
  ).toBeVisible();

  const q = (n: number) => learner.locator("fieldset").nth(n);
  // A wrong attempt: shows which are wrong, but not the answers.
  await q(0).getByLabel("2 + 3", { exact: true }).check();
  await q(1).getByLabel("2", { exact: true }).check();
  await learner.getByRole("button", { name: "Check my answers" }).click();
  await expect(learner.getByText(/Not passed yet: 0 of 2 correct/)).toBeVisible();
  await expect(learner.getByText(/SECRET-EXPLANATION/)).toHaveCount(0);
  await expect(learner.getByText("Correct answer")).toHaveCount(0);

  // A passing attempt reveals answers and explanations.
  await q(0).getByLabel("5", { exact: true }).check();
  await q(1).getByLabel("4", { exact: true }).check();
  await learner.getByRole("button", { name: "Submit again" }).click();
  await expect(learner.getByText(/Passed: 2 of 2 correct/)).toBeVisible();
  await expect(learner.getByText("SECRET-EXPLANATION-ONE")).toBeVisible();

  await learner.getByRole("button", { name: "Mark lesson as complete" }).click();
  await expect(learner.getByText("Lesson complete", { exact: true })).toBeVisible();

  // Progress shows on the path page and the dashboard.
  await learner.goto("/learn/python");
  await expect(learner.getByText(/^1\/\d+ lessons$/).first()).toBeVisible();
  await expect(learner.getByRole("img", { name: "Completed", exact: true })).toHaveCount(1);
  await learner.goto("/dashboard");
  await expect(learner.getByText(/^1\/\d+ lessons$/).first()).toBeVisible();
  await learnerContext.close();
});

test("draft lessons are invisible to learners", async ({ page }) => {
  await newUser(page);
  // Seeded as a draft and never published by any test.
  await page.goto("/learn/lesson/making-decisions-with-if");
  await expect(page.getByText("Page not found")).toBeVisible();
  await expect(page.getByText("Making decisions with if")).toHaveCount(0);
  await page.goto("/learn/python");
  await expect(page.getByText("Making decisions with if")).toHaveCount(0);
});

test("courses: read a page, move with Next, copy an example, and pass its check", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await newUser(page, "reader");
  await page.goto("/courses");
  await page
    .getByRole("link", { name: /^NumPy/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/courses\/numpy-tutorial\/numpy-intro$/);
  await expect(page.getByRole("heading", { name: "NumPy introduction", level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: /Copy Python example/ }).first()).toBeVisible();
  await expectNoA11yViolations(page);

  // Next goes to the following page in the sidebar order.
  await page.getByRole("link", { name: "Next: Arrays versus Python lists" }).first().click();
  await expect(
    page.getByRole("heading", { name: "Arrays versus Python lists", level: 1 }),
  ).toBeVisible();

  // Answer the check and complete the page.
  const q = (n: number) => page.locator("fieldset").nth(n);
  await q(0).getByLabel("Every element becomes a float").check();
  await q(1).getByLabel("Lists are joined end to end; arrays are added element by element").check();
  await q(2)
    .getByLabel("Arrays have a fixed size, so np.append builds a new array every time")
    .check();
  await q(3)
    .getByLabel("A small, changing collection of mixed items such as names and settings")
    .check();
  await page.getByRole("button", { name: "Check my answers" }).click();
  await expect(page.getByText(/Passed: 4 of 4 correct/)).toBeVisible();
  await page.getByRole("button", { name: "Mark lesson as complete" }).click();
  await expect(page.getByText("Lesson complete", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(/^1\/25 pages completed in this course$/)).toBeVisible();
});

test("courses: pages from another course are not shown under the wrong course", async ({
  page,
}) => {
  await newUser(page);
  await page.goto("/courses/cpp-tutorial/numpy-intro");
  await expect(page.getByText("Page not found")).toBeVisible();
});

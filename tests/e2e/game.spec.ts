/**
 * XP engine end to end, against a real local Supabase with submissions graded
 * by the Docker sandbox (CI "integration" job). Runs only when E2E_AUTH=1.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const enabled = process.env.E2E_AUTH === "1";
test.skip(!enabled, "needs a local Supabase (E2E_AUTH=1)");

const password = "Playwright-test-1";
let n = 0;

test.beforeEach(async ({ page }) => {
  n += 1;
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `10.${(process.pid % 200) + 1}.210.${(n % 250) + 1}`,
  });
});

async function expectAccessible(page: Page) {
  // Next.js streams the <title> in; wait for it after a refresh before scanning.
  await expect(page).toHaveTitle(/\S/);
  const [scrollWidth, innerWidth] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ]);
  expect(scrollWidth, `${page.url()} is wider than the screen`).toBeLessThanOrEqual(innerWidth);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude(".monaco-editor")
    .analyze();
  expect(results.violations).toEqual([]);
}

async function newLearner(page: Page) {
  const username = `xp_${Date.now().toString(36)}_${n}`.slice(0, 30);
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill(`${username}@example.test`);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByLabel("Username").fill(username);
  const dob = new Date();
  dob.setUTCFullYear(dob.getUTCFullYear() - 25);
  await page.getByLabel("Date of birth").fill(dob.toISOString().slice(0, 10));
  await page.getByLabel("Time zone").selectOption("Asia/Tokyo");
  await page.getByRole("button", { name: "Finish setting up" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  return username;
}

test("signed-out visitors are sent to sign in from the leaderboard", async ({ page }) => {
  await page.goto("/leaderboard");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fleaderboard/);
});

test("solving a problem earns XP once, shows on the dashboard, and opting in shows you on the leaderboard", async ({
  page,
}) => {
  test.setTimeout(180_000);
  const username = await newLearner(page);

  // A new learner starts at level 1 with no XP.
  await expect(page.getByRole("heading", { name: "Level", exact: true })).toBeVisible();
  await expect(page.getByText("No XP yet")).toBeVisible();
  await expect(
    page.getByText("Pass a quiz or solve a new problem to start a streak."),
  ).toBeVisible();
  await expectAccessible(page);

  // Solve an easy problem: 30 XP and a streak day.
  const code = "def sum_evens(numbers):\n    return sum(x for x in numbers if x % 2 == 0)\n";
  await page.evaluate((c) => localStorage.setItem("problem-draft:sum-of-evens", c), code);
  await page.goto("/problems/sum-of-evens");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("+30 XP")).toBeVisible({ timeout: 90_000 });

  // Solving it again earns nothing more.
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Every test passed, including the hidden ones.")).toBeVisible({
    timeout: 90_000,
  });
  await expect(page.getByText("+30 XP")).toHaveCount(0);

  await page.goto("/dashboard");
  const level = page.getByRole("region", { name: "Level", exact: true });
  await expect(level.getByText("30", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Streak", exact: true }).getByText("Today counts."),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Recent XP" }).getByText("Problem solved"),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Skill levels" }).getByText("Level 1 · 30 XP"),
  ).toBeVisible();
  await expectAccessible(page);

  // Hidden from the leaderboard until the learner opts in.
  await page.goto("/leaderboard");
  await expect(page.getByText("You are hidden from the leaderboard")).toBeVisible();
  await expect(page.getByRole("cell", { name: `@${username}` })).toHaveCount(0);

  await page.goto("/settings/privacy");
  await page.getByLabel(/Show me on the leaderboard/).check();
  await page.getByRole("button", { name: "Save privacy settings" }).click();
  await expect(page.getByText(/saved/i).first()).toBeVisible();

  await page.goto("/leaderboard?period=week");
  const me = page.getByRole("row", { name: new RegExp(`@${username}`) });
  await expect(me).toBeVisible();
  await expect(me.getByText("You")).toBeVisible();
  await expect(me.getByRole("cell", { name: "30" })).toBeVisible();
  await expectAccessible(page);
});

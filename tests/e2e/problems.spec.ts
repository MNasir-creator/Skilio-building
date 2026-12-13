/**
 * Problem pages against a real local Supabase with the sample problems seeded,
 * graded by the Docker sandbox (the CI "integration" job sets GRADER_BACKEND=docker).
 * Runs only when E2E_AUTH=1.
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
    "x-forwarded-for": `10.${(process.pid % 200) + 1}.200.${(n % 250) + 1}`,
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
    // Monaco's internals are a third-party widget with its own screen-reader mode.
    .exclude(".monaco-editor")
    .analyze();
  expect(results.violations).toEqual([]);
}

async function newLearner(page: Page) {
  const username = `coder_${Date.now().toString(36)}_${n}`.slice(0, 30);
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
}

/** Puts code in the editor by saving it as this browser's draft before the page loads. */
async function openWithCode(page: Page, slug: string, code: string) {
  await page.evaluate(
    ([key, value]) => localStorage.setItem(key!, value!),
    [`problem-draft:${slug}`, code],
  );
  await page.goto(`/problems/${slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

test("visitors see the problem list and a problem, but must sign in to submit", async ({
  page,
}) => {
  await page.goto("/problems");
  await expect(page.getByRole("heading", { level: 1, name: "Practice problems" })).toBeVisible();
  for (const title of [
    "Sum of even numbers",
    "Word counts",
    "Moving average",
    "Revenue by city",
    "Monthly revenue growth",
  ]) {
    await expect(page.getByRole("link", { name: new RegExp(title) })).toBeVisible();
  }
  await expectAccessible(page);

  await page.getByRole("link", { name: /Sum of even numbers/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sum of even numbers" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Run" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in to submit" })).toBeVisible();
  await expect(page.getByText("Sample", { exact: true }).first()).toBeVisible();
  await expectAccessible(page);
});

test("hidden tests and reference solutions are not in the page", async ({ page }) => {
  const response = await page.goto("/problems/sum-of-evens");
  const html = (await response?.text()) ?? "";
  // A hidden input ([1000000000, 1]) and the reference solution's code.
  expect(html).not.toContain("1000000000");
  expect(html).not.toContain("n % 2 == 0");
  expect(html).not.toContain("problem_hidden_tests");
  // The written explanation unlocks only after an accepted submission.
  expect(html).not.toContain("generator expression");
  await page.getByRole("tab", { name: "Explanation (locked)" }).click();
  await expect(page.getByText("Solve it to unlock the explanation")).toBeVisible();
});

test("correct code is accepted, wrong code fails, and both appear in history", async ({ page }) => {
  test.setTimeout(180_000);
  await newLearner(page);

  await openWithCode(page, "sum-of-evens", "def sum_evens(numbers):\n    return sum(numbers)\n");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Wrong answer").first()).toBeVisible({ timeout: 90_000 });
  await expect(page.getByText(/Hidden test 1/)).toBeVisible();
  // Hidden-test inputs are never shown.
  await expect(page.getByText("1000000000")).toHaveCount(0);
  // A wrong answer does not unlock the explanation.
  await page.reload();
  await expect(page.getByRole("tab", { name: "Explanation (locked)" })).toBeVisible();

  await openWithCode(
    page,
    "sum-of-evens",
    "def sum_evens(numbers):\n    return sum(x for x in numbers if x % 2 == 0)\n",
  );
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Every test passed, including the hidden ones.")).toBeVisible({
    timeout: 90_000,
  });
  await expectAccessible(page);

  await page.getByRole("tab", { name: /Submissions \(2\)/ }).click();
  // One row per submission (the row summary, not the per-test badges inside it).
  const rows = page.getByRole("tabpanel").locator("summary");
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0).getByText("Accepted")).toBeVisible();
  await expect(rows.nth(1).getByText("Wrong answer")).toBeVisible();

  // Solving it unlocks the full walkthrough.
  await page.getByRole("tab", { name: "Explanation", exact: true }).click();
  await expect(page.getByText(/You solved this one/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Full solution" })).toBeVisible();
  await expect(page.getByText(/generator expression/).first()).toBeVisible();
  await expectAccessible(page);

  await page.goto("/problems");
  await expect(
    page.getByRole("link", { name: /Sum of even numbers/ }).getByText("Solved"),
  ).toBeVisible();
});

test("an infinite loop is stopped on the server and reported as a time limit", async ({ page }) => {
  test.setTimeout(180_000);
  await newLearner(page);
  await openWithCode(
    page,
    "word-counts",
    "def word_counts(text):\n    while True:\n        pass\n",
  );
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Time limit").first()).toBeVisible({ timeout: 120_000 });
});

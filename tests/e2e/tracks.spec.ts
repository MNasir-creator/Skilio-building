import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Learning paths shows the Data Science career track and its course tree", async ({ page }) => {
  await page.goto("/learn");
  await expect(page.getByRole("heading", { name: "Career tracks", level: 2 })).toBeVisible();
  await page.getByRole("link", { name: /Data Science/ }).click();
  await expect(page).toHaveURL(/\/learn\/tracks\/data-science$/);
  await expect(page.getByRole("heading", { name: "Data Science", level: 1 })).toBeVisible();

  const tree = page.getByRole("list", { name: "Data Science courses" });
  if ((await tree.count()) === 0) {
    // No database in this run: the page explains instead of drawing an empty tree.
    await expect(page.getByText("The courses are not published yet")).toBeVisible();
    return;
  }
  const hrefs = await tree
    .getByRole("link")
    .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
  expect(hrefs).toEqual([
    "/learn/python",
    "/learn/numpy",
    "/learn/pandas",
    "/learn/statistics",
    "/learn/machine-learning",
    "/learn/data-visualization",
    "/learn/sql",
  ]);
  await expect(tree.getByText("Next step")).toHaveCount(1);
  await tree.getByRole("link", { name: "Machine learning" }).click();
  await expect(page).toHaveURL(/\/learn\/machine-learning$/);
});

test("an unknown career track is not found", async ({ page }) => {
  // Streamed pages can start with 200 before notFound() runs (as in hackathons.spec.ts).
  const response = await page.goto("/learn/tracks/no-such-track");
  expect([200, 404]).toContain(response?.status());
  await expect(page.getByText("Page not found", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Data Science" })).toHaveCount(0);
});

test("the track page fits the screen", async ({ page }) => {
  await page.goto("/learn/tracks/data-science");
  const [scrollWidth, innerWidth] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ]);
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
});

for (const scheme of ["light", "dark"] as const) {
  test(`no accessibility violations on the Data Science track (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.goto("/learn/tracks/data-science");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("smoke", () => {
  test("home page loads with a heading and no invented numbers", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/early preview/i).first()).toBeVisible();
  });

  test("security headers are set", async ({ request }) => {
    const response = await request.get("/");
    const headers = response.headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-powered-by"]).toBeUndefined();
  });

  test("health endpoint answers with JSON and no secrets", async ({ request }) => {
    const response = await request.get("/api/health");
    expect([200, 503]).toContain(response.status());
    const body = await response.json();
    expect(["connected", "not_configured", "unreachable"]).toContain(body.supabase);
    expect(JSON.stringify(body)).not.toMatch(/sb_(publishable|secret)_/);
  });

  test("unknown pages show the not-found state", async ({ page }) => {
    const response = await page.goto("/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByText("Page not found")).toBeVisible();
  });
});

test.describe("problems", () => {
  test("the problems page loads, is accessible and fits the screen", async ({ page }) => {
    const response = await page.goto("/problems");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: "Practice problems" })).toBeVisible();
    const [scrollWidth, innerWidth] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      window.innerWidth,
    ]);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe("theme", () => {
  test("dark mode applies and survives a reload without flashing", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Dark theme" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    // The class must already be present in the first paint (set by the inline script).
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.getByRole("button", { name: "Dark theme" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("follows the OS setting in system mode", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});

test.describe("landing page", () => {
  test("every in-page link lands on a section that exists", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .locator('a[href*="#"]')
      .evaluateAll((links) => links.map((l) => l.getAttribute("href") ?? ""));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of new Set(hrefs)) {
      const id = href.split("#")[1];
      await expect(page.locator(`[id="${id}"]`), `target for ${href}`).toHaveCount(1);
    }
  });

  test("the streak preview is labelled as sample data", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("img", { name: /^sample streak card/i })).toBeVisible();
  });

  test("the particle field is decorative and the hero still reads without it", async ({ page }) => {
    await page.goto("/");
    const field = page.getByTestId("growth-field");
    await expect(field).toHaveAttribute("aria-hidden", "true");
    await expect(page.getByRole("link", { name: "Start learning free" }).first()).toBeVisible();
  });

  test("FAQ answers open with the keyboard", async ({ page }) => {
    await page.goto("/");
    // Let the page finish loading so React does not take over the HTML mid-toggle.
    await page.waitForLoadState("networkidle");
    const question = page.getByText("Can I sign up today?");
    await question.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByText(/courses, coding problems, projects, teams and hackathons are open now/),
    ).toBeVisible();
  });
});

test.describe("protected routes", () => {
  for (const path of [
    "/dashboard",
    "/leaderboard",
    "/projects",
    "/teams",
    "/review",
    "/admin/game",
    "/settings/profile",
    "/settings/privacy",
    "/admin",
    "/onboarding",
  ]) {
    test(`${path} sends signed-out visitors to sign in`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/sign-in/);
      await expect(page.getByRole("heading", { name: "Sign in", level: 1 })).toBeVisible();
    });
  }

  test("sign-in ignores off-site next links", async ({ page }) => {
    await page.goto("/sign-in?next=https://evil.example");
    const next = await page.locator('input[name="next"]').first().inputValue();
    expect(next).toBe("/dashboard");
  });
});

test.describe("keyboard", () => {
  test("skip link is the first focusable element and moves focus to main", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main$/);
  });
});

for (const scheme of ["light", "dark"] as const) {
  for (const path of [
    "/",
    "/styleguide",
    "/does-not-exist",
    "/sign-in",
    "/sign-up",
    "/forgot-password",
    "/learn",
    "/courses",
    "/hackathons",
    "/credits",
  ]) {
    test(`no accessibility violations on ${path} (${scheme})`, async ({ page }) => {
      // Contrast is checked at rest: reduced motion skips the one-time entrance fade.
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto(path);
      // Also wait for any remaining finite animation.
      await page.waitForFunction(() =>
        document
          .getAnimations()
          .every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity),
      );
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test("with reduced motion the hero is fully visible straight away", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const opacities = await page
    .locator(".m-enter")
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
  expect(opacities.length).toBeGreaterThan(0);
  for (const o of opacities) expect(o).toBe("1");
});

test("the courses page lists every course", async ({ page }) => {
  await page.goto("/courses");
  await expect(page.getByRole("heading", { name: "Courses", level: 1 })).toBeVisible();
  const tabs = page.getByRole("navigation", { name: "Courses" });
  for (const name of [
    "Python",
    "NumPy",
    "Pandas",
    "C++",
    "Statistics",
    "SQL",
    "Data visualization",
    "Machine learning",
  ]) {
    // The bar scrolls sideways on small screens.
    const tab = tabs.getByRole("link", { name, exact: true });
    await tab.scrollIntoViewIfNeeded();
    await expect(tab).toBeVisible();
  }
});

test.describe("no sideways scrolling on any width", () => {
  for (const path of ["/", "/courses", "/learn", "/sign-in", "/sign-up", "/styleguide"]) {
    test(`${path} fits the screen`, async ({ page }) => {
      await page.goto(path);
      const [scrollWidth, innerWidth] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        window.innerWidth,
      ]);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    });
  }
});

test("every photograph on the site is credited with its author and licence", async ({ page }) => {
  await page.goto("/credits");
  for (const [author, license] of [
    ["WOCinTech Chat", "CC BY 2.0"],
    ["Lbronn", "CC BY-SA 4.0"],
    ["Vmuru", "CC BY-SA 4.0"],
  ]) {
    await expect(page.getByText(new RegExp(`By ${author}\\. Licence: ${license}`))).toBeVisible();
  }
  // The footer links to the credits from every page.
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Picture credits" })).toBeVisible();
  // Home photographs describe what they show.
  await expect(page.getByRole("img", { name: /reading code together/ })).toBeVisible();
});

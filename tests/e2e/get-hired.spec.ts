/**
 * Get hired: learners choose to be found by hirers at sign-up or with one
 * click on the Get hired page; hirers then find them. Under-18s never can.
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

async function newPage(browser: Browser, projectName: string) {
  n += 1;
  const context = await browser.newContext({
    extraHTTPHeaders: { "x-forwarded-for": `10.${(process.pid % 200) + 1}.241.${(n % 250) + 1}` },
    ...(projectName === "mobile"
      ? { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }
      : {}),
  });
  return { context, page: await context.newPage() };
}

function nameFor(prefix: string, projectName: string) {
  return `${prefix}_${projectName[0]}${Date.now().toString(36)}_${n}`.slice(0, 30);
}

async function signUp(
  browser: Browser,
  projectName: string,
  opts: { prefix: string; dob?: string; findable?: boolean; hire?: boolean },
) {
  const { context, page } = await newPage(browser, projectName);
  const username = nameFor(opts.prefix, projectName);
  await page.goto(opts.hire ? "/sign-up?as=hire" : "/sign-up");
  await page.getByLabel("Email").fill(`${username}@example.test`);
  await page.getByLabel("Password").fill(password);
  await page
    .getByRole("button", { name: opts.hire ? "Create hiring account" : "Create account" })
    .click();
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Date of birth").fill(opts.dob ?? "1990-04-04");
  await page.getByLabel("Time zone").selectOption("Europe/London");
  const findable = page.getByRole("checkbox", { name: /Let people who hire find me/ });
  if (opts.hire) {
    await expect(findable).toBeHidden();
  } else {
    await expect(findable).toBeVisible();
    if (opts.findable) await findable.check();
  }
  await page.getByRole("button", { name: "Finish setting up" }).click();
  await expect(page).toHaveURL(opts.hire ? /\/hire\?welcome=1/ : /\/dashboard/);
  return { context, page, username };
}

async function isPublic(username: string) {
  const admin = adminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id")
    .eq("username", username)
    .single();
  const { data } = await admin
    .from("portfolios")
    .select("is_public")
    .eq("user_id", profile!.id)
    .maybeSingle();
  return data?.is_public ?? false;
}

test("learners choose to be found at sign-up or on Get hired, and hirers find them", async ({
  browser,
}, info) => {
  // Says yes at sign-up: listed straight away, no reminder on the dashboard.
  const yes = await signUp(browser, info.project.name, { prefix: "yes", findable: true });
  await expect(yes.page.getByRole("heading", { name: "Want to be hired?" })).toBeHidden();
  expect(await isPublic(yes.username)).toBe(true);

  // Says nothing: hidden, reminded on the dashboard, switches on with one click.
  const later = await signUp(browser, info.project.name, { prefix: "later" });
  expect(await isPublic(later.username)).toBe(false);
  await expect(later.page.getByRole("heading", { name: "Want to be hired?" })).toBeVisible();
  await later.page.getByRole("link", { name: "Get hired", exact: true }).last().click();
  await expect(later.page).toHaveURL(/\/get-hired$/);
  await expect(later.page.getByRole("heading", { level: 1, name: "Get hired" })).toBeVisible();
  await expect(later.page.getByText("Hidden", { exact: true })).toBeVisible();
  await expectAccessible(later.page);
  await later.page.getByRole("button", { name: "Let hirers find me" }).click();
  await expect(later.page.getByText("Visible to hirers")).toBeVisible();
  expect(await isPublic(later.username)).toBe(true);
  await expectAccessible(later.page);

  // A hirer finds both by name on Discover.
  const corp = await signUp(browser, info.project.name, { prefix: "hirer", hire: true });
  for (const who of [yes.username, later.username]) {
    await corp.page.goto(`/hire?q=${who}`);
    await expect(corp.page.getByRole("link", { name: new RegExp(who) })).toBeVisible();
  }

  // Hiding again takes them out of the search.
  await later.page.getByRole("button", { name: "Hide me from hirers" }).click();
  await expect(later.page.getByText("Hidden", { exact: true })).toBeVisible();
  expect(await isPublic(later.username)).toBe(false);
  await corp.page.goto(`/hire?q=${later.username}`);
  await expect(corp.page.getByText("Nobody matches these filters")).toBeVisible();

  // Hiring accounts are pointed to the Hire portal instead.
  await corp.page.goto("/get-hired");
  await expect(corp.page.getByRole("link", { name: "Open Hire portal" })).toBeVisible();

  await Promise.all([yes.context.close(), later.context.close(), corp.context.close()]);
});

test("under-18 learners are never shown to hirers, even if they tick the box", async ({
  browser,
}, info) => {
  const teen = await signUp(browser, info.project.name, {
    prefix: "teen",
    dob: "2011-06-06",
    findable: true,
  });
  expect(await isPublic(teen.username)).toBe(false);
  await teen.page.goto("/get-hired");
  await expect(teen.page.getByText(/Hiring is for adults only/)).toBeVisible();
  await expect(teen.page.getByRole("button", { name: "Let hirers find me" })).toHaveCount(0);
  await expectAccessible(teen.page);
  await teen.context.close();
});

/**
 * The Hire portal: a hirer picks "I want to hire" at sign-up, lands in the
 * portal (its own look and menu), saves hiring needs, finds a learner who
 * switched their portfolio on, invites them, and after the learner accepts
 * they message in the portal. Learners cannot use the portal.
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

async function finishOnboarding(page: Page, username: string) {
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Date of birth").fill("1990-04-04");
  await page.getByLabel("Time zone").selectOption("Europe/London");
  await page.getByRole("button", { name: "Finish setting up" }).click();
}

async function learner(browser: Browser, projectName: string) {
  const { context, page } = await newPage(browser, projectName);
  const username = nameFor("lea", projectName);
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill(`${username}@example.test`);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await finishOnboarding(page, username);
  await expect(page).toHaveURL(/\/dashboard/);
  return { context, page, username };
}

test("a hirer signs up into the Hire portal, finds talent, invites and chats", async ({
  browser,
}, info) => {
  const run = Date.now().toString(36);
  const lea = await learner(browser, info.project.name);

  // The learner switches their portfolio on.
  await lea.page.goto("/settings/portfolio");
  await lea.page.getByLabel("Show my portfolio to clients").check();
  await lea.page.getByLabel("Headline").fill(`Portal analyst ${run}`);
  await lea.page.getByLabel("Current status").selectOption("unemployed_looking");
  await lea.page.getByRole("button", { name: "Save portfolio" }).click();
  await expect(lea.page.getByText("Saved. Your portfolio is switched on.")).toBeVisible();

  // Learners cannot use the portal.
  await lea.page.goto("/hire");
  await expect(lea.page.getByText("The Hire portal is for hiring accounts")).toBeVisible();

  // The hirer chooses "I want to hire" on the sign-in page.
  const corp = await newPage(browser, info.project.name);
  const corpName = nameFor("corp", info.project.name);
  await corp.page.goto("/sign-in");
  await corp.page.getByRole("link", { name: "I want to hire" }).click();
  await expect(corp.page).toHaveURL(/\/sign-in\?as=hire/);
  await expect(corp.page.getByRole("heading", { name: "Sign in to hire" })).toBeVisible();
  await expect(corp.page.locator('[data-portal="hire"]').first()).toBeAttached();
  await expectAccessible(corp.page);
  await corp.page.getByRole("link", { name: "Create a hiring account" }).click();
  await expect(corp.page).toHaveURL(/\/sign-up\?as=hire/);
  await expect(corp.page.getByRole("heading", { name: "Start hiring" })).toBeVisible();
  await corp.page.getByLabel("Email").fill(`${corpName}@example.test`);
  await corp.page.getByLabel("Password").fill(password);
  await corp.page.getByRole("button", { name: "Create hiring account" }).click();
  await expect(corp.page).toHaveURL(/\/onboarding\?as=hire$/);
  await expect(corp.page.getByLabel(/To hire people/)).toBeChecked();
  await finishOnboarding(corp.page, corpName);

  // The portal opens with its welcome steps.
  await expect(corp.page).toHaveURL(/\/hire\?welcome=1/);
  await expect(
    corp.page.getByRole("heading", { name: "Welcome to your Hire portal" }),
  ).toBeVisible();
  await expect(corp.page.getByRole("heading", { level: 1, name: "Discover talent" })).toBeVisible();
  await expectAccessible(corp.page);

  // Hiring needs: saved and shown as matches on Discover.
  await corp.page.goto("/hire/needs");
  await corp.page.getByLabel("Job status").selectOption("unemployed_looking");
  await corp.page.getByLabel("About the role (optional, only you see this)").fill("Sales data");
  await corp.page.getByRole("button", { name: "Save hiring needs" }).click();
  await expect(corp.page.getByText(/Saved\. Discover now shows people/)).toBeVisible();
  await expectAccessible(corp.page);
  await corp.page.goto("/hire");
  await expect(
    corp.page.getByRole("heading", { name: "Matches for your hiring needs" }),
  ).toBeVisible();

  // Filters: a search by headline finds the learner; a mismatching filter does not.
  await corp.page.goto("/hire?all=1");
  await corp.page.getByLabel("Name or headline").fill(run);
  await corp.page.getByRole("button", { name: "Show people" }).click();
  await expect(corp.page.getByRole("heading", { name: "Results" })).toBeVisible();
  const card = corp.page.getByRole("link", { name: new RegExp(lea.username) });
  await expect(card).toBeVisible();
  await expectAccessible(corp.page);
  await corp.page.goto(`/hire?q=${run}&status=employed_not_looking`);
  await expect(corp.page.getByText("Nobody matches these filters")).toBeVisible();

  // Profile in the portal, then an invitation.
  await corp.page.goto(`/hire?q=${run}`);
  await corp.page.getByRole("link", { name: new RegExp(lea.username) }).click();
  await expect(corp.page).toHaveURL(new RegExp(`/hire/talent/${lea.username}$`));
  await expect(corp.page.getByRole("article").getByText(`Portal analyst ${run}`)).toBeVisible();
  await expectAccessible(corp.page);
  await corp.page.getByLabel("What is the work?").fill("Two-week sales analysis");
  await corp.page.getByLabel(/^Message to/).fill("We need help with our sales data.");
  await corp.page.getByRole("button", { name: "Send hire request" }).click();
  await expect(corp.page.getByText(/You invited them for “Two-week sales analysis”/)).toBeVisible();
  await corp.page.goto("/hire/requests");
  await expect(corp.page.getByRole("heading", { name: /Waiting for an answer/ })).toBeVisible();
  await expect(corp.page.getByText("Two-week sales analysis")).toBeVisible();
  await expectAccessible(corp.page);

  // The learner accepts on the main site.
  await lea.page.goto("/requests");
  await lea.page.getByRole("button", { name: "Accept and share contact details" }).click();
  await expect(
    lea.page.getByText("You accepted: they can now see your contact details."),
  ).toBeVisible();

  // Messages open in the portal.
  await corp.page.goto("/hire/requests");
  await expect(corp.page.getByRole("heading", { name: /Talking now/ })).toBeVisible();
  await expect(corp.page.getByRole("button", { name: "Video call" })).toBeEnabled();
  await corp.page.getByRole("link", { name: "Message", exact: true }).click();
  await expect(corp.page).toHaveURL(/\/hire\/requests\/[0-9a-f-]{36}$/);
  await expect(corp.page.locator('[data-portal="hire"]').first()).toBeAttached();
  await expectAccessible(corp.page);
  const chatPath = new URL(corp.page.url()).pathname.replace("/hire", "");
  await lea.page.goto(chatPath);
  await corp.page.getByRole("textbox", { name: "Message" }).fill(`Hello from the portal ${run}`);
  await corp.page.getByRole("button", { name: "Send" }).click();
  await expect(lea.page.getByText(`Hello from the portal ${run}`)).toBeVisible();
  await lea.page.getByRole("textbox", { name: "Message" }).fill("Happy to help.");
  await lea.page.keyboard.press("Enter");
  await expect(corp.page.getByText("Happy to help.")).toBeVisible();

  // Signing in again as a hirer goes straight to the portal.
  await corp.context.clearCookies();
  await corp.page.goto("/sign-in");
  await corp.page.getByLabel("Email").fill(`${corpName}@example.test`);
  await corp.page.getByLabel("Password").fill(password);
  await corp.page.getByRole("button", { name: "Sign in" }).click();
  await expect(corp.page).toHaveURL(/\/hire$/);

  const { data } = await adminClient()
    .from("profiles")
    .select("account_type")
    .eq("username", corpName)
    .single();
  expect(data?.account_type).toBe("client");

  await corp.context.close();
  await lea.context.close();
});

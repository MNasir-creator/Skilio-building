/**
 * Phase 4 "done when", in the browser: a private profile never appears in
 * search or by its link, and contact details stay hidden until the learner
 * accepts that client's request. Also: building a portfolio with a file, the
 * whole hire flow to a 5-star review, report and moderation.
 * Runs against a real local Supabase with Storage (E2E_AUTH=1).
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

async function person(browser: Browser, prefix: string, projectName: string, client = false) {
  n += 1;
  const context = await browser.newContext({
    extraHTTPHeaders: { "x-forwarded-for": `10.${(process.pid % 200) + 1}.240.${(n % 250) + 1}` },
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
  if (client) await page.getByLabel(/To hire people/).check();
  await page.getByRole("button", { name: "Finish setting up" }).click();
  await expect(page).toHaveURL(client ? /\/hire\?welcome=1/ : /\/dashboard/);
  const { data } = await adminClient()
    .from("profiles")
    .select("id")
    .eq("username", username)
    .single();
  return { page, context, username, id: data!.id as string };
}

async function expectNotFound(page: Page, path: string, secret: string) {
  const res = await page.goto(path);
  expect([200, 404]).toContain(res?.status());
  await expect(page.getByText("Page not found", { exact: true })).toBeVisible();
  await expect(page.getByText(secret)).toHaveCount(0);
}

test("private profiles stay hidden; contact details appear only after acceptance", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const run = Date.now().toString(36);
  const ada = await person(browser, "ada", info.project.name);
  const pat = await person(browser, "pat", info.project.name);
  const corp = await person(browser, "corp", info.project.name, true);
  const boss = await person(browser, "boss", info.project.name);
  await adminClient().from("user_roles").insert({ user_id: boss.id, role: "admin" });
  const contact = `ada.${run}@example.test`;

  // Ada builds a portfolio, adds a project with a PDF, and switches it on.
  await ada.page.goto("/settings/portfolio");
  await ada.page.getByLabel("Show my portfolio to clients").check();
  await ada.page.getByLabel("Headline").fill(`Data analyst ${run}`);
  await ada.page.getByLabel("Current status").selectOption("unemployed_looking");
  await ada.page.getByRole("button", { name: "Save portfolio" }).click();
  await expect(ada.page.getByText("Saved. Your portfolio is switched on.")).toBeVisible();
  await ada.page.getByLabel("Contact email").fill(contact);
  await ada.page.getByRole("button", { name: "Save contact details" }).click();
  await expect(ada.page.getByText(/Only clients whose request you accept/)).toBeVisible();
  await ada.page.getByLabel("Project title").fill("Sales dashboard");
  await ada.page.getByRole("button", { name: "Add project" }).click();
  await expect(ada.page.getByText("Project added.")).toBeVisible();
  await ada.page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: "dashboard.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n% sample report\n"),
    });
  await expect(ada.page.getByText("File uploaded.")).toBeVisible({ timeout: 20_000 });
  await expect(ada.page.getByRole("link", { name: "dashboard.pdf" })).toBeVisible();
  // A renamed HTML file is refused by its bytes.
  await ada.page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: "evil.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("<html><script>alert(1)</script></html>"),
    });
  await expect(ada.page.getByText("Upload a PDF, PNG, JPG or WebP file.")).toBeVisible({
    timeout: 20_000,
  });
  await expectAccessible(ada.page);

  // Pat keeps theirs private.
  await pat.page.goto("/settings/portfolio");
  await pat.page.getByLabel("Headline").fill(`Hidden talent ${run}`);
  await pat.page.getByRole("button", { name: "Save portfolio" }).click();
  await expect(pat.page.getByText("Saved. Your portfolio is private.")).toBeVisible();

  // Done when, part 1: search and direct links.
  await corp.page.goto(`/talent?q=${run}`);
  await expect(corp.page.getByRole("link", { name: new RegExp(ada.username) })).toBeVisible();
  await expect(corp.page.getByText(`Hidden talent ${run}`)).toHaveCount(0);
  await expectAccessible(corp.page);
  await expectNotFound(corp.page, `/u/${pat.username}`, `Hidden talent ${run}`);
  await expectNotFound(ada.page, `/u/${pat.username}`, `Hidden talent ${run}`);
  const visitor = await browser.newContext();
  const anon = await visitor.newPage();
  await expectNotFound(anon, `/u/${pat.username}`, `Hidden talent ${run}`);
  await anon.goto(`/u/${ada.username}`);
  await expect(anon.getByRole("heading", { level: 1, name: ada.username })).toBeVisible();
  await expect(anon.getByText(contact)).toHaveCount(0);
  await expectAccessible(anon);
  // The file opens for visitors through the access check.
  const fileHref = await anon.getByRole("link", { name: "dashboard.pdf" }).getAttribute("href");
  const fileRes = await anon.request.get(fileHref!, { maxRedirects: 0 });
  expect(fileRes.status()).toBe(302);
  await visitor.close();

  // The client sends a request; contact details are hidden until Ada accepts.
  await corp.page.goto(`/u/${ada.username}`);
  await expect(corp.page.getByText("Looking for work")).toBeVisible();
  await corp.page.getByLabel("What is the work?").fill("Three-week sales analysis");
  await corp.page.getByLabel(/^Message to/).fill("We need help with our quarterly sales data.");
  await corp.page.getByRole("button", { name: "Send hire request" }).click();
  await expect(corp.page.getByText("Request sent.")).toBeVisible();
  await corp.page.goto("/requests");
  await expect(corp.page.getByText("Waiting for an answer")).toBeVisible();
  await expect(corp.page.getByText(contact)).toHaveCount(0);

  await ada.page.goto("/notifications");
  await expect(ada.page.getByText(/New hire request from/)).toBeVisible();
  await ada.page.goto("/requests");
  await ada.page.getByRole("button", { name: "Accept and share contact details" }).click();
  await expect(
    ada.page.getByText("You accepted: they can now see your contact details."),
  ).toBeVisible();

  // Done when, part 2: after acceptance, that client sees them.
  await corp.page.goto("/requests");
  await expect(corp.page.getByRole("link", { name: contact })).toBeVisible();
  await expectAccessible(corp.page);

  // Finish and review.
  acceptNextDialog(corp.page);
  await corp.page.getByRole("button", { name: "Mark job finished" }).click();
  await expect(corp.page.getByText("Your rating")).toBeVisible();
  await corp.page.locator("label", { hasText: "5 out of 5 stars" }).click();
  await corp.page.getByLabel(/Comment/).fill("Clear, careful work.");
  await corp.page.getByRole("button", { name: "Post review" }).click();
  await expect(corp.page.getByText("Clear, careful work.")).toBeVisible();
  await corp.page.goto(`/u/${ada.username}`);
  await expect(corp.page.getByText("5.0 out of 5 (1 review)")).toBeVisible();
  await expect(corp.page.getByText("Clear, careful work.")).toBeVisible();

  // Report and moderation: hiding the portfolio removes it from links and search.
  await pat.page.goto(`/u/${ada.username}`);
  await pat.page.getByText("Report profile").click();
  const reportForm = pat.page.locator("details[open]");
  await reportForm.getByLabel("Reason").selectOption("fake");
  await reportForm.getByRole("button", { name: "Send report" }).click();
  await expect(pat.page.getByText("Thank you. A moderator will look at it.")).toBeVisible();
  await boss.page.goto("/admin/moderation");
  await expect(boss.page.getByText(`about @${ada.username}`)).toBeVisible();
  await expectAccessible(boss.page);
  await boss.page
    .getByRole("listitem")
    .filter({ hasText: `about @${ada.username}` })
    .getByRole("button", { name: "Hide portfolio" })
    .click();
  await expect(
    boss.page
      .getByRole("region", { name: "Hidden profiles and suspensions" })
      .getByText(`@${ada.username}`),
  ).toBeVisible();
  await expectNotFound(corp.page, `/u/${ada.username}`, `Data analyst ${run}`);
  await corp.page.goto(`/talent?q=${run}`);
  await expect(corp.page.getByText("Nobody matches these filters")).toBeVisible();

  for (const who of [ada, pat, corp, boss]) await who.context.close();
});

function acceptNextDialog(page: Page) {
  page.once("dialog", (d) => void d.accept());
}

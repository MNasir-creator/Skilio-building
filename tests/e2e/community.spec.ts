/**
 * Community in the browser: an adult adds a picture and switches on their
 * profile; another adult finds them with the skill filters, opens the full
 * profile, connects and messages live. A switched-off profile and a minor
 * never appear, and a minor cannot open the community.
 * Runs against a real local Supabase with Storage and Realtime (E2E_AUTH=1).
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

async function person(browser: Browser, prefix: string, projectName: string, age = 30) {
  n += 1;
  const context = await browser.newContext({
    extraHTTPHeaders: { "x-forwarded-for": `10.${(process.pid % 200) + 1}.250.${(n % 250) + 1}` },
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
  dob.setUTCFullYear(dob.getUTCFullYear() - age);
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

// A tiny valid PNG (1x1).
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

test("adults find each other, open full profiles, connect and message", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const run = Date.now().toString(36);
  const ana = await person(browser, "ana", info.project.name);
  const lee = await person(browser, "lee", info.project.name);
  const pat = await person(browser, "pat", info.project.name);
  const kid = await person(browser, "kid", info.project.name, 16);
  // Ana has earned some Pandas skill (written by trusted code in the app).
  const admin = adminClient();
  const { data: pandas } = await admin.from("skills").select("id").eq("slug", "pandas").single();
  await admin
    .from("user_skill_stats")
    .insert({ user_id: ana.id, skill_id: pandas!.id, xp: 500, level: 4 });

  // Ana adds a picture and switches her community profile on.
  await ana.page.goto("/settings/profile");
  await ana.page
    .getByLabel("Profile picture")
    .setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
  await ana.page.getByRole("button", { name: "Upload picture" }).click();
  await expect(ana.page.getByText("Picture updated.")).toBeVisible();
  await ana.page.getByLabel("Show me in Community").check();
  await ana.page.getByLabel("Headline").fill(`Pandas analyst ${run}`);
  await ana.page.getByLabel("I am open to collaborate on projects").check();
  await ana.page.getByRole("button", { name: "Save community settings" }).click();
  await expect(
    ana.page.getByText("Saved. Signed-in members can now find you in Community."),
  ).toBeVisible();
  await expectAccessible(ana.page);
  // A renamed text file is refused as a picture.
  await ana.page
    .getByLabel("Profile picture")
    .setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("<svg>") });
  await ana.page.getByRole("button", { name: "Upload picture" }).click();
  await expect(ana.page.getByText("Use a PNG, JPG or WebP picture.")).toBeVisible();
  // The picture shows on her dashboard.
  await ana.page.goto("/dashboard");
  const dashImg = ana.page.getByRole("link", { name: "Change your picture" }).locator("img");
  await expect(dashImg).toBeVisible();
  await expect
    .poll(() => dashImg.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), {
      message: "the picture loads",
    })
    .toBe(true);

  // Pat keeps theirs off.
  await pat.page.goto("/settings/profile");
  await pat.page.getByLabel("Headline").fill(`Quiet ${run}`);
  await pat.page.getByRole("button", { name: "Save community settings" }).click();
  await expect(pat.page.getByText("Saved. You are not listed in Community.")).toBeVisible();

  // Lee finds Ana with filters; Pat never appears.
  await lee.page.goto(`/community?q=${run}&skill=pandas&skillLevel=3&open=1`);
  const card = lee.page.getByRole("link", { name: new RegExp(ana.username) });
  await expect(card).toBeVisible();
  await expect(card.locator("img")).toBeVisible();
  await expect(lee.page.getByText(`Quiet ${run}`)).toHaveCount(0);
  await expectAccessible(lee.page);
  await lee.page.goto(`/community?q=${run}&skill=pandas&skillLevel=5`);
  await expect(lee.page.getByText("Nobody matches these filters")).toBeVisible();
  const hidden = await lee.page.goto(`/people/${pat.username}`);
  expect([200, 404]).toContain(hidden?.status());
  await expect(lee.page.getByText("Page not found", { exact: true })).toBeVisible();

  // The full profile.
  await lee.page.goto(`/people/${ana.username}`);
  await expect(lee.page.getByRole("heading", { level: 1, name: ana.username })).toBeVisible();
  await expect(lee.page.getByRole("region", { name: "Stats" })).toBeVisible();
  await expect(lee.page.getByRole("region", { name: "Skills" }).getByText("Pandas")).toBeVisible();
  await expect(lee.page.getByText("Open to collaborate").first()).toBeVisible();
  await expectAccessible(lee.page);
  await lee.page.getByLabel(/^Note to/).fill("Want to build a dashboard together?");
  await lee.page.getByRole("button", { name: "Send connection request" }).click();
  await expect(lee.page.getByText("Your request is waiting for an answer.")).toBeVisible();

  // Ana accepts and lands in the conversation.
  await ana.page.goto("/messages");
  await expect(ana.page.getByText("Want to build a dashboard together?")).toBeVisible();
  await expectAccessible(ana.page);
  await ana.page.getByRole("button", { name: /^Accept / }).click();
  await expect(ana.page).toHaveURL(/\/messages\/[0-9a-f-]{36}$/);
  const convo = ana.page.url().split("/messages/")[1]!;

  // Lee messages; Ana sees it without reloading.
  await lee.page.goto(`/messages/${convo}`);
  await lee.page.getByRole("textbox", { name: "Message" }).fill(`Hi Ana ${run}`);
  await lee.page.getByRole("button", { name: "Send" }).click();
  await expect(lee.page.getByText(`Hi Ana ${run}`)).toBeVisible();
  await expect(ana.page.getByText(`Hi Ana ${run}`)).toBeVisible({ timeout: 15_000 });
  await expectAccessible(ana.page);

  // Someone else cannot open the conversation.
  const other = await pat.page.goto(`/messages/${convo}`);
  expect([200, 404]).toContain(other?.status());
  await expect(pat.page.getByText("Page not found", { exact: true })).toBeVisible();
  await expect(pat.page.getByText(`Hi Ana ${run}`)).toHaveCount(0);

  // A 16-year-old cannot open the community or adult profiles.
  await kid.page.goto("/community");
  await expect(kid.page.getByText("For members aged 18 and over")).toBeVisible();
  await kid.page.goto(`/people/${ana.username}`);
  await expect(kid.page.getByText("Page not found", { exact: true })).toBeVisible();

  for (const who of [ana, lee, pat, kid]) await who.context.close();
});

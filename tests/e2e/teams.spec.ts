/**
 * Phase 2 "done when": two test users complete a team project and the correct
 * personal and team awards appear exactly once. Also: live chat between them,
 * and a mentor can never review their own team's work.
 * Runs against a real local Supabase with the seeded sample projects (E2E_AUTH=1).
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

/** A signed-up, onboarded learner in their own browser context. */
async function learner(browser: Browser, prefix: string, projectName: string) {
  n += 1;
  const context = await browser.newContext({
    extraHTTPHeaders: { "x-forwarded-for": `10.${(process.pid % 200) + 1}.220.${(n % 250) + 1}` },
    ...(projectName === "mobile"
      ? { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true }
      : {}),
  });
  const page = await context.newPage();
  const username = `${prefix}_${Date.now().toString(36)}_${n}`.slice(0, 30);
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
  const { data } = await adminClient()
    .from("profiles")
    .select("id")
    .eq("username", username)
    .single();
  return { page, context, username, id: data!.id as string };
}

test("two learners complete a team project; personal and team awards appear once", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const admin = adminClient();
  const ana = await learner(browser, "ana", info.project.name);
  const ben = await learner(browser, "ben", info.project.name);
  const mentor = await learner(browser, "mentor", info.project.name);
  await admin.from("user_roles").insert({ user_id: mentor.id, role: "mentor" });
  const teamName = `Weather crew ${Date.now().toString(36)}`;

  // Ana creates a team and invites Ben by username.
  await ana.page.goto("/teams");
  await ana.page.getByLabel("Team name").fill(teamName);
  await ana.page.getByRole("button", { name: "Create team" }).click();
  await expect(ana.page.getByRole("heading", { level: 1, name: teamName })).toBeVisible();
  const teamUrl = ana.page.url().split("?")[0]!;
  await ana.page.getByRole("link", { name: "Members" }).click();
  await ana.page.getByLabel("Invite by username").fill(ben.username);
  await ana.page.getByRole("button", { name: "Send invite" }).click();
  await expect(ana.page.getByText(`Invited @${ben.username}`)).toBeVisible();
  await expectAccessible(ana.page);

  // Ben accepts on his Teams page.
  await ben.page.goto("/teams");
  await ben.page.getByRole("button", { name: `Accept invite to ${teamName}` }).click();
  await expect(ben.page.getByRole("heading", { level: 1, name: teamName })).toBeVisible();

  // Ana makes Ben a maintainer, so each can accept the other's work (nobody accepts their own).
  await ana.page.reload();
  await ana.page.getByRole("button", { name: `Make ${ben.username} a maintainer` }).click();
  await expect(ana.page.getByText(`@${ben.username} · Maintainer`)).toBeVisible();

  // Live chat: Ben's message reaches Ana without a reload.
  await ana.page.goto(`${teamUrl}?tab=chat`);
  await expect(ana.page.getByText("Live: new messages appear as they are sent.")).toBeVisible({
    timeout: 20_000,
  });
  await ben.page.goto(`${teamUrl}?tab=chat`);
  await expect(ben.page.getByText("Live: new messages appear as they are sent.")).toBeVisible({
    timeout: 20_000,
  });
  await ben.page.getByRole("textbox", { name: "Message" }).fill("Hello from Ben");
  await ben.page.getByRole("button", { name: "Send" }).click();
  await expect(ana.page.getByText("Hello from Ben")).toBeVisible({ timeout: 15_000 });
  await expectAccessible(ana.page);

  // Both log a contribution; each accepts the other's.
  for (const who of [ana, ben]) {
    await who.page.goto(`${teamUrl}?tab=work`);
    await who.page.getByLabel("What did you do?").fill(`${who.username} work`);
    await who.page.getByRole("button", { name: "Log contribution" }).click();
    await expect(
      who.page.getByText("Logged. An owner or maintainer will review it."),
    ).toBeVisible();
  }
  await ana.page.reload();
  await expect(
    ana.page.getByRole("button", { name: new RegExp(`^Accept "${ana.username} work"`) }),
  ).toHaveCount(0);
  await ana.page
    .getByRole("button", { name: new RegExp(`^Accept "${ben.username} work"`) })
    .click();
  await ben.page.reload();
  await ben.page
    .getByRole("button", { name: new RegExp(`^Accept "${ana.username} work"`) })
    .click();
  await expect(
    ben.page.getByText("Accepted", { exact: true }).filter({ visible: true }),
  ).toHaveCount(2);
  await ben.page.getByLabel("GitHub repository").fill("https://github.com/weather-crew/report");
  await ben.page.getByRole("button", { name: "Link repository" }).click();
  await expect(ben.page.getByText("Repository linked.")).toBeVisible();
  await expectAccessible(ben.page);

  // Ana submits the team project.
  await ana.page.goto("/projects/city-weather-report");
  await ana.page.getByLabel("GitHub repository").fill("https://github.com/weather-crew/report");
  await ana.page.getByRole("button", { name: "Submit for review" }).click();
  await expect(ana.page.getByText("Your submission is waiting for a mentor.")).toBeVisible();
  const { data: submission } = await admin
    .from("project_submissions")
    .select("id, team_id")
    .eq("user_id", ana.id)
    .eq("status", "submitted")
    .single();

  // Even as a mentor, Ana can never review her own team's work.
  await admin.from("user_roles").insert({ user_id: ana.id, role: "mentor" });
  await ana.page.goto("/review");
  await expect(ana.page.getByRole("heading", { name: "Review", level: 1 })).toBeVisible();
  // Other teams' work may be waiting (tests run in parallel), but never her own team's.
  await expect(ana.page.getByRole("link").filter({ hasText: teamName })).toHaveCount(0);
  // Streamed pages can answer 200 with the not-found screen, so check what she sees.
  const own = await ana.page.goto(`/review/${submission!.id}`);
  expect([200, 404]).toContain(own?.status());
  await expect(ana.page.getByText("Page not found", { exact: true })).toBeVisible();
  await expect(ana.page.getByRole("button", { name: "Save review" })).toHaveCount(0);

  // An independent mentor reviews with the rubric.
  await mentor.page.goto("/review");
  await mentor.page
    .getByRole("link", { name: /Team: city weather report/ })
    .filter({ hasText: teamName })
    .click();
  const excellent = mentor.page.locator("label", { hasText: "4 Excellent" });
  await expect(excellent.first()).toBeVisible();
  const count = await excellent.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i += 1) await excellent.nth(i).click();
  await expect(mentor.page.getByText("100% · this will pass")).toBeVisible();
  await expectAccessible(mentor.page);
  await mentor.page.getByRole("button", { name: "Save review" }).click();
  await expect(mentor.page).toHaveURL(/\/review\?done=1/);

  // The awards, exactly once each.
  const projectId = (
    await admin.from("projects").select("id").eq("slug", "city-weather-report").single()
  ).data!.id;
  for (const who of [ana, ben]) {
    const { data: xp } = await admin
      .from("xp_ledger")
      .select("amount")
      .eq("idempotency_key", `project:${projectId}:${who.id}`);
    expect(xp, `${who.username} personal award`).toEqual([{ amount: 400 }]);
    await who.page.goto("/dashboard");
    await expect(
      who.page.getByRole("region", { name: "Recent XP" }).getByText("Real-world project"),
    ).toHaveCount(1);
  }
  const { data: teamXp } = await admin
    .from("team_xp_ledger")
    .select("amount")
    .eq("team_id", submission!.team_id);
  expect(teamXp).toEqual([{ amount: 500 }]);
  const { data: mentorXp } = await admin.from("xp_ledger").select("id").eq("user_id", mentor.id);
  expect(mentorXp).toEqual([]);

  await ana.page.goto(teamUrl);
  await expect(ana.page.getByText("Team XP").locator("..").getByText("500")).toBeVisible();
  await ana.page.goto("/projects/city-weather-report");
  await expect(
    ana.page.getByText("Verified for you").filter({ visible: true }).first(),
  ).toBeVisible();
  await expect(ana.page.getByRole("button", { name: "Submit for review" })).toHaveCount(0);

  for (const who of [ana, ben, mentor]) await who.context.close();
});

test("signed-out visitors are sent to sign in from projects, teams and review", async ({
  page,
}) => {
  for (const path of ["/projects", "/teams", "/review"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/sign-in/);
  }
});

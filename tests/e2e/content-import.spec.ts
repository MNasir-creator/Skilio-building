/**
 * "Update courses from content files": an admin brings the courses up to date.
 * Pages move to their place from the content files, and a page an admin edited
 * keeps its text. Runs against a real local Supabase (E2E_AUTH=1).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

test.skip(process.env.E2E_AUTH !== "1", "needs a local Supabase (E2E_AUTH=1)");

function adminClient() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

test("updating courses moves pages and never overwrites an admin's edit", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "one run is enough: it changes shared content");
  test.setTimeout(240_000);
  const db = adminClient();
  const username = `imp_${Date.now().toString(36)}`;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `10.${(process.pid % 200) + 1}.250.7` });
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill(`${username}@example.test`);
  await page.getByLabel("Password").fill("Playwright-test-1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Date of birth").fill("1990-04-02");
  await page.getByLabel("Time zone").selectOption("Europe/London");
  await page.getByRole("button", { name: "Finish setting up" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  const { data: me } = await db.from("profiles").select("id").eq("username", username).single();
  await db.from("user_roles").insert({ user_id: me!.id, role: "admin" });

  // Test setup: one page an admin edited, and one page out of place.
  const edited = "Admin's own introduction. Keep this.";
  await db.from("lessons").update({ body_md: edited }).eq("slug", "python-intro");
  await db.from("lessons").update({ position: 999 }).eq("slug", "python-functions");

  await page.goto("/admin/content");
  await page.getByRole("button", { name: "Update courses from content files" }).click();
  await expect(
    page.getByText(/^(Everything is already up to date\.|Added \d+ new page)/),
  ).toBeVisible({ timeout: 180_000 });

  const { data: intro } = await db
    .from("lessons")
    .select("body_md")
    .eq("slug", "python-intro")
    .single();
  expect(intro!.body_md).toBe(edited);
  const { data: functions } = await db
    .from("lessons")
    .select("position")
    .eq("slug", "python-functions")
    .single();
  expect(functions!.position).toBe(27);

  // Clean up: put the real page text back for the other tests.
  const raw = readFileSync(
    join(__dirname, "..", "..", "content", "tutorials", "python", "01-python-intro.md"),
    "utf8",
  );
  const body = raw.split("\n---\n").slice(1).join("\n---\n").trim();
  await db.from("lessons").update({ body_md: body }).eq("slug", "python-intro");
});

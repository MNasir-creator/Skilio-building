/**
 * Client and learner talk on the site: on an accepted hire request they
 * message live and make a real peer-to-peer video call (fake camera), the
 * other side can decline, and nobody else can open the conversation.
 * Runs against a real local Supabase with Realtime (E2E_AUTH=1).
 */
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Browser, type Page } from "@playwright/test";

const enabled = process.env.E2E_AUTH === "1";
test.skip(!enabled, "needs a local Supabase (E2E_AUTH=1)");
test.skip(({ browserName }) => browserName !== "chromium", "fake camera flags are Chromium only");

test.use({
  launchOptions: {
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      // Two tabs on one machine: let them see each other's real local address.
      "--disable-features=WebRtcHideLocalIpsWithMdns",
    ],
  },
});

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

async function person(browser: Browser, prefix: string, projectName: string) {
  n += 1;
  const context = await browser.newContext({
    permissions: ["camera", "microphone"],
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
  await page.getByLabel("Date of birth").fill("1990-04-04");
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

/** True once a <video> in the call screen shows moving frames. */
async function videoPlays(page: Page, label: RegExp, where = page.getByRole("dialog")) {
  await expect
    .poll(
      () =>
        where
          .getByLabel(label)
          .evaluate((v: HTMLVideoElement) => v.readyState >= 2 && v.videoWidth > 0),
      { timeout: 30_000, message: `${label} video plays` },
    )
    .toBe(true);
}

test("client and learner message live, video call, decline, and stay private", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const client = await person(browser, "corp", info.project.name);
  const learner = await person(browser, "nora", info.project.name);
  const outsider = await person(browser, "eve", info.project.name);
  const admin = adminClient();
  await admin.from("profiles").update({ account_type: "client" }).eq("id", client.id);
  const { data: request } = await admin
    .from("hire_requests")
    .insert({
      client_id: client.id,
      learner_id: learner.id,
      title: "Sales dashboard",
      message: "We need a sales dashboard built in Pandas.",
      status: "accepted",
      responded_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  const chatUrl = `/requests/${request!.id}`;

  // The client sees Message and Video call on the accepted request.
  await client.page.goto("/requests");
  await expect(client.page.getByRole("button", { name: "Video call" })).toBeEnabled();
  await client.page.getByRole("link", { name: "Message", exact: true }).click();
  await expect(client.page).toHaveURL(new RegExp(`${chatUrl}$`));
  await expect(client.page.getByRole("heading", { level: 1 })).toHaveText(learner.username);
  await expectAccessible(client.page);

  // Live messages both ways.
  await learner.page.goto(chatUrl);
  await client.page.getByRole("textbox", { name: "Message" }).fill("Hello! When can you start?");
  await client.page.getByRole("button", { name: "Send" }).click();
  await expect(learner.page.getByText("Hello! When can you start?")).toBeVisible();
  await learner.page.getByRole("textbox", { name: "Message" }).fill("Monday works for me.");
  await learner.page.keyboard.press("Enter");
  await expect(client.page.getByText("Monday works for me.")).toBeVisible();

  // Nobody else can open the conversation.
  const res = await outsider.page.goto(chatUrl);
  expect([200, 404]).toContain(res?.status()); // streamed pages keep 200
  await expect(outsider.page.getByText("Page not found", { exact: true })).toBeVisible();
  await expect(outsider.page.getByText("Monday works for me.")).toHaveCount(0);
  await expect(outsider.page.getByText("Sales dashboard")).toHaveCount(0);

  // The client calls; the learner, on another page, gets the ringing card.
  await learner.page.goto("/dashboard");
  await client.page.getByRole("button", { name: "Video call" }).click();
  const callScreen = client.page.getByRole("dialog", { name: learner.username });
  await expect(callScreen).toBeVisible();
  await expect(callScreen.getByText("Ringing…")).toBeVisible({ timeout: 20_000 });
  const ring = learner.page.getByRole("alertdialog", { name: client.username });
  await expect(ring).toBeVisible({ timeout: 20_000 });
  await expect(ring).toContainText("About: Sales dashboard");
  await expectAccessible(learner.page);
  await ring.getByRole("button", { name: "Accept" }).click();

  // A real connection: each side sees the other's video and a running timer.
  const learnerCall = learner.page.getByRole("dialog", { name: client.username });
  await expect(learnerCall).toBeVisible();
  await videoPlays(client.page, new RegExp(`Video from ${learner.username}`));
  await videoPlays(learner.page, new RegExp(`Video from ${client.username}`));
  await expect(callScreen.locator("#call-status")).toHaveText(/^\d+:\d\d$/);
  await expectAccessible(client.page);
  // With LIVEKIT_* set, video goes through LiveKit and no connection details are stored.
  const { data: liveCall } = await admin
    .from("hire_calls")
    .select("offer, answer")
    .eq("request_id", request!.id)
    .eq("status", "active")
    .single();
  if (process.env.LIVEKIT_URL) {
    expect(liveCall).toEqual({ offer: "livekit:v1", answer: "livekit:v1" });
  } else {
    expect(liveCall!.offer).toMatch(/^v=0/);
  }

  // Mute and camera buttons report their state.
  await learnerCall.getByRole("button", { name: "Mute microphone" }).click();
  await expect(learnerCall.getByRole("button", { name: "Unmute microphone" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await learnerCall.getByRole("button", { name: "Turn camera off" }).click();
  await expect(learnerCall.getByText("Your camera is off")).toBeAttached();

  // The client hangs up; both screens close.
  await callScreen.getByRole("button", { name: "Hang up" }).click();
  await expect(callScreen).toBeHidden();
  await expect(learnerCall).toBeHidden({ timeout: 15_000 });
  await expect(learner.page.getByRole("status").filter({ hasText: "Call ended." })).toBeVisible();
  const { data: ended } = await admin
    .from("hire_calls")
    .select("status, offer, answer, answered_at")
    .eq("request_id", request!.id)
    .single();
  expect(ended).toMatchObject({ status: "ended", offer: null, answer: null });
  expect(ended!.answered_at).not.toBeNull();

  // The learner calls back and the client declines.
  await learner.page.goto(chatUrl);
  await learner.page.getByRole("button", { name: "Video call" }).click();
  const back = client.page.getByRole("alertdialog", { name: learner.username });
  await expect(back).toBeVisible({ timeout: 20_000 });
  await back.getByRole("button", { name: "Decline" }).click();
  await expect(
    learner.page.getByRole("status").filter({ hasText: "They declined the call." }),
  ).toBeVisible({ timeout: 15_000 });

  // Finishing the job closes messages and calls, but the history stays.
  await admin.rpc("complete_hire_request", { p_user: client.id, p_request: request!.id });
  await client.page.goto(chatUrl);
  await expect(client.page.getByText("Monday works for me.")).toBeVisible();
  await expect(client.page.getByText(/This job is finished/)).toBeVisible();
  await expect(client.page.getByRole("button", { name: "Video call" })).toHaveCount(0);

  await Promise.all([client.context.close(), learner.context.close(), outsider.context.close()]);
});

test("closing the tab mid-call ends it for both sides and wipes the connection details", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const client = await person(browser, "corp", info.project.name);
  const learner = await person(browser, "nora", info.project.name);
  const admin = adminClient();
  await admin.from("profiles").update({ account_type: "client" }).eq("id", client.id);
  const { data: request } = await admin
    .from("hire_requests")
    .insert({
      client_id: client.id,
      learner_id: learner.id,
      title: "Churn model",
      message: "We need a churn model built in Pandas.",
      status: "accepted",
      responded_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  const chatUrl = `/requests/${request!.id}`;

  await learner.page.goto("/dashboard");
  await client.page.goto(chatUrl);
  await client.page.getByRole("button", { name: "Video call" }).click();
  const ring = learner.page.getByRole("alertdialog", { name: client.username });
  await expect(ring).toBeVisible({ timeout: 20_000 });
  await ring.getByRole("button", { name: "Accept" }).click();
  const learnerCall = learner.page.getByRole("dialog", { name: client.username });
  await videoPlays(learner.page, new RegExp(`Video from ${client.username}`));
  // Accepting is never undone by the ringing-call catch-up on the callee's side.
  await learner.page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(learnerCall).toBeVisible();

  // Another site cannot hang up someone's call through the page-close endpoint.
  const { data: live } = await admin
    .from("hire_calls")
    .select("id, status")
    .eq("request_id", request!.id)
    .single();
  expect(live!.status).toBe("active");
  const forged = await learner.context.request.post("/api/hire-calls/end", {
    headers: { origin: "https://evil.example", "content-type": "application/json" },
    data: { callId: live!.id },
  });
  expect(forged.status()).toBe(403);

  // The client closes the tab: the call ends on the learner's side and in the database.
  await client.page.close({ runBeforeUnload: true });
  // The database closes the call straight away (well before the 12-second wait
  // for a lost connection), so the learner sees "Call ended.", not "lost".
  await expect
    .poll(
      async () =>
        (await admin.from("hire_calls").select("status, offer, answer").eq("id", live!.id).single())
          .data,
      { timeout: 8_000, message: "the call row is closed" },
    )
    .toMatchObject({ status: "ended", offer: null, answer: null });
  await expect(learnerCall).toBeHidden({ timeout: 10_000 });
  await expect(learner.page.getByRole("status")).toContainText("Call ended.");

  await Promise.all([client.context.close(), learner.context.close()]);
});

test("a call keeps going while the client moves between the Hire portal and the main site", async ({
  browser,
}, info) => {
  test.setTimeout(300_000);
  const client = await person(browser, "corp", info.project.name);
  const learner = await person(browser, "nora", info.project.name);
  const admin = adminClient();
  await admin.from("profiles").update({ account_type: "client" }).eq("id", client.id);
  const { data: request } = await admin
    .from("hire_requests")
    .insert({
      client_id: client.id,
      learner_id: learner.id,
      title: "Forecast notebook",
      message: "We need a forecast notebook built in Pandas.",
      status: "accepted",
      responded_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  const chatUrl = `/requests/${request!.id}`;

  await learner.page.goto("/dashboard");
  await client.page.goto(chatUrl);
  await client.page.getByRole("button", { name: "Video call" }).click();
  const ring = learner.page.getByRole("alertdialog", { name: client.username });
  await expect(ring).toBeVisible({ timeout: 20_000 });
  await ring.getByRole("button", { name: "Accept" }).click();
  const learnerCall = learner.page.getByRole("dialog", { name: client.username });
  await videoPlays(learner.page, new RegExp(`Video from ${client.username}`));
  await videoPlays(client.page, new RegExp(`Video from ${learner.username}`));
  const { data: live } = await admin
    .from("hire_calls")
    .select("id")
    .eq("request_id", request!.id)
    .eq("status", "active")
    .single();

  // Minimise: the call shrinks to a corner and the page underneath is usable.
  await client.page.getByRole("button", { name: "Minimise call" }).click();
  const mini = client.page.getByRole("region", { name: `Video call with ${learner.username}` });
  await expect(mini).toBeVisible();
  await expect(client.page.getByRole("dialog")).toHaveCount(0);
  await expectAccessible(client.page);

  const stillLive = async (page: Page) => {
    await videoPlays(page, new RegExp(`Video from ${learner.username}`), mini);
    await expect(learnerCall).toBeVisible();
    await videoPlays(learner.page, new RegExp(`Video from ${client.username}`));
    const { data } = await admin.from("hire_calls").select("status").eq("id", live!.id).single();
    expect(data!.status).toBe("active");
  };

  // Main site -> Hire portal (on phones the account menu opens first).
  if (info.project.name === "mobile") {
    await client.page.getByText("Menu:").click();
  }
  await client.page
    .getByRole("navigation", { name: "Account" })
    .getByRole("link", { name: "Hire portal" })
    .filter({ visible: true })
    .click();
  await expect(client.page).toHaveURL(/\/hire$/);
  await expect(client.page.getByRole("navigation", { name: "Hire portal" })).toBeVisible();
  await stillLive(client.page);

  // Hire portal -> main site dashboard.
  await client.page.getByRole("link", { name: "Main site" }).click();
  await expect(client.page).toHaveURL(/\/dashboard$/);
  await stillLive(client.page);

  // Dashboard -> a public page (the home page), still the same call.
  await client.page.getByRole("link", { name: /home$/ }).first().click();
  await expect(client.page).toHaveURL(/\/$/);
  await stillLive(client.page);

  // Back to full screen, then hang up: both sides end.
  await mini.getByRole("button", { name: "Back to full screen" }).click();
  const callScreen = client.page.getByRole("dialog", { name: learner.username });
  await expect(callScreen).toBeVisible();
  await videoPlays(client.page, new RegExp(`Video from ${learner.username}`));
  await callScreen.getByRole("button", { name: "Hang up" }).click();
  await expect(learnerCall).toBeHidden({ timeout: 10_000 });
  await expect(learner.page.getByRole("status").filter({ hasText: "Call ended." })).toBeVisible();

  await Promise.all([client.context.close(), learner.context.close()]);
});

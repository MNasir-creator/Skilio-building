# Setup guide: Supabase, Vercel and environment variables

This is for the product owner. Do the steps in order. It takes about 20 minutes.
You never need to paste a secret key into a chat, an issue or a code file.

What the keys are:

| Name                                 | Secret?                                     | Where it goes                                          |
| ------------------------------------ | ------------------------------------------- | ------------------------------------------------------ |
| Project URL                          | No                                          | Vercel variable `NEXT_PUBLIC_SUPABASE_URL`             |
| Publishable key (`sb_publishable_…`) | No (safe in the browser; RLS protects data) | Vercel variable `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| Secret key (`sb_secret_…`)           | **Yes** — full database access              | Vercel variable `SUPABASE_SECRET_KEY` (server only)    |
| Database password                    | **Yes**                                     | Your password manager only                             |

Menu names in Supabase and Vercel change from time to time. If a button is not exactly where described, look for the closest match, or tell me what you see.

---

## Part A: Create the Supabase project (free plan)

1. Go to **https://supabase.com** and click **Start your project** (or **Sign in**). Sign in with GitHub.
2. If asked to create an organization: name it (e.g. your company name), choose **Personal** type and the **Free** plan, click **Create organization**.
3. Click **New project**.
4. Fill in:
   - **Name:** `skilio-dev` (this one is for development and previews; we create a separate production project later).
   - **Database password:** click **Generate a password**, then **copy it into your password manager**. You will not see it again.
   - **Region:** the one closest to most of your users (e.g. _Central EU (Frankfurt)_ or _East US_). This cannot be changed later.
   - Leave security options at their defaults ("Data API" on, automatic RLS checks on if offered).
5. Click **Create new project** and wait 1–2 minutes until the dashboard loads.
6. Get the URL and keys:
   1. Click the **Connect** button at the top of the project page, or open **Project Settings** (gear icon, bottom left) → **API Keys**.
   2. Copy the **Project URL** (looks like `https://abcdefgh.supabase.co`). Keep it handy.
   3. Under **Publishable key**, copy the key starting with `sb_publishable_`.
   4. Under **Secret keys**, click **Reveal** / copy on the key starting with `sb_secret_`. Treat it like a password. Do **not** use the "legacy" `anon` / `service_role` keys.
7. Set the auth URLs (needed for sign-in in Phase 1, harmless now):
   1. Left menu → **Authentication** → **URL Configuration**.
   2. **Site URL:** `http://localhost:3000` for now (we change it to the real domain at launch).
   3. Under **Redirect URLs** click **Add URL** and add: `http://localhost:3000/**` and `https://*-<your-vercel-team-slug>.vercel.app/**` (you will know the team slug after Part B — come back and add it then).
   4. Click **Save**.
8. Apply the database migrations: **tell me "Supabase project is ready"** and the **project name**. I apply the migrations from `supabase/migrations/` through the Supabase connection in this workspace (make sure the account connected here is the one that owns the project). Sign-up does not work until the migrations are applied.

## Part B: Create the Vercel project (Hobby plan, free)

> The Hobby plan is for non-commercial use. When Skilio starts charging users, Vercel requires the Pro plan (paid). I will remind you before launch.

1. Go to **https://vercel.com/signup** and choose **Continue with GitHub**. Approve the access request.
2. On the dashboard click **Add New…** → **Project**.
3. Under **Import Git Repository**, find **Skilio-building**. If it is missing, click **Adjust GitHub App Permissions** (or **Configure GitHub App**), give Vercel access to the `Skilio-building` repository, and return.
4. Click **Import** next to `Skilio-building`.
5. On the **Configure Project** screen:
   - **Project Name:** `skilio`
   - **Framework Preset:** should say **Next.js** (pick it if not).
   - **Root Directory:** leave as `./`
   - **Build and Output Settings:** leave the defaults.
   - Open **Environment Variables** and add these three (Key → Value), one at a time, clicking **Add** after each:
     - `NEXT_PUBLIC_SUPABASE_URL` → your Project URL
     - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → your `sb_publishable_…` key
     - `SUPABASE_SECRET_KEY` → your `sb_secret_…` key
6. Click **Deploy**. This first deployment builds the `main` branch, which does not have the Phase 0 code yet, so it may show the default README or fail. That is expected.
7. Make sure variables apply to previews too:
   1. Open the project → **Settings** → **Environment Variables**.
   2. For each of the three variables, click the **⋯** menu → **Edit** and make sure **Production**, **Preview** and **Development** are all ticked. Click **Save**.
   3. For `SUPABASE_SECRET_KEY`, tick **Sensitive** if offered (it hides the value forever, even from you).
   4. Add one more variable: `NEXT_PUBLIC_SITE_URL` → leave it for now; we set it at launch.
8. Get a preview deployment of the Phase 0 code:
   1. Open the project → **Deployments** tab.
   2. Vercel builds every branch you push. Look for a deployment from branch **`claude/vigilant-bardeen-goz3wm`**. If there is none (because the branch was pushed before Vercel was connected), I will push a new commit when you say "Vercel is connected", or you can open a Pull Request from that branch on GitHub — Vercel builds it and posts the preview link on the PR.
   3. When the deployment shows **Ready**, click it, then click **Visit**.

## Part C: Check that it works (2 minutes)

1. On the preview URL you should see the Skilio home page with "In development · not open yet".
2. Click the **sun / moon / monitor** buttons at the top right: the page switches light/dark/system. Reload: your choice is remembered.
3. Add `/api/health` to the end of the preview URL. You should see:
   `{"status":"ok","supabase":"connected"}`
   - `"not_configured"` → a variable name is misspelled or not ticked for **Preview**. The response lists which one (`missingEnv`). Fix it in Vercel, then **Deployments → ⋯ → Redeploy**.
   - `"unreachable"` → the URL or publishable key value is wrong, or the Supabase project is paused.
4. Add `/styleguide` to the URL to see buttons and loading/empty/error states in both themes.
5. Vercel previews are public by URL but protected by **Vercel Authentication** by default (only you, logged in, can open them). Leave that on.

## Part D: Sign-in settings in Supabase (5 minutes)

1. Supabase → your project → **Authentication** → **Sign In / Providers** (or **Providers**).
   - **Email**: make sure it is **enabled** and **Confirm email** is **on**.
2. Supabase → **Authentication** → **Policies** or **Passwords** (wording varies): set **Minimum password length** to **8** and **Password requirements** to **letters and digits**. (The app checks this too.)
3. Supabase → **Authentication** → **URL Configuration** → **Redirect URLs** → **Add URL**, add each of these (replace the team slug with yours from Vercel):
   - `http://localhost:3000/auth/callback`
   - `https://*-<your-vercel-team-slug>.vercel.app/auth/callback`
   - your live site: `https://skilio-project.vercel.app/auth/callback` (the line above does not cover it)
   - later, at launch: `https://<your-domain>/auth/callback`
   - Set **Site URL** to the live site, `https://skilio-project.vercel.app`. While it says `http://localhost:3000`, any link Supabase cannot match sends people to localhost.
4. Supabase's built-in email sender only sends about 2 emails per hour for the whole project and is for testing. When it runs out, sign-ups fail and the app says so. Before real users arrive we need a proper email service (a paid service — I will ask you first).

## Part E: Google sign-in (15 minutes, optional until launch)

1. Go to **https://console.cloud.google.com** and sign in. Top bar → project picker → **New project** → name `skilio` → **Create**, then select it.
2. Left menu → **APIs & Services** → **OAuth consent screen** (may be called **Google Auth Platform → Branding**):
   - **User type / Audience: External** → **Create**.
   - App name `Skilio`, your support email, developer contact email → **Save**.
   - Scopes: add only `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`.
   - While testing, add your own Google account under **Test users**.
   - When it works for you, open **Audience** (or **OAuth consent screen**) → **Publish app** → **In production**. While the app is in **Testing**, only the test users can sign in; everyone else gets a Google error. With only the three basic scopes above, Google does not need to review the app.
3. Left menu → **Credentials** (or **Clients**) → **Create credentials** → **OAuth client ID**:
   - **Application type: Web application**, name `skilio-supabase`.
   - **Authorized redirect URIs** → **Add URI**: paste the **Callback URL** shown in Supabase at **Authentication → Sign In / Providers → Google** (it looks like `https://<project-ref>.supabase.co/auth/v1/callback`).
   - **Create**. Copy the **Client ID** and **Client secret**.
4. Back in Supabase → **Authentication → Sign In / Providers → Google**: turn it **on**, paste the Client ID and Client secret, **Save**.
5. Test: on your live site, click **Continue with Google**. If it says "Google sign-in did not finish", check that the provider is on (step 4), the redirect URL in Google matches Supabase's Callback URL exactly, and the live site is in Supabase's Redirect URLs (Part D, step 3).

The client secret goes only into Supabase. It never goes into the code, Vercel or a chat.

## Part F: Make yourself the first admin (2 minutes)

1. Sign up on your preview site with your own email and finish onboarding.
2. Supabase → **SQL Editor** → **New query**, paste (with your email):
   ```sql
   select public.bootstrap_first_admin('you@example.com');
   ```
   Click **Run**. It works only once: when an admin exists it refuses, so nobody can repeat it.
3. Reload the site: **Admin** now appears in the left menu. From there you grant mentor, judge and admin roles to others. Every change is in the audit log.

## Part G: GitHub Actions (nothing to set up)

CI runs automatically on every push. To see it: GitHub repository → **Actions** tab → **CI** workflow → the latest run. All five jobs (**Lint, types, unit tests, build, e2e**, **Migrations and database tests**, **Auth and RLS against a real local Supabase**, **Grading sandbox and attack tests**, **Secret scan**) should have a green tick. CI uses its own temporary database and a local Docker sandbox, and needs no secrets.

## Part H: Turn on Submit with E2B (10 minutes, paid service)

E2B runs each submission in its own throw-away sandbox with the internet switched off. It is a paid service billed per second of sandbox time (each submission uses a few seconds). Check the current prices and free credit on e2b.dev before you start.

1. Go to **e2b.dev** and sign up.
2. Dashboard → **API Keys** → copy your key (it starts with `e2b_`). Do not paste it into chat, code or GitHub.
3. Set a spending limit in the E2B dashboard (billing/usage settings) if one is offered.
4. Vercel → your project → **Settings** → **Environment Variables** → **Add**:
   - Key `E2B_API_KEY`, value: your key, tick **Sensitive**, environments: Production and Preview.
5. Vercel → **Deployments** → the latest one → **⋯** → **Redeploy** (variables apply only to new deployments).
6. Test: open a problem, submit a correct answer, and you should see **Accepted**.

Optional: `E2B_TEMPLATE` picks another sandbox template (default `code-interpreter-v1`, which has Python, NumPy and Pandas).

## Running locally (optional, for developers)

1. Install Node.js 22 and Docker Desktop.
2. `npm ci`
3. `cp .env.example .env.local` and fill in the three Supabase values (or run `npm run db:start` and use the local URL and keys it prints).
4. `npm run dev` and open http://localhost:3000

## Part I: Make someone a mentor (1 minute)

Mentors review projects. In the app: **Admin → Users and roles** → search the person → **Mentor** → grant. They then see **Review** in their menu. A mentor never sees their own or their team's work in the queue.

## Part J: Hackathons: judges and company accounts (2 minutes)

- **Judges:** **Admin → Users and roles** → search the person → **Judge** → grant. An organiser then adds them to an event by username. They see **Judging** in their menu.
- **Companies:** a company signs up and chooses the company account type during onboarding (adults only). They see **Organise** in their menu. Their events wait in **Organise → Waiting for your approval** until an admin publishes them.

## Part K: Portfolios and hiring (nothing to set up)

- File uploads use the private Supabase Storage bucket `portfolio`, created by the migration. The free plan includes 1 GB of storage; each learner can upload up to 20 files of 10 MB. Check usage in Supabase → Storage.
- Moderators are admins: reports appear under **Admin → Moderation**, and each new report sends admins a notification.

## Part L: Community and profile pictures (nothing to set up)

- Profile pictures use the private Supabase Storage bucket `avatars`, created by the migration (up to 2 MB per picture, one per member).
- Community, connections and messages work with the existing Supabase Realtime; no extra service is needed.

## Part M: Premium in test mode (2 minutes)

No payment provider is connected yet, so Premium runs in **test mode** (no real money).

1. Vercel → your project → **Settings → Environment Variables** → add `PAYMENT_WEBHOOK_SECRET` with any random text of at least 16 characters (for example from a password generator). Leave `PAYMENT_PROVIDER` empty (the built-in test provider).
2. Redeploy. The **Premium** page now shows "Choose monthly" and "Choose yearly"; the test checkout has "Pay with test card" and "Decline payment (test)".
3. Prices and AI Tutor Plus limits: **Admin → Game settings** (prices in US cents; new checkouts only).

When a payment provider approves the business, tell me which one: it needs its own `PaymentProvider` implementation and keys, and its webhook pointed at `/api/webhooks/payments`. A real AI model for the tutor is a paid service too: choose a provider, then add `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY`.

## Part N: Video call relay with Cloudflare (10 minutes, free up to 1,000 GB a month)

Without a relay, video only connects when both people's networks allow a direct connection. On mobile data and many home routers the call stays on "Connecting". A relay (TURN) passes the video through when the direct way is blocked.

1. Sign in at dash.cloudflare.com (a free account is enough).
2. Open **Realtime** in the left menu (it was called **Calls** before), then **TURN Server**, and click **Create**. Give it a name such as `skilio-calls`.
3. Cloudflare shows a **Turn Token ID** and an **API Token**. Copy both now: the API token is shown only once.
4. Vercel → your project → **Settings → Environment Variables** → add `CLOUDFLARE_TURN_KEY_ID` (the Turn Token ID) and `CLOUDFLARE_TURN_API_TOKEN` (the API token) for Production and Preview. Mark the token as Sensitive.
5. Redeploy. Each call now gets its own relay password that expires after 4 hours; the API token never reaches the browser.

Cloudflare charges only above 1,000 GB of relayed video a month (a one-hour video call through the relay is about 1–1.5 GB; calls that connect directly use none). Its usage page shows how much is used.

## Part O: Video calls through LiveKit (10 minutes, free plan)

LiveKit carries call audio and video through its servers, so calls connect on mobile data and strict networks. With LiveKit set up, Part N is not needed.

1. Sign up at cloud.livekit.io and create a project.
2. Project → **Settings → Keys** → **Create key**. Copy the **WebSocket URL** (`wss://…livekit.cloud`), the **API Key** and the **API Secret** (shown once).
3. Vercel → your project → **Settings → Environment Variables**. Add three, each for Production and Preview: Key `LIVEKIT_URL` with the WebSocket URL, Key `LIVEKIT_API_KEY` with the API Key, Key `LIVEKIT_API_SECRET` with the API Secret (mark it Sensitive). Leave Note empty.
4. Redeploy. New calls now use LiveKit. Ringing, Accept and Decline work as before; the screen says "The video could not connect" if LiveKit cannot be reached within 25 seconds.

To check the setup, open `/api/health/calls` on the site. `"keys":"accepted"` means LiveKit takes the key and secret. `"keys":"rejected"` means the API key and secret do not match (make a new key and paste both again, then redeploy). `"mode":"p2p"` with `problems` names which variable is wrong. The values are never shown.

Each person gets a join pass made on our server for one call's room only, valid for 10 minutes, that can send only their camera and microphone. The API secret never reaches the browser. To go back to browser-to-browser calls, delete the three variables and redeploy.

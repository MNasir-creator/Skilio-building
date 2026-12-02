import Link from "next/link";
import { Check, Flame, Snowflake } from "lucide-react";
import { GrowthField } from "@/components/marketing/growth-field";
import { Section } from "@/components/marketing/section";
import { DifficultyBadge } from "@/components/problems/difficulty-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SitePhoto } from "@/components/marketing/site-photo";
import { photos } from "@/config/photos";
import { siteConfig } from "@/config/site";
import { getHomeData, type HomeStats } from "@/server/home";

const steps = [
  {
    title: "Learn",
    text: "Read a short lesson, try the code right on the page, then pass a quick quiz.",
    href: "/courses",
    link: "Browse courses",
  },
  {
    title: "Practise",
    text: "Solve coding problems. Run is free to try; Submit is checked on our servers, so a pass means you really did it.",
    href: "/problems",
    link: "Try a problem",
  },
  {
    title: "Build proof",
    text: "Finish projects alone or with a team, join hackathons, and get mentor reviews on your work.",
    href: "/hackathons",
    link: "See hackathons",
  },
  {
    title: "Get hired",
    text: "Turn on your portfolio when you are ready. Clients send hire requests, and your contact details stay hidden until you accept.",
    href: "/sign-up",
    link: "Create your profile",
  },
] as const;

const faq = [
  {
    q: "Can I sign up today?",
    a: `Yes. ${siteConfig.name} is open as a preview: courses, coding problems, projects, teams and hackathons are open now. Content that is still being written is marked Sample.`,
  },
  {
    q: "Is it free?",
    a: "Lessons, problems, streaks and teams are free. Premium adds AI Tutor Plus, certificates and business leads for $9 a month or $90 a year. Payments are in test mode during the preview.",
  },
  {
    q: "Who can join?",
    a: "Anyone aged 13 or over can learn and practise. Hiring features, such as a public portfolio and hire requests, are for adults only.",
  },
  {
    q: "Who sees my data?",
    a: "Only you, by default. You choose what goes on a public profile or the leaderboard, and you can export or delete your data at any time.",
  },
] as const;

const week = [
  { day: "Mon", done: true },
  { day: "Tue", done: true },
  { day: "Wed", done: true },
  { day: "Thu", done: true },
  { day: "Fri", done: true },
  { day: "Sat", done: true },
  { day: "Sun", done: false },
] as const;

function Numbers({ stats }: { stats: HomeStats | null }) {
  const items = stats
    ? [
        { value: stats.courses, label: stats.courses === 1 ? "course" : "courses" },
        { value: stats.lessons, label: stats.lessons === 1 ? "lesson" : "lessons" },
        {
          value: stats.problems,
          label: stats.problems === 1 ? "practice problem" : "practice problems",
        },
      ].filter((item) => item.value > 0)
    : [];
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="numbers-title" className="border-b border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <h2 id="numbers-title" className="sr-only">
          What you can learn today
        </h2>
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border">
          {items.map((item) => (
            <li key={item.label} className="flex items-baseline gap-3 sm:px-8 sm:first:pl-0">
              <span className="font-display text-5xl font-bold tracking-tight tabular-nums">
                {item.value}
              </span>
              <span className="text-lg text-muted-foreground">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const { stats, problems } = await getHomeData();
  return (
    <>
      {/* Hero: the promise on the left, the path of growth flowing behind and beside it. */}
      <section
        aria-labelledby="hero-title"
        className="relative isolate overflow-hidden border-b border-border bg-muted"
      >
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-center px-4 pt-16 pb-6 sm:px-6 sm:pt-24 lg:min-h-[min(46rem,calc(100svh-4rem))] lg:py-24">
          <div className="flex max-w-xl flex-col gap-6">
            <h1
              id="hero-title"
              className="m-enter text-5xl leading-[0.98] font-bold text-balance sm:text-6xl lg:text-7xl"
            >
              <span className="sm:block">Learn a technical</span>{" "}
              <span className="sm:block">skill, prove it,</span>{" "}
              <span className="sm:block">get hired.</span>
            </h1>
            <p
              className="m-enter max-w-lg text-lg text-pretty text-muted-foreground sm:text-xl"
              style={{ "--d": 1 } as React.CSSProperties}
            >
              Short lessons, coding problems that are really checked, and projects you can show.
              Made for students and working professionals, and free to start.
            </p>
            <div
              className="m-enter flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:gap-6"
              style={{ "--d": 2 } as React.CSSProperties}
            >
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
                <Link href="/sign-up">Start learning free</Link>
              </Button>
              <Link
                href="/talent"
                className="m-link w-fit py-2 font-medium text-primary focus-visible:outline-none"
              >
                Hiring? Find talent
              </Link>
            </div>
          </div>
        </div>
        <div className="relative h-72 sm:h-96 lg:absolute lg:inset-0 lg:h-auto">
          <GrowthField />
        </div>
      </section>

      <Numbers stats={stats} />

      <Section
        id="how"
        title="How it works"
        lead="Four steps, at your own pace. Every step builds on the one before."
      >
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {steps.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-full bg-secondary font-display text-lg font-bold text-secondary-foreground"
                >
                  {index + 1}
                </span>
                <h3 className="text-2xl font-bold">{step.title}</h3>
                <p className="text-muted-foreground">{step.text}</p>
                <Link
                  href={step.href}
                  className="m-link mt-auto w-fit py-1 font-medium text-primary focus-visible:outline-none"
                >
                  {step.link}
                </Link>
              </li>
            ))}
          </ol>
          <SitePhoto photo={photos.learning} sizes="(min-width: 1024px) 480px, 100vw" />
        </div>
      </Section>

      <Section
        id="problems"
        tone="muted"
        title="Practise like a developer"
        lead="Pick a problem, write your code, and submit it. Easy, medium and hard, with real tests behind every one."
      >
        {problems.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <ul className="divide-y divide-border">
              {problems.map((problem) => (
                <li key={problem.slug}>
                  <Link
                    href={`/problems/${problem.slug}`}
                    className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none sm:grid-cols-[1fr_10rem_6rem] sm:px-6"
                  >
                    <span className="flex flex-wrap items-center gap-2 font-medium">
                      {problem.title}
                      {problem.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                    </span>
                    <span className="order-3 col-span-2 text-sm text-muted-foreground sm:order-none sm:col-span-1">
                      {problem.topic}
                    </span>
                    <span className="justify-self-end">
                      <DifficultyBadge difficulty={problem.difficulty} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-muted-foreground">
            New problems are being added. Start with a course while you wait.
          </p>
        )}
        <Button asChild variant="outline" size="lg" className="mt-8 rounded-full">
          <Link href="/problems">See all problems</Link>
        </Button>
      </Section>

      <Section
        id="streak"
        title="A little every day adds up"
        lead="Pass a quiz or solve a new problem each day to grow your streak. Earn XP, level up, and use a streak freeze when life gets busy."
      >
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <ul className="flex flex-col gap-4 text-lg">
            {[
              "Your streak counts in your own time zone.",
              "XP is only given for work that passes, never for just clicking Run.",
              "Climb the weekly leaderboard, or keep your progress private.",
            ].map((line) => (
              <li key={line} className="flex gap-3">
                <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          {/* Sample illustration of the streak card, labelled as such. */}
          <div
            role="img"
            aria-label="Sample streak card: a 6-day streak with one freeze saved"
            className="rounded-3xl border border-border bg-card p-6 shadow-[0_24px_48px_-28px_rgb(8_116_76/0.35)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Streak</p>
                <p className="font-display text-5xl font-bold tabular-nums">
                  6 <span className="text-xl font-normal text-muted-foreground">days</span>
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge variant="sample">Sample</Badge>
                <span className="flex size-12 items-center justify-center rounded-full bg-secondary">
                  <Flame className="size-6 text-leaf" />
                </span>
              </div>
            </div>
            <ol className="mt-8 grid grid-cols-7 gap-2">
              {week.map((d) => (
                <li key={d.day} className="flex flex-col items-center gap-2">
                  <span
                    className={
                      d.done
                        ? "flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"
                        : "flex size-9 items-center justify-center rounded-full border-2 border-dashed border-input"
                    }
                  >
                    {d.done ? <Check className="size-4" /> : null}
                  </span>
                  <span className="text-xs text-muted-foreground">{d.day}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-sm">
              <span className="font-medium">+40 XP today</span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Snowflake className="size-4" /> 1 freeze saved
              </span>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="hire"
        tone="muted"
        title="Hiring? Find people who have done the work"
        lead="Search learners by skill and level. Every portfolio shows which projects a mentor has reviewed, so you know what is proven."
      >
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col gap-10">
            <ul className="grid gap-6">
              {[
                {
                  title: "Search by skill",
                  text: "Filter by skill, level and job status to find a good match.",
                },
                {
                  title: "Ask in the app",
                  text: "Send a hire request. Contact details are shared once it is accepted.",
                },
                {
                  title: "Adults only",
                  text: "Learners under 18 never appear in search or hiring.",
                },
              ].map((item) => (
                <li key={item.title} className="border-l-2 border-leaf pl-4">
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="mt-1 text-muted-foreground">{item.text}</p>
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="h-12 w-fit rounded-full px-7 text-base">
              <Link href="/talent">Find talent</Link>
            </Button>
          </div>
          <SitePhoto photo={photos.hiring} sizes="(min-width: 1024px) 560px, 100vw" />
        </div>
      </Section>

      <Section id="faq" title="Questions">
        <div className="max-w-3xl divide-y divide-border border-y border-border">
          {faq.map((item) => (
            <details key={item.q} className="group py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-md py-3 text-lg font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="text-2xl leading-none text-primary transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-5 text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section aria-labelledby="close-title" className="border-t border-border bg-secondary">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-20 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-24">
          <div className="max-w-xl">
            <h2 id="close-title" className="text-4xl font-bold text-balance sm:text-5xl">
              Start with one lesson today.
            </h2>
            <p className="mt-3 text-lg text-secondary-foreground">
              No card needed. Pick a course and begin.
            </p>
          </div>
          <Button asChild size="lg" className="h-12 w-fit rounded-full px-7 text-base">
            <Link href="/sign-up">Start learning free</Link>
          </Button>
        </div>
      </section>
    </>
  );
}

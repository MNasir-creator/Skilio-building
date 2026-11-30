import Link from "next/link";
import { ArrowRight, FolderGit2, Medal, SearchCheck, Users } from "lucide-react";
import { GradingDiagram } from "@/components/marketing/grading-diagram";
import { ProblemPreview } from "@/components/marketing/problem-preview";
import { SkillMap } from "@/components/marketing/skill-map";
import { Section } from "@/components/marketing/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const path = [
  {
    step: "01",
    title: "Python",
    text: "Variables, loops, functions, lists and dictionaries, written in the editor from lesson one.",
    topics: ["Syntax and types", "Control flow", "Functions", "Data structures"],
  },
  {
    step: "02",
    title: "NumPy",
    text: "Arrays and vectorised maths, so a loop of a million steps becomes one line.",
    topics: ["Arrays", "Indexing", "Broadcasting", "Aggregations"],
  },
  {
    step: "03",
    title: "Pandas",
    text: "Load, clean, join and summarise real tables the way analysts do at work.",
    topics: ["DataFrames", "Cleaning", "Joins", "Group by"],
  },
] as const;

const later = [
  {
    Icon: Users,
    title: "Build projects in a team",
    text: "Invite teammates, split tasks on a board and link the GitHub repository.",
  },
  {
    Icon: Medal,
    title: "Compete in hackathons",
    text: "Timed events with judges, a public rubric and medals for the top three teams.",
  },
  {
    Icon: FolderGit2,
    title: "Show verified work",
    text: "Mentor-reviewed projects sit apart from practice on an opt-in public portfolio.",
  },
  {
    Icon: SearchCheck,
    title: "Receive hire requests",
    text: "Clients search by skill and level. Your email stays hidden until you accept.",
  },
] as const;

const faq = [
  {
    q: "Can I sign up today?",
    a: `Yes, as an early preview. ${siteConfig.name} is being built in phases: the first sample Python lessons and quizzes are in review now, and coding problems, NumPy and Pandas come next.`,
  },
  {
    q: "Will it cost money?",
    a: "Learning and practice will have a free plan. Extras such as an AI tutor and certificates are planned for a paid plan later.",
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

export default function HomePage() {
  return (
    <>
      {/* Hero: the product, named, with one hard fact and two actions. */}
      <section aria-labelledby="hero-title" className="overflow-hidden">
        <div className="mx-auto w-full max-w-6xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="flex max-w-3xl flex-col gap-6">
              <Badge variant="outline" className="m-enter">
                Early preview · sample lessons
              </Badge>
              <h1
                id="hero-title"
                className="m-enter text-4xl font-semibold tracking-tight text-balance sm:text-6xl"
                style={{ "--d": 1 } as React.CSSProperties}
              >
                Data science practice with code that gets checked.
              </h1>
              <p
                className="m-enter max-w-2xl text-lg text-pretty text-muted-foreground"
                style={{ "--d": 2 } as React.CSSProperties}
              >
                Short lessons, quizzes and coding problems. Run your code in the browser, then
                submit it to be graded on our servers, so your progress shows work you really did.
              </p>
              <p
                className="m-enter font-mono text-sm text-muted-foreground"
                style={{ "--d": 3 } as React.CSSProperties}
              >
                First path: Python → NumPy → Pandas · problems at 3 levels
              </p>
              <div
                className="m-enter flex flex-col gap-3 sm:flex-row"
                style={{ "--d": 4 } as React.CSSProperties}
              >
                <Button asChild size="lg">
                  <Link href="/learn">
                    Browse learning paths <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="#grading">See how grading works</Link>
                </Button>
              </div>
            </div>
            <SkillMap className="m-enter mx-auto w-full max-w-md lg:max-w-none" />
          </div>

          <div className="m-enter mt-16 sm:mt-20" style={{ "--d": 5 } as React.CSSProperties}>
            <ProblemPreview />
          </div>
        </div>
      </section>

      <Section
        id="path"
        tone="muted"
        title="The first learning path"
        lead="Three courses in order. Each one ends with problems at easy, medium and hard levels."
      >
        <ol className="grid gap-4 md:grid-cols-3">
          {path.map((item) => (
            <li
              key={item.title}
              className="flex flex-col rounded-xl border border-border bg-card p-6"
            >
              <span className="font-mono text-sm text-primary">{item.step}</span>
              <h3 className="mt-6 text-2xl font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-2 text-muted-foreground">{item.text}</p>
              <ul className="mt-6 flex flex-wrap gap-2 border-t border-border pt-5">
                {item.topics.map((topic) => (
                  <li
                    key={topic}
                    className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="grading"
        title="Grading that cannot be faked"
        lead="Run checks your code against sample tests in the browser and earns nothing. Submit sends it to a locked-down sandbox."
      >
        <GradingDiagram />
      </Section>

      <Section
        id="later"
        tone="muted"
        title="Teams, hackathons and hiring come next"
        lead="Planned for the releases after the first one, in this order."
      >
        <ul className="grid gap-4 sm:grid-cols-2">
          {later.map(({ Icon, title, text }, index) => (
            <li key={title} className="flex gap-5 rounded-xl border border-border bg-card p-6">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-xs text-muted-foreground">Phase {index + 2}</p>
                <h3 className="mt-1 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="faq" title="Questions about the launch">
        <div className="max-w-3xl divide-y divide-border border-y border-border">
          {faq.map((item) => (
            <details key={item.q} className="group py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-md py-3 font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="text-xl leading-none text-muted-foreground transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="pb-5 text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </Section>

      {/* Close: the name set wide. */}
      <section aria-labelledby="close-title" className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-24 sm:px-6 sm:py-32">
          <h2
            id="close-title"
            className="text-[clamp(3.5rem,14vw,11rem)] leading-[0.9] font-semibold tracking-[-0.04em] text-foreground"
          >
            {siteConfig.name}
          </h2>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <p className="max-w-md text-lg text-muted-foreground">
              Learn the skill, prove it with checked work, then get found for it.
            </p>
            <Button asChild size="lg" variant="outline">
              <Link href="/learn">Browse learning paths</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

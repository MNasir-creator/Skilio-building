import { ArrowRight, BadgeCheck, Code2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";

const firstPath = [
  { step: "01", title: "Python", text: "Syntax, data types, functions and problem solving." },
  { step: "02", title: "NumPy", text: "Arrays, vectorised maths and broadcasting." },
  { step: "03", title: "Pandas", text: "Cleaning, joining and analysing real tables." },
] as const;

const pillars = [
  {
    Icon: Code2,
    title: "Learn and practise",
    text: "Short lessons, quizzes and coding problems graded on our servers.",
  },
  {
    Icon: Users,
    title: "Build with a team",
    text: "Guided and real-world projects, reviewed by mentors against a rubric.",
  },
  {
    Icon: BadgeCheck,
    title: "Show verified work",
    text: "A portfolio that separates reviewed work from practice, for clients to find.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 py-16 sm:px-6 sm:py-24">
      <section aria-labelledby="hero-title" className="flex max-w-3xl flex-col gap-6">
        <Badge variant="outline">In development · not open yet</Badge>
        <h1
          id="hero-title"
          className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
        >
          Learn by doing.{" "}
          <span className="block text-muted-foreground">Prove it with verified work.</span>
        </h1>
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
          {siteConfig.name} is a place to learn data science and other in-demand technical skills,
          solve real problems, build projects with a team and get hired for what you can show.
        </p>
      </section>

      <section aria-labelledby="path-title" className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 id="path-title" className="text-xl font-semibold tracking-tight">
            The first learning path
          </h2>
          <p className="text-sm text-muted-foreground">Planned for the first release.</p>
        </div>
        <ol className="grid gap-4 sm:grid-cols-3">
          {firstPath.map((item, index) => (
            <li key={item.title} className="relative">
              <Card className="h-full">
                <CardHeader>
                  <span className="font-mono text-xs text-muted-foreground">{item.step}</span>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                  <CardDescription>{item.text}</CardDescription>
                </CardHeader>
              </Card>
              {index < firstPath.length - 1 ? (
                <ArrowRight
                  aria-hidden="true"
                  className="absolute top-1/2 -right-3.5 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-background text-muted-foreground sm:block"
                />
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="pillars-title" className="flex flex-col gap-6">
        <h2 id="pillars-title" className="text-xl font-semibold tracking-tight">
          How it will work
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {pillars.map(({ Icon, title, text }) => (
            <Card key={title}>
              <CardHeader>
                <div className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-4.5" aria-hidden="true" />
                </div>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">{text}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

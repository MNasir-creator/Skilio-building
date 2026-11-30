import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CourseTabs } from "@/components/courses/course-tabs";
import { Badge } from "@/components/ui/badge";
import { tutorialCourses } from "@/config/courses";
import { getTutorialSummaries } from "@/server/tutorials";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const summaries = await getTutorialSummaries();

  return (
    <>
      <CourseTabs />
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="mb-10 flex max-w-2xl flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-balance">Courses</h1>
          <p className="text-lg text-muted-foreground">
            Short pages with examples you can copy, and a quick check at the end of each page. Read
            them in order or jump to the topic you need.
          </p>
        </header>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {tutorialCourses.map((c) => {
            const s = summaries.get(c.slug);
            const href = s?.firstSlug ? `/courses/${c.slug}/${s.firstSlug}` : `/courses/${c.slug}`;
            return (
              <li key={c.slug} className={`accent-${c.accent}`}>
                <Link
                  href={href}
                  className="m-lift group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="h-1.5 bg-[var(--course)]" aria-hidden="true" />
                  <span className="flex flex-1 flex-col gap-3 p-6">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-3xl font-semibold tracking-tight">{c.short}</span>
                      {s?.isSample ? <Badge variant="sample">Sample</Badge> : null}
                    </span>
                    <span className="text-muted-foreground">{c.blurb}</span>
                    <span className="mt-auto flex items-center justify-between pt-4 text-sm">
                      <span className="font-mono text-xs text-muted-foreground">
                        {s ? `${s.pages} pages` : "Coming soon"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-primary">
                        Start learning
                        <ArrowRight
                          className="size-4 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

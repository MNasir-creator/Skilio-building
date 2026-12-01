import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CourseTabs } from "@/components/courses/course-tabs";
import { CourseCover } from "@/components/learn/course-cover";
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
          <h1 className="text-4xl font-bold text-balance sm:text-5xl">Courses</h1>
          <p className="text-lg text-muted-foreground">
            Short pages with examples you can copy, and a quick check at the end of each page. Read
            them in order or jump to the topic you need.
          </p>
        </header>
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {tutorialCourses.map((c) => {
            const s = summaries.get(c.slug);
            const href = s?.firstSlug ? `/courses/${c.slug}/${s.firstSlug}` : `/courses/${c.slug}`;
            return (
              <li key={c.slug}>
                <Link
                  href={href}
                  className="group flex h-full flex-col gap-3 rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background focus-visible:outline-none"
                >
                  <span className="relative block aspect-[16/9] overflow-hidden rounded-2xl border border-border">
                    <CourseCover
                      slug={c.slug}
                      className="transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                    <span className="absolute bottom-3 left-3 flex size-14 items-center justify-center rounded-2xl bg-white p-2.5 shadow-md">
                      <Image
                        src={c.logo}
                        alt=""
                        width={40}
                        height={40}
                        unoptimized
                        className="size-full object-contain"
                      />
                    </span>
                  </span>
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-display text-2xl font-bold group-hover:text-primary">
                      {c.short}
                    </span>
                    {s?.isSample ? <Badge variant="sample">Sample</Badge> : null}
                  </span>
                  <span className="text-muted-foreground">{c.blurb}</span>
                  <span className="mt-auto flex items-center justify-between gap-2 pt-1 text-sm">
                    <span className="text-muted-foreground">
                      {s ? `${s.pages} pages` : "Coming soon"}
                    </span>
                    <span className="font-semibold">Free</span>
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

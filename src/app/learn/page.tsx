import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CourseCover } from "@/components/learn/course-cover";
import { ProgressBar } from "@/components/learn/progress-bar";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { coverImageFor } from "@/config/courses";
import { careerTracks } from "@/config/tracks";
import { buildTrackTree, type TrackTreeNode } from "@/lib/tracks";
import { getSessionUser } from "@/server/auth";
import { getCompletedLessonIds, listPublishedPaths, progressOf } from "@/server/content";

export const metadata: Metadata = { title: "Learning paths" };

export default async function LearnPage() {
  const [user, paths] = await Promise.all([getSessionUser(), listPublishedPaths()]);
  const completed = user ? await getCompletedLessonIds() : new Set<string>();

  return (
    <>
      <header className="mb-10 flex max-w-2xl flex-col gap-3">
        <h1 className="text-4xl font-bold text-balance sm:text-5xl">Learning paths</h1>
        <p className="text-lg text-muted-foreground">
          Each path is a set of courses in order. Read a lesson, pass its quiz, and your progress is
          saved.
        </p>
      </header>

      <section aria-labelledby="career-tracks" className="mb-14 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 id="career-tracks" className="scroll-mt-24 text-2xl font-bold">
            Career tracks
          </h2>
          <p className="max-w-2xl text-muted-foreground">
            Pick a career and see every course it needs as a tree, from the first step to the last.
          </p>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {careerTracks.map((track) => {
            const tree = buildTrackTree(track, paths, completed);
            const titles = [tree.root, ...flatten(tree.root.children)].map((n) => n.title);
            return (
              <li key={track.slug}>
                <Link
                  href={`/learn/tracks/${track.slug}`}
                  className="m-lift group flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-2xl font-bold group-hover:text-primary">{track.title}</h3>
                    <Badge variant="outline">{tree.courses} courses</Badge>
                  </div>
                  <p className="text-muted-foreground">{track.summary}</p>
                  <span className="flex flex-wrap gap-1.5">
                    {titles.map((title) => (
                      <span
                        key={title}
                        className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground"
                      >
                        {title}
                      </span>
                    ))}
                  </span>
                  <div className="mt-auto flex flex-col gap-4">
                    {user && tree.total > 0 ? (
                      <ProgressBar done={tree.done} total={tree.total} label="Your progress" />
                    ) : null}
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      See the course tree
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <h2 className="mb-5 text-2xl font-bold">All learning paths</h2>
      {paths.length === 0 ? (
        <EmptyState title="No paths are published yet" description="Check back soon." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {paths.map((p) => {
            const progress = progressOf(p.lessonIds, completed);
            const cover = coverImageFor(p.slug);
            return (
              <li key={p.id}>
                <Link
                  href={`/learn/${p.slug}`}
                  className="m-lift group flex h-full flex-col gap-5 overflow-hidden rounded-2xl border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="block aspect-[5/2] overflow-hidden border-b border-border bg-stage">
                    {cover ? (
                      <Image
                        src={cover}
                        alt=""
                        width={1280}
                        height={517}
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    ) : (
                      <CourseCover slug={p.slug} />
                    )}
                  </span>
                  <div className="flex items-start justify-between gap-3 px-6">
                    <h3 className="text-2xl font-bold">{p.title}</h3>
                    {p.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                  </div>
                  <p className="px-6 text-muted-foreground">{p.summary}</p>
                  <div className="mt-auto flex flex-col gap-4 px-6 pb-6">
                    {user ? (
                      <ProgressBar
                        done={progress.done}
                        total={progress.total}
                        label="Your progress"
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {progress.total} lessons published
                      </p>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      {progress.done > 0 ? "Continue the path" : "Open the path"}
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function flatten(nodes: TrackTreeNode[]): TrackTreeNode[] {
  return nodes.flatMap((n) => [n, ...flatten(n.children)]);
}

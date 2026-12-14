import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProgressBar } from "@/components/learn/progress-bar";
import { TrackTree } from "@/components/learn/track-tree";
import { EmptyState } from "@/components/states/empty-state";
import { findCareerTrack } from "@/config/tracks";
import { buildTrackTree } from "@/lib/tracks";
import { getSessionUser } from "@/server/auth";
import { getCompletedLessonIds, listPublishedPaths } from "@/server/content";

export async function generateMetadata({
  params,
}: PageProps<"/learn/tracks/[track]">): Promise<Metadata> {
  const { track } = await params;
  const found = findCareerTrack(track);
  return found
    ? { title: `${found.title} career track`, description: found.summary }
    : { title: "Career track" };
}

export default async function TrackPage({ params }: PageProps<"/learn/tracks/[track]">) {
  const { track: slug } = await params;
  const track = findCareerTrack(slug);
  if (!track) notFound();

  const [user, paths] = await Promise.all([getSessionUser(), listPublishedPaths()]);
  const completed = user ? await getCompletedLessonIds() : new Set<string>();
  const tree = buildTrackTree(track, paths, completed);

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <Link href="/learn#career-tracks" className="m-link hover:text-foreground">
          Learning paths
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{track.title}</span>
      </nav>

      <header className="mb-10 grid gap-6 md:grid-cols-[1fr_20rem] md:items-end">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">Career track</p>
          <h1 className="text-4xl font-bold text-balance">{track.title}</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">{track.summary}</p>
          <p className="max-w-2xl text-muted-foreground">
            <span className="font-semibold text-foreground">When you finish: </span>
            {track.outcome}
          </p>
        </div>
        {user ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
            <ProgressBar done={tree.done} total={tree.total} label="Track progress" />
            {tree.next ? (
              <Link
                href={`/learn/${tree.next.path}`}
                className="m-link w-fit text-sm font-medium text-primary"
              >
                Next: {tree.next.title}
              </Link>
            ) : tree.total > 0 && tree.done >= tree.total ? (
              <p className="text-sm font-medium text-primary">Track complete. Well done.</p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            <Link
              href={`/sign-in?next=/learn/tracks/${track.slug}`}
              className="m-link font-medium text-primary"
            >
              Sign in
            </Link>{" "}
            to see your progress on every course.
          </p>
        )}
      </header>

      <section aria-labelledby="track-tree-heading" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="track-tree-heading" className="text-2xl font-bold">
            {tree.courses} courses, one tree
          </h2>
          <p className="max-w-2xl text-muted-foreground">
            Start at the top. Each course builds on the one it branches from; side branches can be
            taken in any order.
          </p>
        </div>
        {paths.length === 0 ? (
          <EmptyState title="The courses are not published yet" description="Check back soon." />
        ) : (
          <TrackTree root={tree.root} label={`${track.title} courses`} signedIn={Boolean(user)} />
        )}
      </section>
    </>
  );
}

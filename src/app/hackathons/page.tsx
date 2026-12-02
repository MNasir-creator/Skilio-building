import type { Metadata } from "next";
import Link from "next/link";
import { SitePhoto } from "@/components/marketing/site-photo";
import { photos } from "@/config/photos";
import { Building2, Trophy } from "lucide-react";
import { PhaseBadge, formatWhen } from "@/components/hackathons/hackathon-bits";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { hackathonPhase } from "@/lib/validation/hackathons";
import { getOwnProfile, getSessionUser } from "@/server/auth";
import { canCreateHackathons, listHackathons } from "@/server/hackathons";

export const metadata: Metadata = {
  title: "Hackathons",
  description: "Team up, build against the clock and get judged on a public rubric.",
};

export default async function HackathonsPage() {
  // Read the session first: it makes the page per-request and skips profile
  // lookups for signed-out visitors (and when Supabase is not configured).
  const user = await getSessionUser();
  const [events, profile, organizer] = await Promise.all([
    listHackathons(),
    user ? getOwnProfile() : null,
    user ? canCreateHackathons() : false,
  ]);
  const tz = profile?.timezone ?? "UTC";
  const now = new Date();
  const withPhase = events.map((h) => ({ ...h, phase: hackathonPhase(h, now) }));
  const live = withPhase.filter((h) => h.phase !== "results" && h.phase !== "cancelled");
  const past = withPhase.filter((h) => h.phase === "results");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-2xl flex-col gap-3">
          <h1 className="text-4xl font-bold text-balance">Hackathons</h1>
          <p className="text-lg text-muted-foreground">
            Register alone or with your team, ship before the deadline, and get scored by assigned
            judges on a published rubric. Top places win event medals.
          </p>
        </div>
        {organizer ? (
          <Button asChild variant="outline">
            <Link href="/organize">
              <Building2 className="size-4" aria-hidden="true" /> Organise a hackathon
            </Link>
          </Button>
        ) : null}
      </header>

      <SitePhoto
        photo={photos.hackathon}
        sizes="(min-width: 1152px) 1104px, 100vw"
        priority
        className="mb-12 aspect-[21/9]"
      />

      <section aria-labelledby="live-title" className="mb-12 flex flex-col gap-4">
        <h2 id="live-title" className="text-lg font-semibold">
          Open and upcoming
        </h2>
        {live.length === 0 ? (
          <EmptyState
            icon={<Trophy className="size-5" aria-hidden="true" />}
            title="No hackathons open right now"
            description="New events appear here once an admin approves them."
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {live.map((h) => (
              <li key={h.id}>
                <Link
                  href={`/hackathons/${h.slug}`}
                  className="m-lift flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <PhaseBadge phase={h.phase} />
                    {h.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                  </span>
                  <span className="text-lg font-semibold">{h.title}</span>
                  <span className="text-sm text-muted-foreground">by {h.organizer_name}</span>
                  {h.summary ? (
                    <span className="line-clamp-2 text-sm text-muted-foreground">{h.summary}</span>
                  ) : null}
                  <span className="mt-auto text-sm">
                    Deadline{" "}
                    <time dateTime={h.submission_deadline} className="font-medium tabular-nums">
                      {formatWhen(h.submission_deadline, tz)}
                    </time>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 ? (
        <section aria-labelledby="past-title" className="flex flex-col gap-4">
          <h2 id="past-title" className="text-lg font-semibold">
            Results
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {past.map((h) => (
              <li key={h.id}>
                <Link
                  href={`/hackathons/${h.slug}#results`}
                  className="flex flex-wrap items-center gap-3 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none"
                >
                  <span className="font-medium">{h.title}</span>
                  {h.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                  <span className="ml-auto text-sm text-muted-foreground">{h.organizer_name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

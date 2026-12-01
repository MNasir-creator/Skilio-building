import type { Metadata } from "next";
import Link from "next/link";
import { Gavel } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { PhaseBadge, formatWhen } from "@/components/hackathons/hackathon-bits";
import { EmptyState } from "@/components/states/empty-state";
import { hackathonPhase } from "@/lib/validation/hackathons";
import { requireOnboardedUser } from "@/server/auth";
import { listJudgedHackathons } from "@/server/hackathons";

export const metadata: Metadata = { title: "Judging" };

export default async function JudgePage() {
  const { user, profile } = await requireOnboardedUser("/judge");
  const events = await listJudgedHackathons(user.id);
  return (
    <>
      <PageHeader
        title="Judging"
        description="Hackathons you were asked to judge. Entries open for scoring once the submission deadline passes. Your scores are private to you and the organizer."
      />
      {events.length === 0 ? (
        <EmptyState
          icon={<Gavel className="size-5" aria-hidden="true" />}
          title="No events to judge"
          description="An organizer adds you as a judge by your username. You need the judge role from an admin first."
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {events.map((h) => (
            <li key={h.id}>
              <Link
                href={`/judge/${h.id}`}
                className="flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none sm:flex-row sm:items-center sm:gap-4"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-medium">{h.title}</span>
                  <span className="text-sm text-muted-foreground">
                    Deadline {formatWhen(h.submission_deadline, profile.timezone)}
                  </span>
                </span>
                <PhaseBadge phase={hackathonPhase(h)} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

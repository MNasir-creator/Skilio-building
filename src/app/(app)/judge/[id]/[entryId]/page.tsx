import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { formatWhen } from "@/components/hackathons/hackathon-bits";
import { ScoreForm } from "@/components/hackathons/hackathon-forms";
import { requireOnboardedUser } from "@/server/auth";
import { getJudgeContext, getJudgeQueue, getMyScores } from "@/server/hackathons";

export const metadata: Metadata = { title: "Score entry" };

export default async function ScoreEntryPage({ params }: PageProps<"/judge/[id]/[entryId]">) {
  const { id, entryId } = await params;
  const { user, profile } = await requireOnboardedUser(`/judge/${id}/${entryId}`);
  const ctx = await getJudgeContext(user.id, id);
  if (!ctx) notFound();
  // The queue only holds entries this judge may score (after the deadline, no conflict).
  const entry = (await getJudgeQueue(user.id, id)).find((e) => e.entry_id === entryId);
  if (!entry) notFound();
  const saved = await getMyScores(entry.entry_id);
  const locked = ctx.hackathon.status !== "published";

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href={`/judge/${id}`} className="m-link hover:text-foreground">
          {ctx.hackathon.title}
        </Link>
      </nav>
      <PageHeader
        title={entry.entrant}
        description={`Submitted ${formatWhen(entry.submitted_at, profile.timezone)}`}
      />
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap gap-4 text-sm">
          <a
            href={entry.repo_url}
            className="m-link inline-flex items-center gap-1 text-primary"
            rel="noopener noreferrer nofollow"
            target="_blank"
          >
            Repository <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
          {entry.demo_url ? (
            <a
              href={entry.demo_url}
              className="m-link inline-flex items-center gap-1 text-primary"
              rel="noopener noreferrer nofollow"
              target="_blank"
            >
              Demo <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
        {entry.description ? (
          <p className="text-sm whitespace-pre-line">{entry.description}</p>
        ) : null}
      </div>
      {locked ? (
        <p className="text-muted-foreground">Results are published, so scores are locked.</p>
      ) : (
        <ScoreForm
          hackathonId={id}
          entryId={entry.entry_id}
          criteria={ctx.criteria}
          saved={saved}
        />
      )}
    </div>
  );
}

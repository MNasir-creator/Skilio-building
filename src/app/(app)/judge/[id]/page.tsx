import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, Clock } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { FormMessage } from "@/components/forms/form-message";
import { formatWhen } from "@/components/hackathons/hackathon-bits";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { isPastDeadline } from "@/lib/validation/hackathons";
import { requireOnboardedUser } from "@/server/auth";
import { getJudgeContext, getJudgeQueue } from "@/server/hackathons";

export const metadata: Metadata = { title: "Judge entries" };

export default async function JudgeEventPage({ params, searchParams }: PageProps<"/judge/[id]">) {
  const { id } = await params;
  const { saved } = await searchParams;
  const { user, profile } = await requireOnboardedUser(`/judge/${id}`);
  const ctx = await getJudgeContext(user.id, id);
  if (!ctx) notFound();
  const h = ctx.hackathon;
  const open = isPastDeadline(h);
  const queue = open ? await getJudgeQueue(user.id, id) : [];
  const done = queue.filter((e) => e.scored).length;
  const locked = h.status !== "published";

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/judge" className="m-link hover:text-foreground">
          Judging
        </Link>
      </nav>
      <PageHeader
        title={h.title}
        description={
          open
            ? `${done} of ${queue.length} entries scored. Entries you are part of are left out.`
            : undefined
        }
      />
      {saved ? <FormMessage state={{ status: "success", message: "Scores saved." }} /> : null}
      {locked && h.status === "results_published" ? (
        <FormMessage
          state={{ status: "success", message: "Results are published. Scores are locked." }}
        />
      ) : null}
      {!open ? (
        <EmptyState
          icon={<Clock className="size-5" aria-hidden="true" />}
          title="Judging has not started"
          description={`Entries open for scoring after the deadline: ${formatWhen(h.submission_deadline, profile.timezone)}.`}
        />
      ) : queue.length === 0 ? (
        <EmptyState
          title="No entries to score"
          description="Nobody submitted an entry you can judge."
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {queue.map((e) => (
            <li key={e.entry_id}>
              <Link
                href={`/judge/${h.id}/${e.entry_id}`}
                className="flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none sm:flex-row sm:items-center sm:gap-4"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-medium">{e.entrant}</span>
                  <span className="line-clamp-1 text-sm text-muted-foreground">
                    {e.description || e.repo_url}
                  </span>
                </span>
                {e.scored ? (
                  <Badge variant="success">
                    <CircleCheck className="size-3.5" aria-hidden="true" /> Scored
                  </Badge>
                ) : (
                  <Badge variant="outline">To score</Badge>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

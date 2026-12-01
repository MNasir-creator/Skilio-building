import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { FormMessage } from "@/components/forms/form-message";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { requireReviewer } from "@/server/auth";
import { getReviewQueue } from "@/server/review";

export const metadata: Metadata = { title: "Review" };
const when = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export default async function ReviewQueuePage({ searchParams }: PageProps<"/review">) {
  const { user } = await requireReviewer();
  const [queue, params] = await Promise.all([getReviewQueue(user.id), searchParams]);
  return (
    <>
      <PageHeader
        title="Review"
        description="Projects waiting for a mentor. Your own work, your teams' work and anything you contributed to never appear here."
      />
      {params.done ? (
        <div className="mb-6">
          <FormMessage
            state={{ status: "success", message: "Review saved. The learner can see it now." }}
          />
        </div>
      ) : null}
      {queue.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="size-5" aria-hidden="true" />}
          title="Nothing to review"
          description="New submissions will appear here."
        />
      ) : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {queue.map((q) => (
            <li key={q.submission_id}>
              <Link
                href={`/review/${q.submission_id}`}
                className="flex flex-col gap-1 px-4 py-3 hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="flex flex-col">
                  <span className="font-medium">{q.project_title}</span>
                  <span className="text-sm text-muted-foreground">
                    {q.team_name ? `Team ${q.team_name}` : `@${q.submitter_username ?? "learner"}`}{" "}
                    · {when.format(new Date(q.created_at))}
                  </span>
                </span>
                <Badge variant="outline">
                  {q.project_kind === "guided" ? "Guided" : "Real-world"}
                </Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

import { CircleCheck, CircleX, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Criterion, SubmissionView } from "@/server/projects";

const when = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export function SubmissionCard({
  submission,
  rubric,
  teamName,
}: {
  submission: SubmissionView;
  rubric: Criterion[];
  teamName: string | null;
}) {
  const s = submission;
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-center gap-2">
        {s.status === "passed" ? (
          <Badge variant="success">
            <CircleCheck className="size-3.5" aria-hidden="true" /> Verified
          </Badge>
        ) : s.status === "failed" ? (
          <Badge variant="danger">
            <CircleX className="size-3.5" aria-hidden="true" /> Not passed yet
          </Badge>
        ) : (
          <Badge variant="secondary">
            <Clock className="size-3.5" aria-hidden="true" /> Waiting for review
          </Badge>
        )}
        <span className="text-sm text-muted-foreground">
          {teamName ? `Team ${teamName}` : "Solo"} · {when.format(new Date(s.created_at))}
          {s.score_percent !== null ? ` · ${s.score_percent}%` : ""}
        </span>
      </div>
      <a
        href={s.repo_url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="m-link w-fit font-mono text-xs break-all text-primary"
      >
        {s.repo_url}
      </a>
      {s.review ? (
        <div className="flex flex-col gap-3 border-t border-border pt-3">
          {s.review.comments ? (
            <p className="text-sm whitespace-pre-wrap">{s.review.comments}</p>
          ) : null}
          <dl className="grid gap-2 sm:grid-cols-2">
            {rubric.map((c) => {
              const score = s.review!.scores.find((x) => x.criterion_id === c.id);
              return (
                <div key={c.id} className="rounded-md bg-muted px-3 py-2 text-sm">
                  <dt className="flex justify-between gap-2">
                    <span>{c.title}</span>
                    <span className="font-mono tabular-nums">{score?.score ?? "–"}/4</span>
                  </dt>
                  {score?.comment ? (
                    <dd className="mt-1 text-xs text-muted-foreground">{score.comment}</dd>
                  ) : null}
                </div>
              );
            })}
          </dl>
        </div>
      ) : null}
    </li>
  );
}

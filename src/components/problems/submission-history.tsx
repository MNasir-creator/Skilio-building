import { History } from "lucide-react";
import { VerdictBadge } from "@/components/problems/status-badge";
import { VerdictResults } from "@/components/problems/test-results";
import { EmptyState } from "@/components/states/empty-state";
import type { SubmissionRow } from "@/server/problems";

const when = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

export function SubmissionHistory({
  submissions,
  signedIn,
}: {
  submissions: SubmissionRow[];
  signedIn: boolean;
}) {
  if (!signedIn) {
    return (
      <EmptyState
        icon={<History className="size-5" aria-hidden="true" />}
        title="Sign in to keep a history"
        description="Your submissions and their results are saved to your account. Only you can see them."
      />
    );
  }
  if (submissions.length === 0) {
    return (
      <EmptyState
        icon={<History className="size-5" aria-hidden="true" />}
        title="No submissions yet"
        description="When you submit, each attempt and its result is saved here. Only you can see them."
      />
    );
  }
  return (
    <ol className="flex flex-col gap-3">
      {submissions.map((s) => (
        <li key={s.id} className="rounded-lg border border-border">
          <details className="group">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-4 py-3 hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <VerdictBadge status={s.status} />
              <span className="text-sm">
                {s.passed ?? 0} / {s.total ?? 0} tests
              </span>
              <span className="ml-auto text-xs text-muted-foreground">
                <time dateTime={s.created_at}>{when.format(new Date(s.created_at))}</time>
              </span>
              <span className="sr-only">Show details</span>
            </summary>
            <div className="flex flex-col gap-4 border-t border-border p-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground">Code</span>
                <pre className="max-h-64 overflow-auto rounded-md bg-muted p-3 font-mono text-xs">
                  {s.code}
                </pre>
              </div>
              {Array.isArray(s.results) && s.results.length > 0 ? (
                <VerdictResults results={s.results} />
              ) : null}
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

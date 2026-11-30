import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, ShieldCheck } from "lucide-react";
import { DifficultyBadge } from "@/components/problems/difficulty-badge";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { getSolvedProblemIds, listProblems } from "@/server/problems";

export const metadata: Metadata = {
  title: "Problems",
  description: "Practice Python, NumPy and Pandas with problems graded on the server.",
};

export default async function ProblemsPage() {
  const [problems, solved] = await Promise.all([listProblems(), getSolvedProblemIds()]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-10 flex max-w-2xl flex-col gap-3">
        <h1 className="text-4xl font-semibold tracking-tight text-balance">Practice problems</h1>
        <p className="text-lg text-muted-foreground">
          Write a Python function, try it on the examples in your browser, then submit it.
          Submissions are checked on our server against hidden tests too.
        </p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
          Hidden tests never reach your browser, so a pass means the code really works.
        </p>
      </header>

      {problems.length === 0 ? (
        <EmptyState
          title="No problems yet"
          description="Problems will appear here once they are published."
        />
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {problems.map((p, i) => {
            const done = solved.has(p.id);
            return (
              <li key={p.id}>
                <Link
                  href={`/problems/${p.slug}`}
                  className="group flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none sm:flex-row sm:items-center sm:gap-5"
                >
                  <span className="hidden w-6 font-mono text-sm text-muted-foreground sm:block">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-medium group-hover:text-primary">{p.title}</span>
                      {p.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                    </span>
                    <span className="text-sm text-muted-foreground">{p.summary}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-xs text-muted-foreground">{p.topic}</span>
                    <DifficultyBadge difficulty={p.difficulty} />
                    <span className="flex w-20 justify-end">
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-success-foreground">
                          <CircleCheck className="size-4" aria-hidden="true" /> Solved
                        </span>
                      ) : null}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

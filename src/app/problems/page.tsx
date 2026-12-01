import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { ProblemList, type ProblemRow } from "@/components/problems/problem-list";
import { EmptyState } from "@/components/states/empty-state";
import { getSessionUser } from "@/server/auth";
import { getSolvedProblemIds, listProblems } from "@/server/problems";

export const metadata: Metadata = {
  title: "Problems",
  description: "Practice Python, NumPy and Pandas with problems graded on the server.",
};

export default async function ProblemsPage() {
  const [problems, solved, user] = await Promise.all([
    listProblems(),
    getSolvedProblemIds(),
    getSessionUser(),
  ]);
  const rows: ProblemRow[] = problems.map((p) => ({
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    topic: p.topic,
    difficulty: p.difficulty,
    isSample: p.is_sample,
    solved: solved.has(p.id),
  }));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-10 flex max-w-2xl flex-col gap-3">
        <h1 className="text-4xl font-bold text-balance sm:text-5xl">Practice problems</h1>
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
        <ProblemList rows={rows} signedIn={Boolean(user)} />
      )}
    </div>
  );
}

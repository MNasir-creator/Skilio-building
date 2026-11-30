import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/content/markdown";
import { DifficultyBadge } from "@/components/problems/difficulty-badge";
import { ProblemWorkspace } from "@/components/problems/problem-workspace";
import { SubmissionHistory } from "@/components/problems/submission-history";
import { Badge } from "@/components/ui/badge";
import { formatValue } from "@/lib/grading/values";
import { getOwnProfile, getSessionUser } from "@/server/auth";
import { getMyPremium } from "@/server/premium";
import { getCompareOptions, getOwnSubmissions, getProblem } from "@/server/problems";

// Submit runs the sandbox inside a Server Action on this page.
export const maxDuration = 60;

export async function generateMetadata({
  params,
}: PageProps<"/problems/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const problem = await getProblem(slug);
  return { title: problem?.title ?? "Problem" };
}

export default async function ProblemPage({ params }: PageProps<"/problems/[slug]">) {
  const { slug } = await params;
  const [problem, user] = await Promise.all([getProblem(slug), getSessionUser()]);
  if (!problem) notFound();

  const [profile, submissions, compare, premium] = await Promise.all([
    user ? getOwnProfile() : Promise.resolve(null),
    user ? getOwnSubmissions(problem.id) : Promise.resolve([]),
    getCompareOptions(problem.id),
    user ? getMyPremium() : Promise.resolve(null),
  ]);
  const here = `/problems/${problem.slug}`;
  const canSubmit = Boolean(user && profile?.onboarded_at);
  const signInHref = user
    ? `/onboarding?next=${encodeURIComponent(here)}`
    : `/sign-in?next=${encodeURIComponent(here)}`;

  const description = (
    <div className="flex flex-col gap-6">
      <Markdown source={problem.statement_md} />
      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Examples that Run checks</h2>
        <ol className="flex flex-col gap-2">
          {problem.samples.map((s, i) => (
            <li key={s.position} className="rounded-md bg-muted px-3 py-2 font-mono text-xs">
              <span className="text-muted-foreground">#{i + 1} </span>
              {problem.function_name}({s.args.map((a) => formatValue(a, 200)).join(", ")})
              <span className="text-muted-foreground"> → </span>
              <span className="whitespace-pre-wrap">{formatValue(s.expected, 300)}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="text-xs text-muted-foreground">
        Submit also runs hidden tests. Each test has a {problem.time_limit_ms / 1000}-second time
        limit and a memory limit, and your code has no internet access.
      </p>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/problems" className="m-link hover:text-foreground">
            Problems
          </Link>
          <span aria-hidden="true"> / </span>
          <span>{problem.topic}</span>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {problem.title}
          </h1>
          <DifficultyBadge difficulty={problem.difficulty} />
          {problem.is_sample ? <Badge variant="sample">Sample</Badge> : null}
        </div>
      </div>
      <ProblemWorkspace
        problem={{
          slug: problem.slug,
          title: problem.title,
          functionName: problem.function_name,
          starterCode: problem.starter_code,
          samples: problem.samples.map((s) => ({ args: s.args, expected: s.expected })),
          compare,
        }}
        canSubmit={canSubmit}
        signInHref={signInHref}
        description={description}
        history={<SubmissionHistory submissions={submissions} signedIn={Boolean(user)} />}
        historyCount={submissions.length}
        tutor={
          canSubmit ? { problemId: problem.id, premium: Boolean(premium?.isPremium) } : undefined
        }
      />
    </div>
  );
}

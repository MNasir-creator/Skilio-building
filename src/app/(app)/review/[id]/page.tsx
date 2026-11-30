import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { ReviewForm } from "@/components/review/review-form";
import { requireReviewer } from "@/server/auth";
import { getReviewTarget } from "@/server/review";

export const metadata: Metadata = { title: "Review a submission" };

export default async function ReviewPage({ params }: PageProps<"/review/[id]">) {
  const { id } = await params;
  const { user } = await requireReviewer(`/review/${id}`);
  // Conflicted or already-reviewed submissions are simply "not found" for this mentor.
  const target = await getReviewTarget(user.id, id);
  if (!target) notFound();
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/review" className="m-link hover:text-foreground">
            Review
          </Link>
        </nav>
        <h1 className="text-3xl font-semibold tracking-tight">{target.project_title}</h1>
        <p className="text-muted-foreground">
          {target.team_name
            ? `Team ${target.team_name}`
            : `@${target.submitter_username ?? "learner"}`}{" "}
          ·{" "}
          <Link href={`/projects/${target.project_slug}`} className="m-link text-primary">
            Project brief
          </Link>
        </p>
      </header>
      <section
        aria-labelledby="work-title"
        className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5"
      >
        <h2 id="work-title" className="font-semibold">
          The work
        </h2>
        <a
          href={target.repo_url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="m-link inline-flex w-fit items-center gap-1.5 font-mono text-sm break-all text-primary"
        >
          <ExternalLink className="size-4 shrink-0" aria-hidden="true" /> {target.repo_url}
        </a>
        {target.notes ? <p className="text-sm whitespace-pre-wrap">{target.notes}</p> : null}
        {target.contributions.length > 0 ? (
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-medium">Accepted contributions</h3>
            <ul className="text-sm text-muted-foreground">
              {target.contributions.map((c, i) => (
                <li key={i}>
                  @{c.username ?? "member"}: {c.title}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
      <ReviewForm submissionId={id} rubric={target.rubric} passPercent={target.pass_percent} />
    </article>
  );
}

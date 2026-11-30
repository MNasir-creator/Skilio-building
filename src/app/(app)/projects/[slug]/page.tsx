import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, Users } from "lucide-react";
import { Markdown } from "@/components/content/markdown";
import { SubmissionCard } from "@/components/projects/review-result";
import { SubmitProjectForm } from "@/components/projects/submit-project-form";
import { Badge } from "@/components/ui/badge";
import { requireOnboardedUser } from "@/server/auth";
import { getProject, getVerifiedProjectIds, getVisibleSubmissions } from "@/server/projects";
import { listMyTeams } from "@/server/teams";

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await getProject(slug))?.title ?? "Project" };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  await requireOnboardedUser(`/projects/${slug}`);
  const project = await getProject(slug);
  if (!project) notFound();
  const [submissions, teams, verified] = await Promise.all([
    getVisibleSubmissions(project.id),
    listMyTeams(),
    getVerifiedProjectIds(),
  ]);
  const teamNames = new Map(teams.map((t) => [t.id, t.name]));
  const managed = teams.filter((t) => t.role !== "member");
  const open = submissions.some(
    (s) => s.status === "submitted" && (project.team_allowed ? s.team_id : !s.team_id),
  );
  const isVerified = verified.has(project.id);
  const maxPoints = project.rubric.reduce((n, c) => n + 4 * c.weight, 0);

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/projects" className="m-link hover:text-foreground">
            Projects
          </Link>
        </nav>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{project.kind === "guided" ? "Guided" : "Real-world"}</Badge>
          {project.team_allowed ? (
            <Badge variant="secondary">
              <Users className="size-3.5" aria-hidden="true" /> Team project
            </Badge>
          ) : (
            <Badge variant="secondary">Solo project</Badge>
          )}
          {project.is_sample ? <Badge variant="sample">Sample</Badge> : null}
          {isVerified ? (
            <Badge variant="success">
              <CircleCheck className="size-3.5" aria-hidden="true" /> Verified for you
            </Badge>
          ) : null}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{project.title}</h1>
        <p className="text-lg text-muted-foreground">{project.summary}</p>
      </header>

      <Markdown source={project.brief_md} />

      {project.steps.length > 0 ? (
        <section aria-labelledby="steps-title" className="flex flex-col gap-4">
          <h2 id="steps-title" className="text-xl font-semibold tracking-tight">
            Steps
          </h2>
          <ol className="flex flex-col gap-3">
            {project.steps.map((s, i) => (
              <li key={s.id} className="flex gap-4 rounded-lg border border-border bg-card p-4">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-sm text-accent-foreground">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-medium">{s.title}</h3>
                  <Markdown source={s.body_md} className="text-sm" />
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <section aria-labelledby="rubric-title" className="flex flex-col gap-4">
        <h2 id="rubric-title" className="text-xl font-semibold tracking-tight">
          How it is reviewed
        </h2>
        <p className="text-sm text-muted-foreground">
          A mentor scores each part from 0 to 4. You pass with at least {project.pass_percent}% of
          the {maxPoints} points and no part scored 0. Mentors never review their own or their
          team&apos;s work.
        </p>
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {project.rubric.map((c) => (
            <li key={c.id} className="flex items-start justify-between gap-4 px-4 py-3">
              <div>
                <p className="font-medium">{c.title}</p>
                <p className="text-sm text-muted-foreground">{c.description}</p>
              </div>
              {c.weight > 1 ? (
                <span className="shrink-0 font-mono text-xs text-muted-foreground">
                  ×{c.weight}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="submit-title"
        className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
      >
        <h2 id="submit-title" className="text-xl font-semibold tracking-tight">
          Submit
        </h2>
        {isVerified ? (
          <p className="text-sm">This project is verified for you. Well done.</p>
        ) : open ? (
          <p className="text-sm text-muted-foreground">Your submission is waiting for a mentor.</p>
        ) : project.team_allowed && managed.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            This is a team project. Create or join a team, then the team&apos;s owner or a
            maintainer submits it.{" "}
            <Link href="/teams" className="m-link text-primary">
              Go to Teams
            </Link>
          </p>
        ) : (
          <SubmitProjectForm
            projectId={project.id}
            slug={project.slug}
            teamOnly={project.team_allowed}
            teams={managed.map((t) => ({ id: t.id, name: t.name }))}
          />
        )}
      </section>

      {submissions.length > 0 ? (
        <section aria-labelledby="history-title" className="flex flex-col gap-4">
          <h2 id="history-title" className="text-xl font-semibold tracking-tight">
            Submissions and reviews
          </h2>
          <ol className="flex flex-col gap-3">
            {submissions.map((s) => (
              <SubmissionCard
                key={s.id}
                submission={s}
                rubric={project.rubric}
                teamName={s.team_id ? (teamNames.get(s.team_id) ?? "your team") : null}
              />
            ))}
          </ol>
        </section>
      ) : null}
    </article>
  );
}

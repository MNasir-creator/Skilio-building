import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, Users } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { requireOnboardedUser } from "@/server/auth";
import { getVerifiedProjectIds, listProjects } from "@/server/projects";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  await requireOnboardedUser("/projects");
  const [projects, verified] = await Promise.all([listProjects(), getVerifiedProjectIds()]);
  return (
    <>
      <PageHeader
        title="Projects"
        description="Build something real, share the GitHub repository, and a mentor reviews it with the project's rubric. A pass makes it verified."
      />
      {projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Projects appear here once they are published."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                href={`/projects/${p.slug}`}
                className="m-lift flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{p.kind === "guided" ? "Guided" : "Real-world"}</Badge>
                  {p.team_allowed ? (
                    <Badge variant="secondary">
                      <Users className="size-3.5" aria-hidden="true" /> Team
                    </Badge>
                  ) : null}
                  {p.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                  {verified.has(p.id) ? (
                    <Badge variant="success">
                      <CircleCheck className="size-3.5" aria-hidden="true" /> Verified
                    </Badge>
                  ) : null}
                </span>
                <span className="text-lg font-semibold">{p.title}</span>
                <span className="text-sm text-muted-foreground">{p.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

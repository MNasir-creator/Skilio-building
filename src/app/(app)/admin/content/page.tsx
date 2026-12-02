import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Pencil } from "lucide-react";
import {
  NewCourseForm,
  NewLessonForm,
  NewModuleForm,
  NewPathForm,
} from "@/components/admin/create-forms";
import { BulkLessonStatus } from "@/components/admin/bulk-status";
import { ImportTutorials } from "@/components/admin/import-tutorials";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusToggle } from "@/components/admin/status-toggle";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { getContentTree } from "@/server/admin-content";

// "Update courses from content files" runs here and may take a while.
export const maxDuration = 300;

export const metadata: Metadata = { title: "Content" };

export default async function AdminContentPage() {
  const paths = await getContentTree();

  return (
    <>
      <PageHeader
        title="Content"
        description="Drafts are visible only here. Learners see a lesson once it, its course and its path are all published."
      />
      <div className="flex flex-col gap-8">
        <ImportTutorials />
        {paths.length === 0 ? (
          <EmptyState title="No learning paths yet" description="Add the first one below." />
        ) : null}

        {paths.map((path) => (
          <section
            key={path.id}
            aria-labelledby={`path-${path.id}`}
            className="rounded-xl border border-border bg-card"
          >
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id={`path-${path.id}`} className="text-xl font-semibold tracking-tight">
                    {path.title}
                  </h2>
                  <StatusBadge status={path.status} />
                  {path.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                </div>
                <p className="font-mono text-xs text-muted-foreground">/learn/{path.slug}</p>
              </div>
              <StatusToggle kind="path" id={path.id} status={path.status} label={path.title} />
            </header>

            <div className="flex flex-col gap-6 p-5">
              {path.courses.map((course) => (
                <div
                  key={course.id}
                  className="flex flex-col gap-4 rounded-lg border border-border p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{course.title}</h3>
                      <StatusBadge status={course.status} />
                      {course.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                    </div>
                    <StatusToggle
                      kind="course"
                      id={course.id}
                      status={course.status}
                      label={course.title}
                    />
                  </div>
                  <BulkLessonStatus courseId={course.id} courseTitle={course.title} />

                  {course.modules.map((mod) => (
                    <div key={mod.id} className="flex flex-col gap-2">
                      <h4 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        {mod.title}
                      </h4>
                      {mod.lessons.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No lessons in this module yet.
                        </p>
                      ) : (
                        <ul className="divide-y divide-border rounded-lg border border-border">
                          {mod.lessons.map((lesson) => (
                            <li
                              key={lesson.id}
                              className="flex flex-wrap items-center gap-3 px-3 py-2.5"
                            >
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <span className="font-medium">{lesson.title}</span>
                                <StatusBadge status={lesson.status} />
                                {lesson.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                              </div>
                              <Link
                                href={`/admin/content/lessons/${lesson.id}`}
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-sm text-primary hover:bg-accent"
                                aria-label={`Edit lesson ${lesson.title}`}
                              >
                                <Pencil className="size-3.5" aria-hidden="true" /> Edit
                              </Link>
                              {lesson.status === "published" ? (
                                <Link
                                  href={`/learn/lesson/${lesson.slug}`}
                                  className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-sm text-muted-foreground hover:bg-accent"
                                  aria-label={`View lesson ${lesson.title} as a learner`}
                                >
                                  <ExternalLink className="size-3.5" aria-hidden="true" /> View
                                </Link>
                              ) : null}
                              <StatusToggle
                                kind="lesson"
                                id={lesson.id}
                                status={lesson.status}
                                label={lesson.title}
                              />
                            </li>
                          ))}
                        </ul>
                      )}
                      <NewLessonForm moduleId={mod.id} />
                    </div>
                  ))}
                  <NewModuleForm courseId={course.id} />
                </div>
              ))}
              <NewCourseForm pathId={path.id} />
            </div>
          </section>
        ))}

        <NewPathForm />
      </div>
    </>
  );
}

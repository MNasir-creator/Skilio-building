# Skilio front end (all files in one)

Every front-end source file of Skilio in one document: pages and layouts (`src/app`), components (`src/components`), shared browser code (`src/lib`), settings (`src/config`) and styles. Server-only code (`src/server`, API routes) is not included.

Built with Next.js 16, React 19, TypeScript and Tailwind CSS 4. 212 files.

## Contents

- `src/app/(app)/admin/certificates/page.tsx`
- `src/app/(app)/admin/content/lessons/[id]/page.tsx`
- `src/app/(app)/admin/content/page.tsx`
- `src/app/(app)/admin/game/page.tsx`
- `src/app/(app)/admin/leads/page.tsx`
- `src/app/(app)/admin/moderation/page.tsx`
- `src/app/(app)/admin/page.tsx`
- `src/app/(app)/certificates/page.tsx`
- `src/app/(app)/checkout/test/[sessionId]/page.tsx`
- `src/app/(app)/community/page.tsx`
- `src/app/(app)/dashboard/page.tsx`
- `src/app/(app)/get-hired/page.tsx`
- `src/app/(app)/judge/[id]/[entryId]/page.tsx`
- `src/app/(app)/judge/[id]/page.tsx`
- `src/app/(app)/judge/page.tsx`
- `src/app/(app)/layout.tsx`
- `src/app/(app)/leaderboard/page.tsx`
- `src/app/(app)/leads/page.tsx`
- `src/app/(app)/messages/[id]/page.tsx`
- `src/app/(app)/messages/page.tsx`
- `src/app/(app)/notifications/page.tsx`
- `src/app/(app)/organize/[id]/page.tsx`
- `src/app/(app)/organize/new/page.tsx`
- `src/app/(app)/organize/page.tsx`
- `src/app/(app)/people/[username]/page.tsx`
- `src/app/(app)/projects/[slug]/page.tsx`
- `src/app/(app)/projects/page.tsx`
- `src/app/(app)/requests/[id]/page.tsx`
- `src/app/(app)/requests/page.tsx`
- `src/app/(app)/review/[id]/page.tsx`
- `src/app/(app)/review/page.tsx`
- `src/app/(app)/settings/billing/page.tsx`
- `src/app/(app)/settings/company/page.tsx`
- `src/app/(app)/settings/layout.tsx`
- `src/app/(app)/settings/portfolio/page.tsx`
- `src/app/(app)/settings/privacy/page.tsx`
- `src/app/(app)/settings/profile/page.tsx`
- `src/app/(app)/talent/page.tsx`
- `src/app/(app)/teams/[id]/page.tsx`
- `src/app/(app)/teams/join/[token]/page.tsx`
- `src/app/(app)/teams/page.tsx`
- `src/app/(auth)/forgot-password/page.tsx`
- `src/app/(auth)/layout.tsx`
- `src/app/(auth)/reset-password/page.tsx`
- `src/app/(auth)/sign-in/page.tsx`
- `src/app/(auth)/sign-up/page.tsx`
- `src/app/courses/[course]/[lesson]/page.tsx`
- `src/app/courses/[course]/page.tsx`
- `src/app/courses/layout.tsx`
- `src/app/courses/page.tsx`
- `src/app/credits/page.tsx`
- `src/app/error.tsx`
- `src/app/globals.css`
- `src/app/hackathons/[slug]/page.tsx`
- `src/app/hackathons/layout.tsx`
- `src/app/hackathons/page.tsx`
- `src/app/hire/layout.tsx`
- `src/app/hire/needs/page.tsx`
- `src/app/hire/page.tsx`
- `src/app/hire/requests/[id]/page.tsx`
- `src/app/hire/requests/page.tsx`
- `src/app/hire/talent/[username]/page.tsx`
- `src/app/layout.tsx`
- `src/app/learn/[path]/page.tsx`
- `src/app/learn/layout.tsx`
- `src/app/learn/lesson/[slug]/page.tsx`
- `src/app/learn/page.tsx`
- `src/app/loading.tsx`
- `src/app/not-found.tsx`
- `src/app/onboarding/page.tsx`
- `src/app/page.tsx`
- `src/app/premium/layout.tsx`
- `src/app/premium/page.tsx`
- `src/app/problems/[slug]/page.tsx`
- `src/app/problems/layout.tsx`
- `src/app/problems/page.tsx`
- `src/app/remove-my-data/page.tsx`
- `src/app/styleguide/page.tsx`
- `src/app/u/[username]/page.tsx`
- `src/app/u/layout.tsx`
- `src/app/verify/[code]/page.tsx`
- `src/app/verify/layout.tsx`
- `src/app/verify/page.tsx`
- `src/components/admin/bulk-status.tsx`
- `src/components/admin/create-forms.tsx`
- `src/components/admin/game-setting-form.tsx`
- `src/components/admin/import-tutorials.tsx`
- `src/components/admin/lesson-editor.tsx`
- `src/components/admin/question-editor.tsx`
- `src/components/admin/status-badge.tsx`
- `src/components/admin/status-toggle.tsx`
- `src/components/app/app-nav.tsx`
- `src/components/app/page-header.tsx`
- `src/components/app/privacy-form.tsx`
- `src/components/app/profile-form.tsx`
- `src/components/app/role-toggle.tsx`
- `src/components/app/settings-nav.tsx`
- `src/components/app/timezone-form.tsx`
- `src/components/auth/audience-switch.tsx`
- `src/components/auth/auth-card.tsx`
- `src/components/auth/forgot-password-form.tsx`
- `src/components/auth/google-button.tsx`
- `src/components/auth/onboarding-form.tsx`
- `src/components/auth/reset-password-form.tsx`
- `src/components/auth/sign-in-form.tsx`
- `src/components/auth/sign-up-form.tsx`
- `src/components/calls/call-button.tsx`
- `src/components/calls/call-provider.tsx`
- `src/components/calls/call-root.tsx`
- `src/components/calls/call-screen.tsx`
- `src/components/calls/hire-chat.tsx`
- `src/components/calls/hire-conversation.tsx`
- `src/components/chat/chat-thread.tsx`
- `src/components/community/avatar.tsx`
- `src/components/community/community-forms.tsx`
- `src/components/community/team-invite-form.tsx`
- `src/components/content/code-block.tsx`
- `src/components/content/inline-code.tsx`
- `src/components/content/markdown.tsx`
- `src/components/content/try-it.tsx`
- `src/components/courses/course-sidebar.tsx`
- `src/components/courses/course-tabs.tsx`
- `src/components/courses/prev-next.tsx`
- `src/components/forms/field.tsx`
- `src/components/forms/form-message.tsx`
- `src/components/forms/form-state.ts`
- `src/components/forms/submit-button.tsx`
- `src/components/game/level-card.tsx`
- `src/components/game/medals.tsx`
- `src/components/game/meter.tsx`
- `src/components/game/recent-xp.tsx`
- `src/components/game/skill-levels.tsx`
- `src/components/game/streak-card.tsx`
- `src/components/hackathons/hackathon-bits.tsx`
- `src/components/hackathons/hackathon-forms.tsx`
- `src/components/hire/hiring-needs-form.tsx`
- `src/components/hire/portal-nav.tsx`
- `src/components/hire/talent-card.tsx`
- `src/components/layout/header-account.tsx`
- `src/components/layout/logo.tsx`
- `src/components/layout/mobile-menu.tsx`
- `src/components/layout/site-footer.tsx`
- `src/components/layout/site-header.tsx`
- `src/components/layout/skip-link.tsx`
- `src/components/leads/lead-forms.tsx`
- `src/components/learn/complete-lesson.tsx`
- `src/components/learn/course-cover.tsx`
- `src/components/learn/progress-bar.tsx`
- `src/components/learn/quiz-form.tsx`
- `src/components/marketing/growth-field.tsx`
- `src/components/marketing/section.tsx`
- `src/components/marketing/site-photo.tsx`
- `src/components/portfolio/mark-all-read.tsx`
- `src/components/portfolio/moderation-button.tsx`
- `src/components/portfolio/portfolio-forms.tsx`
- `src/components/portfolio/stars.tsx`
- `src/components/premium/premium-forms.tsx`
- `src/components/premium/revoke-certificate-form.tsx`
- `src/components/premium/tutor-panel.tsx`
- `src/components/problems/code-editor.tsx`
- `src/components/problems/difficulty-badge.tsx`
- `src/components/problems/explanation-panel.tsx`
- `src/components/problems/problem-list.tsx`
- `src/components/problems/problem-workspace.tsx`
- `src/components/problems/status-badge.tsx`
- `src/components/problems/submission-history.tsx`
- `src/components/problems/test-results.tsx`
- `src/components/problems/use-python-runner.ts`
- `src/components/projects/review-result.tsx`
- `src/components/projects/submit-project-form.tsx`
- `src/components/review/review-form.tsx`
- `src/components/states/empty-state.tsx`
- `src/components/states/error-state.tsx`
- `src/components/states/loading-state.tsx`
- `src/components/teams/action-button.tsx`
- `src/components/teams/team-chat.tsx`
- `src/components/teams/team-forms.tsx`
- `src/components/teams/tier-badge.tsx`
- `src/components/theme/theme-toggle.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/input.tsx`
- `src/components/ui/skeleton.tsx`
- `src/config/courses.ts`
- `src/config/photos.ts`
- `src/config/runtime.ts`
- `src/config/site.ts`
- `src/lib/age.ts`
- `src/lib/content-sync.ts`
- `src/lib/env.ts`
- `src/lib/game.ts`
- `src/lib/grading/values.ts`
- `src/lib/grading/verdict.ts`
- `src/lib/livekit-call.ts`
- `src/lib/payments/webhook.ts`
- `src/lib/redirect.ts`
- `src/lib/supabase/client.ts`
- `src/lib/theme.ts`
- `src/lib/timezones.ts`
- `src/lib/utils.ts`
- `src/lib/validation/auth.ts`
- `src/lib/validation/community.ts`
- `src/lib/validation/content.ts`
- `src/lib/validation/game.ts`
- `src/lib/validation/hackathons.ts`
- `src/lib/validation/hire-chat.ts`
- `src/lib/validation/hire-portal.ts`
- `src/lib/validation/leads.ts`
- `src/lib/validation/portfolio.ts`
- `src/lib/validation/teams.ts`
- `src/lib/webrtc.ts`

## `src/app/(app)/admin/certificates/page.tsx`

````tsx
import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { RevokeCertificateForm } from "@/components/premium/revoke-certificate-form";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Certificates (admin)" };

export default async function AdminCertificatesPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader
        title="Certificates"
        description="Revoke a certificate issued by mistake or for copied work. Its public page then says it is revoked, with your reason."
      />
      <div className="max-w-xl rounded-xl border border-border bg-card p-5">
        <RevokeCertificateForm />
      </div>
    </>
  );
}
````

## `src/app/(app)/admin/content/lessons/[id]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { LessonEditor } from "@/components/admin/lesson-editor";
import { PassPercentForm, QuestionEditor } from "@/components/admin/question-editor";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusToggle } from "@/components/admin/status-toggle";
import { Badge } from "@/components/ui/badge";
import { getLessonForEdit } from "@/server/admin-content";

export const metadata: Metadata = { title: "Edit lesson" };

export default async function EditLessonPage({ params }: PageProps<"/admin/content/lessons/[id]">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const data = await getLessonForEdit(id);
  if (!data) notFound();
  const { lesson, quiz, course, path, moduleTitle } = data;
  const parentsDraft = course.status !== "published" || path.status !== "published";

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/admin/content" className="m-link hover:text-foreground">
            Content
          </Link>
          <span aria-hidden="true"> / </span>
          {path.title} / {course.title} / {moduleTitle}
        </nav>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h1 className="text-3xl font-bold break-words">{lesson.title}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={lesson.status} />
              {lesson.is_sample ? <Badge variant="sample">Sample</Badge> : null}
              {lesson.status === "published" ? (
                <Link href={`/learn/lesson/${lesson.slug}`} className="m-link text-sm text-primary">
                  View as a learner
                </Link>
              ) : null}
            </div>
          </div>
          <StatusToggle kind="lesson" id={lesson.id} status={lesson.status} label={lesson.title} />
        </div>
        {parentsDraft ? (
          <p className="rounded-lg border border-warning/50 bg-warning/10 p-3 text-sm">
            The course or path is still a draft, so learners will not see this lesson even when it
            is published.
          </p>
        ) : null}
      </div>

      <section aria-labelledby="lesson-content" className="flex flex-col gap-4">
        <h2 id="lesson-content" className="text-xl font-semibold tracking-tight">
          Lesson
        </h2>
        <LessonEditor lesson={lesson} />
      </section>

      <section
        aria-labelledby="lesson-quiz"
        className="flex flex-col gap-4 border-t border-border pt-8"
      >
        <div className="flex flex-col gap-1">
          <h2 id="lesson-quiz" className="text-xl font-semibold tracking-tight">
            Quiz
          </h2>
          <p className="text-sm text-muted-foreground">
            Graded on the server. Learners never receive the correct answers before they submit, and
            see them only after passing.
          </p>
        </div>
        {quiz ? <PassPercentForm lessonId={lesson.id} passPercent={quiz.pass_percent} /> : null}
        {quiz?.questions.map((q, i) => (
          <QuestionEditor key={q.id} lessonId={lesson.id} question={q} number={i + 1} />
        ))}
        <QuestionEditor lessonId={lesson.id} />
      </section>
    </div>
  );
}
````

## `src/app/(app)/admin/content/page.tsx`

````tsx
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
````

## `src/app/(app)/admin/game/page.tsx`

````tsx
import type { Metadata } from "next";
import { GameSettingForm } from "@/components/admin/game-setting-form";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { GAME_SETTING_LIMITS } from "@/lib/validation/game";
import { requireAdmin } from "@/server/auth";
import { getGameSettings } from "@/server/game";

export const metadata: Metadata = { title: "Game settings" };

const groups = [
  { prefix: "xp.", title: "XP per event" },
  { prefix: "streak.", title: "Streaks and freezes" },
  { prefix: "points.", title: "Points and levels" },
  { prefix: "level.", title: "" },
  { prefix: "medal.", title: "Medals" },
  { prefix: "premium.", title: "Premium prices (US cents, new checkouts only)" },
  { prefix: "ai.", title: "AI Tutor Plus limits (budget in US cents)" },
  { prefix: "leads.", title: "Business leads" },
];

export default async function GameSettingsPage() {
  await requireAdmin();
  const settings = await getGameSettings();

  return (
    <>
      <PageHeader
        title="Game settings"
        description="XP values apply to new awards only. Changing points, levels or medals recalculates every learner from the XP ledger. Every change is in the audit log."
      />
      {settings.length === 0 ? (
        <EmptyState
          title="No game settings found"
          description="The gamification migration has not been applied."
        />
      ) : (
        <div className="flex flex-col gap-6">
          {groups
            .filter((g) => g.title)
            .map((g) => {
              const prefixes = g.prefix === "points." ? ["points.", "level."] : [g.prefix];
              const rows = settings.filter((s) => prefixes.some((p) => s.key.startsWith(p)));
              return (
                <section
                  key={g.prefix}
                  aria-labelledby={`group-${g.prefix}`}
                  className="rounded-xl border border-border bg-card px-5 py-2"
                >
                  <h2 id={`group-${g.prefix}`} className="pt-3 font-semibold">
                    {g.title}
                  </h2>
                  <div className="divide-y divide-border">
                    {rows.map((s) => {
                      const limits = GAME_SETTING_LIMITS[s.key] ?? { min: 0, max: 100000 };
                      return (
                        <GameSettingForm
                          key={s.key}
                          settingKey={s.key}
                          value={s.value}
                          description={s.description || s.key}
                          min={limits.min}
                          max={limits.max}
                        />
                      );
                    })}
                  </div>
                </section>
              );
            })}
        </div>
      )}
    </>
  );
}
````

## `src/app/(app)/admin/leads/page.tsx`

````tsx
import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { LeadForm } from "@/components/leads/lead-forms";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { leadBasisLabel } from "@/lib/validation/leads";
import { requireAdmin } from "@/server/auth";
import { processRemovalAction, reviewLeadAction } from "@/server/actions/leads";
import { adminListLeads, adminListRemovals, adminRecentViews } from "@/server/leads";

export const metadata: Metadata = { title: "Leads (admin)" };

const fmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function AdminLeadsPage() {
  await requireAdmin();
  const [leads, removals, views] = await Promise.all([
    adminListLeads(),
    adminListRemovals(),
    adminRecentViews(),
  ]);
  const names = new Map(leads.map((l) => [l.id, l.business_name]));
  const pending = leads.filter((l) => l.review === "pending");
  const openRemovals = removals.filter((r) => r.status === "pending");
  const now = new Date();

  return (
    <>
      <PageHeader
        title="Business leads"
        description="Add listings by hand with their source and permission (no imports, no scraping). Approve before they show. Process removal requests before their due date."
      />
      <div className="flex flex-col gap-10">
        <Section id="removals-title" title={`Removal requests (${openRemovals.length} open)`}>
          {openRemovals.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open requests.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {openRemovals.map((r) => {
                const overdue = new Date(r.due_at) < now;
                return (
                  <li
                    key={r.id}
                    className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5"
                  >
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{r.business_name || r.website}</span>
                      <Badge variant={overdue ? "danger" : "warning"}>
                        {overdue ? "Overdue" : "Due"} {fmt.format(new Date(r.due_at))}
                      </Badge>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      From {r.requester_name} ({r.requester_email})
                      {r.website ? ` · ${r.website}` : ""}
                    </p>
                    {r.details ? <p className="text-sm whitespace-pre-line">{r.details}</p> : null}
                    <p className="text-sm">
                      {r.matched_lead_ids.length
                        ? `On hold: ${r.matched_lead_ids.map((id) => names.get(id) ?? "a lead").join(", ")}`
                        : "No listing matched automatically."}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <ActionButton
                        action={processRemovalAction}
                        fields={{ requestId: r.id, decision: "remove" }}
                        variant="default"
                        pendingLabel="Saving…"
                      >
                        Remove listing{r.matched_lead_ids.length === 1 ? "" : "s"}
                      </ActionButton>
                      <ActionButton
                        action={processRemovalAction}
                        fields={{ requestId: r.id, decision: "reject" }}
                        confirm="Reject this request and show the listing again?"
                        pendingLabel="Saving…"
                      >
                        Reject and restore
                      </ActionButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        <Section id="review-title" title={`Waiting for review (${pending.length})`}>
          {pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing to review.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {pending.map((l) => (
                <li
                  key={l.id}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5"
                >
                  <p className="font-medium">
                    {l.business_name}{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      · {l.industry} · {l.country}
                    </span>
                  </p>
                  <dl className="grid gap-1 text-sm sm:grid-cols-[10rem_1fr]">
                    <dt className="text-muted-foreground">Source</dt>
                    <dd>{l.source}</dd>
                    <dt className="text-muted-foreground">Lawful basis</dt>
                    <dd>{leadBasisLabel[l.lawful_basis]}</dd>
                    <dt className="text-muted-foreground">Proof</dt>
                    <dd className="whitespace-pre-line">{l.basis_details}</dd>
                    <dt className="text-muted-foreground">Checked / valid until</dt>
                    <dd>
                      {l.checked_on} / {l.expires_on}
                    </dd>
                  </dl>
                  <div className="flex gap-2">
                    <ActionButton
                      action={reviewLeadAction}
                      fields={{ leadId: l.id, decision: "approve" }}
                      variant="default"
                      aria-label={`Approve ${l.business_name}`}
                      pendingLabel="Saving…"
                    >
                      Approve
                    </ActionButton>
                    <ActionButton
                      action={reviewLeadAction}
                      fields={{ leadId: l.id, decision: "reject" }}
                      aria-label={`Reject ${l.business_name}`}
                      pendingLabel="Saving…"
                    >
                      Reject
                    </ActionButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section id="add-title" title="Add a lead">
          <div className="rounded-xl border border-border bg-card p-5">
            <LeadForm />
          </div>
        </Section>

        <Section id="all-title" title="All listings">
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <caption className="sr-only">All listings with their status</caption>
              <thead className="border-b border-border text-left text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Business
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Valid until
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-2">
                      {l.business_name}{" "}
                      {l.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                    </td>
                    <td className="px-4 py-2">
                      {l.on_hold
                        ? "On hold (removal request)"
                        : l.review === "approved"
                          ? l.expires_on < now.toISOString().slice(0, 10)
                            ? "Expired (hidden)"
                            : "Listed"
                          : l.review === "pending"
                            ? "Waiting for review"
                            : "Rejected"}
                    </td>
                    <td className="px-4 py-2 tabular-nums">{l.expires_on}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="log-title" title="Access log (latest 50 views)">
          {views.length === 0 ? (
            <p className="text-sm text-muted-foreground">No views yet.</p>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border bg-card text-sm">
              {views.map((v) => (
                <li key={v.id} className="flex flex-wrap justify-between gap-2 px-4 py-2">
                  <span>
                    @{v.user} opened <span className="font-medium">{v.lead}</span>
                    {v.counted ? "" : " (again)"}
                  </span>
                  <time dateTime={v.viewed_at} className="text-muted-foreground">
                    {fmt.format(new Date(v.viewed_at))}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}
````

## `src/app/(app)/admin/moderation/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ModerationButton } from "@/components/portfolio/moderation-button";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { reportReasonLabel } from "@/lib/validation/portfolio";
import { requireAdmin } from "@/server/auth";
import { getModerationQueue, listModeratedPeople, type ReportView } from "@/server/portfolio";

export const metadata: Metadata = { title: "Moderation" };

const fmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function ReportRow({ r }: { r: ReportView }) {
  const who = r.target_username ? `@${r.target_username}` : "a deleted account";
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="capitalize">
            {r.target_kind}
          </Badge>
          <span className="font-medium">
            {reportReasonLabel[r.reason as keyof typeof reportReasonLabel] ?? r.reason}
          </span>
          <span className="text-sm text-muted-foreground">about {who}</span>
        </p>
        <time dateTime={r.created_at} className="text-xs text-muted-foreground">
          {fmt.format(new Date(r.created_at))}
        </time>
      </div>
      {r.excerpt ? (
        <p className="rounded-lg bg-muted px-3 py-2 text-sm whitespace-pre-line">{r.excerpt}</p>
      ) : null}
      {r.details ? <p className="text-sm">“{r.details}”</p> : null}
      <p className="text-xs text-muted-foreground">
        Reported by {r.reporter_username ? `@${r.reporter_username}` : "a deleted account"}
        {r.target_kind === "profile" && r.target_username ? (
          <>
            {" · "}
            <Link href={`/u/${r.target_username}`} className="m-link text-primary">
              open portfolio
            </Link>
          </>
        ) : null}
      </p>
      {r.status === "open" ? (
        <div className="flex flex-wrap gap-2">
          <ModerationButton
            action="dismiss"
            targetId={r.target_id}
            reportId={r.id}
            label="Dismiss"
          />
          {r.target_kind === "profile" && r.target_user_id ? (
            <ModerationButton
              action="hide_portfolio"
              targetId={r.target_user_id}
              reportId={r.id}
              label="Hide portfolio"
              askReason
            />
          ) : null}
          {r.target_kind === "profile" && r.target_user_id ? (
            <ModerationButton
              action="hide_community"
              targetId={r.target_user_id}
              reportId={r.id}
              label="Hide community profile"
              askReason
            />
          ) : null}
          {r.target_kind === "review" ? (
            <ModerationButton
              action="hide_review"
              targetId={r.target_id}
              reportId={r.id}
              label="Hide review"
              askReason
            />
          ) : null}
          {r.target_user_id ? (
            <ModerationButton
              action="suspend_hiring"
              targetId={r.target_user_id}
              reportId={r.id}
              label={`Suspend ${who} from hiring`}
              askReason
            />
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {r.status === "dismissed" ? "Dismissed" : "Action taken"}
          {r.resolution ? `: ${r.resolution}` : ""}
        </p>
      )}
    </li>
  );
}

export default async function ModerationPage({ searchParams }: PageProps<"/admin/moderation">) {
  await requireAdmin();
  const { view } = await searchParams;
  const closed = view === "closed";
  const [reports, people] = await Promise.all([
    getModerationQueue(closed ? "closed" : "open"),
    listModeratedPeople(),
  ]);
  return (
    <>
      <PageHeader
        title="Moderation"
        description="Reports about portfolios, reviews and hire requests. Every action is logged and the person is notified."
      />
      <nav aria-label="Report lists" className="mb-6 flex gap-4 text-sm">
        <Link
          href="/admin/moderation"
          aria-current={!closed ? "page" : undefined}
          className="m-link aria-[current=page]:font-semibold"
        >
          Open reports
        </Link>
        <Link
          href="/admin/moderation?view=closed"
          aria-current={closed ? "page" : undefined}
          className="m-link aria-[current=page]:font-semibold"
        >
          Closed reports
        </Link>
      </nav>
      <section aria-labelledby="reports-title" className="mb-10 flex flex-col gap-4">
        <h2 id="reports-title" className="text-lg font-semibold">
          {closed ? "Closed reports" : "Open reports"}
        </h2>
        {reports.length ? (
          <ul className="flex flex-col gap-4">
            {reports.map((r) => (
              <ReportRow key={r.id} r={r} />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<ShieldCheck className="size-5" aria-hidden="true" />}
            title="No reports here"
            description="New reports appear here and as notifications."
          />
        )}
      </section>
      <section aria-labelledby="restricted-title" className="flex flex-col gap-4">
        <h2 id="restricted-title" className="text-lg font-semibold">
          Hidden profiles and suspensions
        </h2>
        {people.length ? (
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {people.map((p) => (
              <li
                key={`${p.kind}-${p.user_id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
              >
                <span>
                  <span className="font-medium">@{p.username ?? "unknown"}</span>{" "}
                  <span className="text-sm text-muted-foreground">
                    {p.kind === "hidden_portfolio"
                      ? "portfolio hidden"
                      : p.kind === "hidden_community"
                        ? "community profile hidden"
                        : "suspended from hiring"}
                    {p.reason ? `: ${p.reason}` : ""}
                  </span>
                </span>
                <ModerationButton
                  action={
                    p.kind === "hidden_portfolio"
                      ? "show_portfolio"
                      : p.kind === "hidden_community"
                        ? "show_community"
                        : "restore_hiring"
                  }
                  targetId={p.user_id}
                  label={
                    p.kind === "hidden_portfolio"
                      ? "Show portfolio again"
                      : p.kind === "hidden_community"
                        ? "Show community profile again"
                        : "Restore hiring"
                  }
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Nobody is hidden or suspended.</p>
        )}
      </section>
    </>
  );
}
````

## `src/app/(app)/admin/page.tsx`

````tsx
import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { RoleToggle } from "@/components/app/role-toggle";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/server/auth";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

export const metadata: Metadata = { title: "Admin" };

const ROLES = ["mentor", "judge", "admin"] as const;

interface UserRow {
  id: string;
  username: string | null;
  display_name: string | null;
  account_type: string;
  created_at: string;
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().toLowerCase().slice(0, 30) : "";
  const search = q.replace(/[^a-z0-9_]/g, "");

  // Admin client: this page is only reached after requireAdmin() above.
  const admin = createSupabaseAdminClient();
  let query = admin
    .from("profiles")
    .select("id, username, display_name, account_type, created_at")
    .not("onboarded_at", "is", null)
    .order("created_at", { ascending: false })
    .limit(50);
  if (search) query = query.ilike("username", `%${search}%`);
  const { data: users, error } = await query.returns<UserRow[]>();

  const ids = (users ?? []).map((u) => u.id);
  const { data: roles } = ids.length
    ? await admin.from("user_roles").select("user_id, role").in("user_id", ids)
    : { data: [] as { user_id: string; role: string }[] };
  const rolesByUser = new Map<string, Set<string>>();
  for (const r of roles ?? []) {
    if (!rolesByUser.has(r.user_id)) rolesByUser.set(r.user_id, new Set());
    rolesByUser.get(r.user_id)!.add(r.role);
  }

  const { data: audit } = await admin
    .from("audit_log")
    .select("id, action, target_id, details, created_at, actor_id")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <>
      <PageHeader
        title="Admin"
        description="Manage staff roles. Every change is written to the audit log."
      />
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Users and roles</CardTitle>
            <CardDescription>Showing up to 50 users, newest first.</CardDescription>
          </CardHeader>
          <form className="flex flex-col gap-2 sm:flex-row" role="search">
            <label htmlFor="q" className="sr-only">
              Search by username
            </label>
            <Input
              id="q"
              name="q"
              defaultValue={search}
              placeholder="Search by username"
              className="sm:max-w-xs"
            />
            <Button type="submit" variant="outline">
              Search users
            </Button>
          </form>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              Users could not be loaded.
            </p>
          ) : !users?.length ? (
            <EmptyState
              title="No users found"
              description={search ? "Try another username." : undefined}
            />
          ) : (
            <div className="-mx-6 overflow-x-auto px-6">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <caption className="sr-only">Users and their staff roles</caption>
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      User
                    </th>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      Type
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Roles
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 align-top">
                        <p className="font-medium">@{u.username}</p>
                        {u.display_name ? (
                          <p className="text-muted-foreground">{u.display_name}</p>
                        ) : null}
                      </td>
                      <td className="py-3 pr-4 align-top capitalize">{u.account_type}</td>
                      <td className="py-3 align-top">
                        <div className="flex flex-wrap gap-2">
                          {ROLES.map((role) => (
                            <RoleToggle
                              key={role}
                              userId={u.id}
                              username={u.username ?? ""}
                              role={role}
                              hasRole={rolesByUser.get(u.id)?.has(role) ?? false}
                            />
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Audit log</CardTitle>
            <CardDescription>
              The 20 most recent privileged actions. Entries cannot be edited or deleted.
            </CardDescription>
          </CardHeader>
          {!audit?.length ? (
            <EmptyState title="No actions yet" />
          ) : (
            <ul className="divide-y divide-border text-sm">
              {audit.map((a) => (
                <li key={a.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                  <span>
                    <span className="font-mono">{a.action}</span>{" "}
                    <span className="text-muted-foreground">
                      {(a.details as { role?: string } | null)?.role ?? ""}
                    </span>
                  </span>
                  <time className="text-muted-foreground" dateTime={a.created_at}>
                    {new Date(a.created_at).toISOString().replace("T", " ").slice(0, 16)} UTC
                  </time>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
````

## `src/app/(app)/certificates/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Award, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/server/auth";
import { claimCertificateAction } from "@/server/actions/premium";
import { getCertificatePage } from "@/server/certificates";
import { getMyPremium } from "@/server/premium";

export const metadata: Metadata = { title: "Certificates" };

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function CertificatesPage() {
  await requireOnboardedUser("/certificates");
  const [{ certificates, claimable }, premium] = await Promise.all([
    getCertificatePage(),
    getMyPremium(),
  ]);
  return (
    <>
      <PageHeader
        title="Certificates"
        description="A certificate for each finished course or mentor-verified project. Share its code: anyone can check it on the public verification page."
      />
      <div className="flex flex-col gap-10">
        <section aria-labelledby="claim-title" className="flex flex-col gap-4">
          <h2 id="claim-title" className="text-lg font-semibold">
            Ready to claim
          </h2>
          {claimable.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Finish a course or get a project verified to earn a certificate.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {claimable.map((c) => (
                <li
                  key={`${c.kind}:${c.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3"
                >
                  <span className="flex items-center gap-2">
                    <Badge variant="outline">{c.kind === "course" ? "Course" : "Project"}</Badge>
                    <span className="font-medium">{c.title}</span>
                  </span>
                  {premium.isPremium ? (
                    <ActionButton
                      action={claimCertificateAction}
                      fields={{ kind: c.kind, subjectId: c.id }}
                      variant="default"
                      aria-label={`Claim certificate for ${c.title}`}
                      pendingLabel="Issuing…"
                    >
                      Claim certificate
                    </ActionButton>
                  ) : (
                    <Button asChild variant="outline" size="sm">
                      <Link href="/premium">Get Premium to claim</Link>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="mine-title" className="flex flex-col gap-4">
          <h2 id="mine-title" className="text-lg font-semibold">
            Your certificates
          </h2>
          {certificates.length === 0 ? (
            <EmptyState
              icon={<Award className="size-5" aria-hidden="true" />}
              title="No certificates yet"
              description="Claimed certificates appear here with their codes."
            />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {certificates.map((c) => (
                <li
                  key={c.code}
                  className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
                >
                  <span className="flex items-center gap-2">
                    <Award className="size-5 text-primary" aria-hidden="true" />
                    <span className="font-semibold">{c.title}</span>
                  </span>
                  <span className="font-mono text-sm tracking-wider">{c.code}</span>
                  <span className="text-xs text-muted-foreground">
                    Issued {dateFmt.format(new Date(c.issued_at))}
                    {c.revoked_at ? " · revoked" : ""}
                  </span>
                  <Link
                    href={`/verify/${c.code}`}
                    className="m-link inline-flex w-fit items-center gap-1 text-sm text-primary"
                  >
                    Public verification page{" "}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
````

## `src/app/(app)/checkout/test/[sessionId]/page.tsx`

````tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { TestCheckoutButtons } from "@/components/premium/premium-forms";
import { formatPrice } from "@/lib/payments/webhook";
import { requireOnboardedUser } from "@/server/auth";
import { getCheckoutSession } from "@/server/premium";

export const metadata: Metadata = { title: "Test checkout" };

export default async function TestCheckoutPage({
  params,
}: PageProps<"/checkout/test/[sessionId]">) {
  const { sessionId } = await params;
  await requireOnboardedUser(`/checkout/test/${sessionId}`);
  if (!/^cs_test_[0-9a-f]{24}$/.test(sessionId)) notFound();
  // RLS: only the member who started it can see it.
  const session = await getCheckoutSession(sessionId);
  if (!session) notFound();
  return (
    <>
      <PageHeader
        title="Test checkout"
        description="The built-in test provider. No card details and no real money."
      />
      <div className="flex max-w-md flex-col gap-5 rounded-2xl border border-border bg-card p-6">
        <p className="flex items-center gap-2 rounded-lg bg-warning/15 px-3 py-2 text-sm text-warning-foreground">
          <FlaskConical className="size-4" aria-hidden="true" /> Test mode: nothing is charged.
        </p>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <dt className="text-muted-foreground">Plan</dt>
          <dd className="font-medium capitalize">Premium, {session.plan}</dd>
          <dt className="text-muted-foreground">Amount</dt>
          <dd className="font-medium tabular-nums">{formatPrice(session.amount_cents)}</dd>
        </dl>
        {session.status === "open" ? (
          <TestCheckoutButtons sessionId={session.provider_session_id} />
        ) : (
          <p className="text-sm text-muted-foreground">This checkout is {session.status}.</p>
        )}
      </div>
    </>
  );
}
````

## `src/app/(app)/community/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Handshake, Search, Users } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Avatar } from "@/components/community/avatar";
import { CourseCover } from "@/components/learn/course-cover";
import { Field } from "@/components/forms/field";
import { Stars } from "@/components/portfolio/stars";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { ageInYears } from "@/lib/age";
import { communitySearchSchema } from "@/lib/validation/community";
import { requireOnboardedUser } from "@/server/auth";
import { COMMUNITY_PAGE_SIZE, getOwnCommunitySettings, searchCommunity } from "@/server/community";
import { listSkills } from "@/server/portfolio";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Community" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const connectionLabel = {
  connected: "Connected",
  sent: "Request sent",
  received: "Wants to connect",
} as const;

export default async function CommunityPage({ searchParams }: PageProps<"/community">) {
  await requireOnboardedUser("/community");
  const supabase = await createSupabaseServerClient();
  const { data: dob } = await supabase
    .from("profile_private")
    .select("date_of_birth")
    .maybeSingle();
  // Display only: the database refuses minors whatever this page decides.
  if (!dob?.date_of_birth || ageInYears(dob.date_of_birth) < 18) {
    return (
      <>
        <PageHeader title="Community" />
        <EmptyState
          icon={<Users className="size-5" aria-hidden="true" />}
          title="For members aged 18 and over"
          description="You can still learn, join teams by invite and take part in hackathons."
        />
      </>
    );
  }

  const raw = await searchParams;
  const parsed = communitySearchSchema.safeParse({
    q: one(raw.q),
    skill: one(raw.skill),
    skillLevel: one(raw.skillLevel),
    level: one(raw.level),
    verified: one(raw.verified),
    rating: one(raw.rating),
    open: one(raw.open),
    page: one(raw.page),
  });
  const f = parsed.success ? parsed.data : {};
  const page = f.page ?? 1;
  const [skills, found, mine] = await Promise.all([
    listSkills(),
    searchCommunity({ ...f, verified: f.verified === "1", open: f.open === "1", page }),
    getOwnCommunitySettings(),
  ]);
  const people = found.slice(0, COMMUNITY_PAGE_SIZE);
  const hasMore = found.length > COMMUNITY_PAGE_SIZE;
  const pageLink = (n: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(f))
      if (v !== undefined && k !== "page") qs.set(k, String(v));
    qs.set("page", String(n));
    return `/community?${qs}`;
  };

  return (
    <>
      <PageHeader
        title="Community"
        description="Find people to learn with, build with and hire. Skills and levels come from work checked on this site; ratings come only from real clients."
      />
      {!mine.isListed ? (
        <p className="mb-6 rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
          You are not listed yet.{" "}
          <Link href="/settings/profile#community" className="m-link text-primary">
            Switch on your community profile
          </Link>{" "}
          so others can find you.
        </p>
      ) : null}

      <form
        method="get"
        role="search"
        className="mb-8 grid gap-4 rounded-2xl border border-border bg-muted p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="sm:col-span-2">
          <Field id="cm-q" label="Name, username or headline">
            {(p) => (
              <Input
                {...p}
                name="q"
                defaultValue={f.q ?? ""}
                maxLength={80}
                placeholder="pandas, analyst, ana…"
              />
            )}
          </Field>
        </div>
        <Field id="cm-skill" label="Skill">
          {(p) => (
            <Select {...p} name="skill" defaultValue={f.skill ?? ""}>
              <option value="">Any skill</option>
              {skills.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="cm-skill-level" label="Minimum skill level">
          {(p) => (
            <Select
              {...p}
              name="skillLevel"
              defaultValue={f.skillLevel ? String(f.skillLevel) : ""}
            >
              <option value="">Any</option>
              {[2, 3, 5, 8, 10].map((l) => (
                <option key={l} value={l}>
                  Level {l}+
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="cm-level" label="Minimum overall level">
          {(p) => (
            <Select {...p} name="level" defaultValue={f.level ? String(f.level) : ""}>
              <option value="">Any</option>
              {[5, 12, 25, 50].map((l) => (
                <option key={l} value={l}>
                  Level {l}+
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="cm-rating" label="Minimum client rating">
          {(p) => (
            <Select {...p} name="rating" defaultValue={f.rating ? String(f.rating) : ""}>
              <option value="">Any rating</option>
              {[3, 4, 4.5].map((r) => (
                <option key={r} value={r}>
                  {r}+ stars
                </option>
              ))}
            </Select>
          )}
        </Field>
        <label className="flex min-h-11 items-center gap-2 self-end text-sm">
          <input
            type="checkbox"
            name="verified"
            value="1"
            defaultChecked={f.verified === "1"}
            className="size-4 accent-primary"
          />
          Verified work only
        </label>
        <label className="flex min-h-11 items-center gap-2 self-end text-sm">
          <input
            type="checkbox"
            name="open"
            value="1"
            defaultChecked={f.open === "1"}
            className="size-4 accent-primary"
          />
          Open to collaborate
        </label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit">
            <Search className="size-4" aria-hidden="true" /> Search
          </Button>
          <Button asChild variant="ghost">
            <Link href="/community">Clear filters</Link>
          </Button>
        </div>
      </form>

      <section aria-labelledby="people-title" className="flex flex-col gap-4">
        <h2 id="people-title" className="text-lg font-semibold">
          People{page > 1 ? `, page ${page}` : ""}
        </h2>
        {people.length === 0 ? (
          <EmptyState
            icon={<Users className="size-5" aria-hidden="true" />}
            title="Nobody matches these filters"
            description="Try fewer filters. Only members who switched their community profile on appear here."
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {people.map((p) => (
              <li key={p.user_id}>
                <Link
                  href={`/people/${p.username}`}
                  className="m-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="block h-14">
                    <CourseCover slug={`person:${p.username}`} />
                  </span>
                  <span className="flex flex-1 flex-col gap-4 px-5 pb-5">
                    <span className="flex items-end gap-3">
                      <Avatar
                        username={p.username}
                        name={p.display_name}
                        hasAvatar={p.has_avatar}
                        size="md"
                        className="-mt-6 border-4 border-card"
                      />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-semibold">{p.display_name}</span>
                        <span className="truncate text-sm text-muted-foreground">
                          @{p.username}
                        </span>
                      </span>
                      <span className="ml-auto rounded-full bg-secondary px-3 py-1 text-sm font-semibold whitespace-nowrap text-secondary-foreground tabular-nums">
                        Level {p.level}
                      </span>
                    </span>
                    {p.headline ? <span className="line-clamp-2 text-sm">{p.headline}</span> : null}
                    {p.top_skills.length ? (
                      <span className="flex flex-wrap gap-1.5">
                        {p.top_skills.slice(0, 4).map((s) => (
                          <span
                            key={s.slug}
                            className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium"
                          >
                            {s.name}{" "}
                            <span className="text-muted-foreground tabular-nums">{s.level}</span>
                          </span>
                        ))}
                      </span>
                    ) : null}
                    <span className="mt-auto flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {p.review_count ? (
                        <span className="inline-flex items-center gap-1">
                          <Stars value={p.rating ?? 0} />
                          {p.review_count}
                        </span>
                      ) : null}
                      {p.verified_count ? (
                        <Badge variant="success">
                          <BadgeCheck className="size-3.5" aria-hidden="true" /> {p.verified_count}{" "}
                          verified
                        </Badge>
                      ) : null}
                      {p.open_to_collaborate ? (
                        <Badge variant="secondary">
                          <Handshake className="size-3.5" aria-hidden="true" /> Open to collaborate
                        </Badge>
                      ) : null}
                      {p.connection ? (
                        <Badge variant="outline">{connectionLabel[p.connection]}</Badge>
                      ) : null}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {page > 1 || hasMore ? (
          <nav aria-label="Result pages" className="flex gap-2">
            {page > 1 ? (
              <Button asChild variant="outline">
                <Link href={pageLink(page - 1)}>Previous page</Link>
              </Button>
            ) : null}
            {hasMore ? (
              <Button asChild variant="outline">
                <Link href={pageLink(page + 1)}>Next page</Link>
              </Button>
            ) : null}
          </nav>
        ) : null}
      </section>
    </>
  );
}
````

## `src/app/(app)/dashboard/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, ShieldCheck, Trophy } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Avatar } from "@/components/community/avatar";
import { FormMessage } from "@/components/forms/form-message";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { LevelCard } from "@/components/game/level-card";
import { Medals, type MedalView } from "@/components/game/medals";
import { MedalBadge } from "@/components/hackathons/hackathon-bits";
import { getOwnEventMedals } from "@/server/hackathons";
import { RecentXp } from "@/components/game/recent-xp";
import { SkillLevels } from "@/components/game/skill-levels";
import { StreakCard } from "@/components/game/streak-card";
import { ProgressBar } from "@/components/learn/progress-bar";
import { dailyXp, levelProgress, localDate, streakState, streakWeek } from "@/lib/game";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import {
  getCompletedLessonIds,
  getPathTree,
  listPublishedPaths,
  progressOf,
  type PathSummary,
} from "@/server/content";
import {
  getGameSettings,
  getOwnMedals,
  getOwnSkills,
  getOwnStats,
  getOwnXpSince,
  getRecentXp,
  levelSettings,
  settingValue,
} from "@/server/game";
import { signOutAction } from "@/server/actions/auth";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Dashboard" };

/** Five weeks of activity on the streak card. */
const ACTIVITY_DAYS = 35;

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const { profile } = await requireOnboardedUser("/dashboard");
  const params = await searchParams;
  const name = profile.display_name ?? profile.username;
  const [paths, completed, admin, settings, stats, skills, medals, recent, eventMedals, xpRows] =
    await Promise.all([
      listPublishedPaths(),
      getCompletedLessonIds(),
      isAdmin(),
      getGameSettings(),
      getOwnStats(),
      getOwnSkills(),
      getOwnMedals(),
      getRecentXp(),
      getOwnEventMedals(),
      getOwnXpSince(ACTIVITY_DAYS),
    ]);
  const levels = levelSettings(settings);
  // Learners who are not yet visible to hirers get a nudge to the Get hired page.
  const hiddenFromHirers =
    profile.account_type === "learner" &&
    !(
      await (
        await createSupabaseServerClient()
      )
        .from("portfolios")
        .select("is_public")
        .eq("user_id", profile.id)
        .maybeSingle()
    ).data?.is_public;
  const progress = levelProgress(stats.totalXp, levels);
  const today = localDate(new Date(), profile.timezone);
  const earned = new Set(medals.map((m) => m.medal));
  const medalViews: MedalView[] = [
    {
      medal: "bronze",
      earned: earned.has("bronze"),
      requirement: `Reach level ${settingValue(settings, "medal.bronze_level", 5)}.`,
    },
    {
      medal: "silver",
      earned: earned.has("silver"),
      requirement: `Level ${settingValue(settings, "medal.silver_level", 12)} and ${settingValue(settings, "medal.silver_projects", 1)} verified project. Projects open later.`,
    },
    {
      medal: "gold",
      earned: earned.has("gold"),
      requirement: `Level ${settingValue(settings, "medal.gold_level", 25)} and ${settingValue(settings, "medal.gold_projects", 3)} verified projects. Projects open later.`,
    },
  ];
  const next = await nextLesson(paths, completed);
  const streak = streakState(stats, today);

  return (
    <>
      <div className="flex items-start gap-4">
        <Link
          href="/settings/profile"
          className="m-lift mt-1 rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span className="sr-only">
            {profile.avatar_path ? "Change your picture" : "Add a picture"}
          </span>
          <Avatar
            username={profile.username ?? ""}
            name={name ?? ""}
            hasAvatar={Boolean(profile.avatar_path)}
            version={profile.avatar_path?.split("/").pop()}
            size="lg"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <PageHeader
            title={params.welcome ? `Welcome, ${name}` : `Hello, ${name}`}
            description={`Time zone: ${profile.timezone.replaceAll("_", " ")}`}
          />
        </div>
      </div>
      {params.password === "updated" ? (
        <div className="mb-6">
          <FormMessage state={{ status: "success", message: "Your password was changed." }} />
        </div>
      ) : null}

      {profile.account_type === "client" ? (
        <section
          aria-labelledby="hire-portal"
          className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/40 bg-accent p-5 text-accent-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <Briefcase className="size-5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="hire-portal" className="font-semibold">
                Your Hire portal
              </h2>
              <p className="text-sm">
                Discover skilled people, invite them, then message and video call.
              </p>
            </div>
          </div>
          <Button asChild>
            <Link href="/hire">Open Hire portal</Link>
          </Button>
        </section>
      ) : null}

      {hiddenFromHirers ? (
        <section
          aria-labelledby="get-hired"
          className="mb-6 flex flex-col gap-3 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <Briefcase className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h2 id="get-hired" className="font-semibold">
                Want to be hired?
              </h2>
              <p className="text-sm text-muted-foreground">
                You are hidden from hirers. Let them find you by your skills.
              </p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/get-hired">Get hired</Link>
          </Button>
        </section>
      ) : null}

      {admin ? (
        <section
          aria-labelledby="admin-tools"
          className="mb-6 flex flex-col gap-3 rounded-xl border border-primary/40 bg-accent p-5 text-accent-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="admin-tools" className="font-semibold">
                Admin tools
              </h2>
              <p className="text-sm">You are an admin. Manage lessons, courses and staff roles.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href="/admin/content">Open content</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/admin">Users and roles</Link>
            </Button>
          </div>
        </section>
      ) : null}

      <ContinueCard next={next} />

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <StreakCard
          state={streak}
          freezes={stats.freezes}
          maxFreezes={settingValue(settings, "streak.max_freezes", 2)}
          longest={stats.longestStreak}
          week={streakWeek(stats, today, streak)}
          activity={dailyXp(xpRows, profile.timezone, today, ACTIVITY_DAYS)}
        />
        <div className="flex flex-col gap-4">
          <LevelCard progress={progress} />
          <Medals medals={medalViews} />
        </div>
      </div>

      {eventMedals.length > 0 ? (
        <section aria-labelledby="event-medals" className="mt-6 flex flex-col gap-3">
          <h2 id="event-medals" className="text-lg font-semibold">
            Hackathon medals
          </h2>
          <ul className="flex flex-wrap gap-2">
            {eventMedals.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/hackathons/${m.slug}#results`}
                  className="m-lift inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <MedalBadge medal={m.medal} />
                  <span>{m.hackathon}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <SkillLevels skills={skills} settings={levels} />
        <RecentXp entries={recent} />
      </div>

      <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Trophy className="size-4" aria-hidden="true" />
        <Link href="/leaderboard" className="m-link text-primary">
          See the leaderboard
        </Link>
        <span aria-hidden="true">·</span>
        <span>{completed.size} lessons completed</span>
      </p>

      <section aria-labelledby="your-paths" className="mt-10 flex flex-col gap-4">
        <h2 id="your-paths" className="text-xl font-semibold tracking-tight">
          Your learning paths
        </h2>
        {paths.length === 0 ? (
          <EmptyState
            title="No paths are published yet"
            description="New lessons appear here as soon as they are published."
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {paths.map((p) => {
              const progress = progressOf(p.lessonIds, completed);
              return (
                <li
                  key={p.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
                >
                  <h3 className="font-semibold">{p.title}</h3>
                  <ProgressBar
                    done={progress.done}
                    total={progress.total}
                    label={`${p.title} progress`}
                  />
                  <Button asChild variant="outline" size="sm" className="w-fit">
                    <Link href={`/learn/${p.slug}`}>
                      {progress.done > 0 ? "Continue learning" : "Start learning"}
                    </Link>
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <form action={signOutAction} className="mt-8 md:hidden">
        <Button type="submit" variant="ghost" className="w-full">
          Sign out
        </Button>
      </form>
    </>
  );
}

type NextLesson = {
  slug: string;
  title: string;
  path: string;
  done: number;
  total: number;
  started: boolean;
};

/** The first lesson not done yet, in the first path the learner has started (or the first path). */
async function nextLesson(
  paths: PathSummary[],
  completed: Set<string>,
): Promise<NextLesson | null> {
  const started = paths.find(
    (p) =>
      p.lessonIds.some((id) => completed.has(id)) && p.lessonIds.some((id) => !completed.has(id)),
  );
  const path = started ?? paths.find((p) => p.lessonIds.some((id) => !completed.has(id)));
  if (!path) return null;
  const tree = await getPathTree(path.slug);
  const lessons = tree?.courses.flatMap((c) => c.modules.flatMap((m) => m.lessons)) ?? [];
  const lesson = lessons.find((l) => !completed.has(l.id));
  if (!lesson) return null;
  const progress = progressOf(path.lessonIds, completed);
  return {
    slug: lesson.slug,
    title: lesson.title,
    path: path.title,
    done: progress.done,
    total: progress.total,
    started: Boolean(started),
  };
}

/** The first thing on the dashboard: one clear next step. */
function ContinueCard({ next }: { next: NextLesson | null }) {
  if (!next) {
    return (
      <section
        aria-labelledby="continue-title"
        className="rounded-3xl border border-border bg-secondary p-6 text-secondary-foreground sm:p-8"
      >
        <h2 id="continue-title" className="text-2xl font-bold sm:text-3xl">
          You have finished every published lesson
        </h2>
        <p className="mt-2 max-w-xl">
          Keep your streak going with a coding problem, or build a project to show your skills.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg" className="rounded-full">
            <Link href="/problems">Solve a problem</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full">
            <Link href="/projects">See projects</Link>
          </Button>
        </div>
      </section>
    );
  }
  return (
    <section
      aria-labelledby="continue-title"
      className="relative overflow-hidden rounded-3xl border border-border bg-secondary p-6 text-secondary-foreground sm:p-8"
    >
      <h2 id="continue-title" className="text-sm font-semibold">
        {next.started ? "Continue where you left off" : "Start your first lesson"}
      </h2>
      <p className="mt-3 font-display text-3xl leading-tight font-bold text-balance text-foreground sm:text-4xl">
        {next.title}
      </p>
      <p className="mt-1">{next.path}</p>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full max-w-sm">
          <ProgressBar done={next.done} total={next.total} label={`${next.path} progress`} />
        </div>
        <Button asChild size="lg" className="h-12 w-fit rounded-full px-7 text-base">
          <Link href={`/learn/lesson/${next.slug}`}>
            {next.started ? "Continue lesson" : "Start lesson"}
          </Link>
        </Button>
      </div>
    </section>
  );
}
````

## `src/app/(app)/get-hired/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, CheckCircle2, Circle, EyeOff, Inbox, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ageInYears } from "@/lib/age";
import { jobStatusLabel } from "@/lib/validation/portfolio";
import { requireOnboardedUser } from "@/server/auth";
import { setHireVisibilityAction } from "@/server/actions/portfolio";
import { getOwnSkills } from "@/server/game";
import { getOwnPortfolio, listMyRequests } from "@/server/portfolio";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Get hired" };

function Check({ done, children }: { done: boolean; children: React.ReactNode }) {
  const Icon = done ? CheckCircle2 : Circle;
  return (
    <li className="flex items-start gap-2 text-sm">
      <Icon
        className={
          done
            ? "mt-0.5 size-4 shrink-0 text-primary"
            : "mt-0.5 size-4 shrink-0 text-muted-foreground"
        }
        aria-hidden="true"
      />
      <span>
        <span className="sr-only">{done ? "Done: " : "To do: "}</span>
        {children}
      </span>
    </li>
  );
}

export default async function GetHiredPage() {
  const { profile } = await requireOnboardedUser("/get-hired");

  if (profile.account_type !== "learner") {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="Get hired"
          description="This page is for learner accounts. To find people to hire, use the Hire portal."
        />
        <Button asChild>
          <Link href="/hire">Open Hire portal</Link>
        </Button>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [p, skills, requests, { data: dob }] = await Promise.all([
    getOwnPortfolio(),
    getOwnSkills(),
    listMyRequests(),
    supabase.from("profile_private").select("date_of_birth").maybeSingle(),
  ]);
  // Display only: the database refuses a minor's listing whatever this page says.
  const adult = dob?.date_of_birth ? ageInYears(dob.date_of_birth) >= 18 : false;
  const listed = p.isPublic && !p.hiddenByAdmin && adult;
  const earned = skills.filter((s) => s.xp > 0);
  const incoming = requests.filter((r) => r.role === "learner");
  const waiting = incoming.filter((r) => r.status === "pending").length;
  const active = incoming.filter((r) => r.status === "accepted").length;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <PageHeader
        title="Get hired"
        description="Let people who hire find you, then chat and video call with them about work."
      />

      <section
        aria-labelledby="visibility"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="visibility" className="text-lg font-semibold">
            Can hirers find you?
          </h2>
          {listed ? (
            <Badge variant="success">Visible to hirers</Badge>
          ) : (
            <Badge variant="outline">Hidden</Badge>
          )}
        </div>
        {!adult ? (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Hiring is for adults only. You can be shown to hirers from your 18th birthday. Keep
            learning until then: everything you earn will be on your profile.
          </p>
        ) : p.hiddenByAdmin ? (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />A moderator has hidden
            your portfolio
            {p.hiddenReason ? `: ${p.hiddenReason}` : "."} Contact support to have it checked.
          </p>
        ) : listed ? (
          <>
            <p className="text-sm text-muted-foreground">
              People who hire can see your portfolio, your skills and your verified work, and can
              send you a hire request. Your email and phone stay private until you accept one.
            </p>
            <div className="flex flex-wrap gap-2">
              {profile.username ? (
                <Button asChild size="sm">
                  <Link href={`/u/${profile.username}`}>See what hirers see</Link>
                </Button>
              ) : null}
              <ActionButton
                action={setHireVisibilityAction}
                fields={{ on: "0" }}
                pendingLabel="Hiding…"
              >
                Hide me from hirers
              </ActionButton>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              You are hidden. Switch this on and people who hire can find you by your skills, look
              at your portfolio and send you a hire request. You can switch it off any time.
            </p>
            <ActionButton
              action={setHireVisibilityAction}
              fields={{ on: "1" }}
              variant="default"
              size="default"
              pendingLabel="Switching on…"
            >
              <Briefcase className="size-4" aria-hidden="true" />
              Let hirers find me
            </ActionButton>
          </>
        )}
      </section>

      <section
        aria-labelledby="stand-out"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
      >
        <h2 id="stand-out" className="text-lg font-semibold">
          Stand out to hirers
        </h2>
        <ul className="flex flex-col gap-2">
          <Check done={p.headline.trim().length > 0}>
            Write a headline, for example &quot;Python developer who builds data tools&quot;.
          </Check>
          <Check done={p.jobStatus !== null}>
            Say what you are looking for
            {p.jobStatus ? ` (now: ${jobStatusLabel[p.jobStatus]})` : ""}.
          </Check>
          <Check done={p.country.trim().length > 0}>Add your country.</Check>
          <Check done={earned.length > 0}>
            Earn skill levels by finishing lessons and problems
            {earned.length ? ` (${earned.length} so far)` : ""}. Hirers search by skill.
          </Check>
        </ul>
        <div>
          <Button asChild variant="outline" size="sm">
            <Link href="/settings/portfolio">Edit your portfolio</Link>
          </Button>
        </div>
      </section>

      <section
        aria-labelledby="your-requests"
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
      >
        <h2 id="your-requests" className="text-lg font-semibold">
          Hire requests
        </h2>
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Inbox className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {incoming.length === 0
            ? "No hire requests yet. When a hirer sends one, it shows here and you get a notification."
            : `${waiting} waiting for your answer, ${active} accepted. Accept a request to chat and video call with the hirer.`}
        </p>
        <div>
          <Button asChild variant="outline" size="sm">
            <Link href="/requests">Open hire requests</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
````

## `src/app/(app)/judge/[id]/[entryId]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { formatWhen } from "@/components/hackathons/hackathon-bits";
import { ScoreForm } from "@/components/hackathons/hackathon-forms";
import { requireOnboardedUser } from "@/server/auth";
import { getJudgeContext, getJudgeQueue, getMyScores } from "@/server/hackathons";

export const metadata: Metadata = { title: "Score entry" };

export default async function ScoreEntryPage({ params }: PageProps<"/judge/[id]/[entryId]">) {
  const { id, entryId } = await params;
  const { user, profile } = await requireOnboardedUser(`/judge/${id}/${entryId}`);
  const ctx = await getJudgeContext(user.id, id);
  if (!ctx) notFound();
  // The queue only holds entries this judge may score (after the deadline, no conflict).
  const entry = (await getJudgeQueue(user.id, id)).find((e) => e.entry_id === entryId);
  if (!entry) notFound();
  const saved = await getMyScores(entry.entry_id);
  const locked = ctx.hackathon.status !== "published";

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href={`/judge/${id}`} className="m-link hover:text-foreground">
          {ctx.hackathon.title}
        </Link>
      </nav>
      <PageHeader
        title={entry.entrant}
        description={`Submitted ${formatWhen(entry.submitted_at, profile.timezone)}`}
      />
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap gap-4 text-sm">
          <a
            href={entry.repo_url}
            className="m-link inline-flex items-center gap-1 text-primary"
            rel="noopener noreferrer nofollow"
            target="_blank"
          >
            Repository <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
          {entry.demo_url ? (
            <a
              href={entry.demo_url}
              className="m-link inline-flex items-center gap-1 text-primary"
              rel="noopener noreferrer nofollow"
              target="_blank"
            >
              Demo <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
        {entry.description ? (
          <p className="text-sm whitespace-pre-line">{entry.description}</p>
        ) : null}
      </div>
      {locked ? (
        <p className="text-muted-foreground">Results are published, so scores are locked.</p>
      ) : (
        <ScoreForm
          hackathonId={id}
          entryId={entry.entry_id}
          criteria={ctx.criteria}
          saved={saved}
        />
      )}
    </div>
  );
}
````

## `src/app/(app)/judge/[id]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CircleCheck, Clock } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { FormMessage } from "@/components/forms/form-message";
import { formatWhen } from "@/components/hackathons/hackathon-bits";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { isPastDeadline } from "@/lib/validation/hackathons";
import { requireOnboardedUser } from "@/server/auth";
import { getJudgeContext, getJudgeQueue } from "@/server/hackathons";

export const metadata: Metadata = { title: "Judge entries" };

export default async function JudgeEventPage({ params, searchParams }: PageProps<"/judge/[id]">) {
  const { id } = await params;
  const { saved } = await searchParams;
  const { user, profile } = await requireOnboardedUser(`/judge/${id}`);
  const ctx = await getJudgeContext(user.id, id);
  if (!ctx) notFound();
  const h = ctx.hackathon;
  const open = isPastDeadline(h);
  const queue = open ? await getJudgeQueue(user.id, id) : [];
  const done = queue.filter((e) => e.scored).length;
  const locked = h.status !== "published";

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/judge" className="m-link hover:text-foreground">
          Judging
        </Link>
      </nav>
      <PageHeader
        title={h.title}
        description={
          open
            ? `${done} of ${queue.length} entries scored. Entries you are part of are left out.`
            : undefined
        }
      />
      {saved ? <FormMessage state={{ status: "success", message: "Scores saved." }} /> : null}
      {locked && h.status === "results_published" ? (
        <FormMessage
          state={{ status: "success", message: "Results are published. Scores are locked." }}
        />
      ) : null}
      {!open ? (
        <EmptyState
          icon={<Clock className="size-5" aria-hidden="true" />}
          title="Judging has not started"
          description={`Entries open for scoring after the deadline: ${formatWhen(h.submission_deadline, profile.timezone)}.`}
        />
      ) : queue.length === 0 ? (
        <EmptyState
          title="No entries to score"
          description="Nobody submitted an entry you can judge."
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {queue.map((e) => (
            <li key={e.entry_id}>
              <Link
                href={`/judge/${h.id}/${e.entry_id}`}
                className="flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none sm:flex-row sm:items-center sm:gap-4"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-medium">{e.entrant}</span>
                  <span className="line-clamp-1 text-sm text-muted-foreground">
                    {e.description || e.repo_url}
                  </span>
                </span>
                {e.scored ? (
                  <Badge variant="success">
                    <CircleCheck className="size-3.5" aria-hidden="true" /> Scored
                  </Badge>
                ) : (
                  <Badge variant="outline">To score</Badge>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
````

## `src/app/(app)/judge/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Gavel } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { PhaseBadge, formatWhen } from "@/components/hackathons/hackathon-bits";
import { EmptyState } from "@/components/states/empty-state";
import { hackathonPhase } from "@/lib/validation/hackathons";
import { requireOnboardedUser } from "@/server/auth";
import { listJudgedHackathons } from "@/server/hackathons";

export const metadata: Metadata = { title: "Judging" };

export default async function JudgePage() {
  const { user, profile } = await requireOnboardedUser("/judge");
  const events = await listJudgedHackathons(user.id);
  return (
    <>
      <PageHeader
        title="Judging"
        description="Hackathons you were asked to judge. Entries open for scoring once the submission deadline passes. Your scores are private to you and the organizer."
      />
      {events.length === 0 ? (
        <EmptyState
          icon={<Gavel className="size-5" aria-hidden="true" />}
          title="No events to judge"
          description="An organizer adds you as a judge by your username. You need the judge role from an admin first."
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {events.map((h) => (
            <li key={h.id}>
              <Link
                href={`/judge/${h.id}`}
                className="flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none sm:flex-row sm:items-center sm:gap-4"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-medium">{h.title}</span>
                  <span className="text-sm text-muted-foreground">
                    Deadline {formatWhen(h.submission_deadline, profile.timezone)}
                  </span>
                </span>
                <PhaseBadge phase={hackathonPhase(h)} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
````

## `src/app/(app)/layout.tsx`

````tsx
import { AppNav, type NavItem } from "@/components/app/app-nav";
import { Avatar } from "@/components/community/avatar";
import { SubmitButton } from "@/components/forms/submit-button";
import { isAdmin, isJudge, isReviewer, requireOnboardedUser } from "@/server/auth";
import { canCreateHackathons } from "@/server/hackathons";
import { getMyPremium } from "@/server/premium";
import { signOutAction } from "@/server/actions/auth";
import { CallSessionSeed } from "@/components/calls/call-root";
import { callSessionFor } from "@/server/hire-chat";

// Signed-in pages depend on the session, so they render per request.
export const instant = false;

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { user, profile } = await requireOnboardedUser();
  const [admin, reviewer, organizer, judge, premium] = await Promise.all([
    isAdmin(),
    isReviewer(),
    canCreateHackathons(),
    isJudge(),
    getMyPremium(),
  ]);
  const client = profile.account_type === "client";
  const items: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
    // Admins see their tools near the top, where they stay in view.
    ...(admin
      ? ([
          { href: "/admin", label: "Users and roles", icon: "admin", exact: true },
          { href: "/admin/content", label: "Content", icon: "content" },
          { href: "/admin/game", label: "Game settings", icon: "leaderboard" },
          { href: "/admin/moderation", label: "Moderation", icon: "verified" },
          { href: "/admin/leads", label: "Leads (admin)", icon: "leads" },
          { href: "/admin/certificates", label: "Certificates (admin)", icon: "certificates" },
        ].map((item) => ({ ...item, group: "Admin" })) as NavItem[])
      : []),
    { href: "/leaderboard", label: "Leaderboard", icon: "leaderboard", group: "Progress" },
    { href: "/certificates", label: "Certificates", icon: "certificates", group: "Progress" },
    { href: "/projects", label: "Projects", icon: "projects", group: "Build" },
    { href: "/teams", label: "Teams", icon: "teams", group: "Build" },
    ...(reviewer
      ? [{ href: "/review", label: "Review", icon: "review", group: "Build" } as NavItem]
      : []),
    ...(organizer
      ? [{ href: "/organize", label: "Organise", icon: "organise", group: "Build" } as NavItem]
      : []),
    ...(judge
      ? [{ href: "/judge", label: "Judging", icon: "judging", group: "Build" } as NavItem]
      : []),
    { href: "/community", label: "Community", icon: "community", group: "People" },
    { href: "/messages", label: "Messages", icon: "messages", group: "People" },
    ...(client
      ? ([
          { href: "/hire", label: "Hire portal", icon: "hire", group: "People" },
          { href: "/talent", label: "Find talent", icon: "talent", group: "People" },
        ] as NavItem[])
      : ([{ href: "/get-hired", label: "Get hired", icon: "hire", group: "People" }] as NavItem[])),
    { href: "/requests", label: "Hire requests", icon: "requests", group: "People" },
    { href: "/leads", label: "Business leads", icon: "leads", group: "Account" },
    {
      href: "/premium",
      label: premium.isPremium ? "Premium" : "Go Premium",
      icon: "premium",
      group: "Account",
    },
    {
      href: "/settings/profile",
      label: "Settings",
      icon: "settings",
      section: "/settings",
      group: "Account",
    },
  ];

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-6 md:grid-cols-[13rem_minmax(0,1fr)] md:py-12">
      {/* Calls are ready straight away: who is signed in is already known here. */}
      <CallSessionSeed session={callSessionFor(user.id)} />
      <aside className="flex min-w-0 flex-col gap-4 md:sticky md:top-24 md:max-h-[calc(100dvh-7rem)] md:self-start md:overflow-y-auto">
        <div className="hidden items-center gap-3 px-3 md:flex">
          <Avatar
            username={profile.username ?? ""}
            name={profile.display_name ?? profile.username ?? ""}
            hasAvatar={Boolean(profile.avatar_path)}
            version={profile.avatar_path?.split("/").pop()}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate font-medium">{profile.display_name ?? profile.username}</p>
            <p className="truncate text-sm text-muted-foreground">@{profile.username}</p>
          </div>
        </div>
        <AppNav items={items} />
        <form action={signOutAction} className="hidden md:block">
          <SubmitButton
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground"
            pendingLabel="Signing out…"
          >
            Sign out
          </SubmitButton>
        </form>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
````

## `src/app/(app)/leaderboard/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { EyeOff, Trophy } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { requireOnboardedUser } from "@/server/auth";
import { getLeaderboard, isOnLeaderboard } from "@/server/game";

export const metadata: Metadata = { title: "Leaderboard" };

const fmt = new Intl.NumberFormat("en");
const periods = [
  { id: "week", label: "This week" },
  { id: "all", label: "All time" },
] as const;

export default async function LeaderboardPage({ searchParams }: PageProps<"/leaderboard">) {
  await requireOnboardedUser("/leaderboard");
  const params = await searchParams;
  const period = params.period === "all" ? "all" : "week";
  const [rows, visible] = await Promise.all([getLeaderboard(period), isOnLeaderboard()]);

  return (
    <>
      <PageHeader
        title="Leaderboard"
        description="Only learners who choose to appear are listed. The weekly board starts again every Monday at 00:00 UTC."
      />

      {!visible ? (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <EyeOff className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div>
              <p className="font-medium">You are hidden from the leaderboard</p>
              <p className="text-sm text-muted-foreground">
                Your XP still counts. Turn on “Show me on the leaderboard” to appear here.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="outline" className="w-fit">
            <Link href="/settings/privacy">Change privacy settings</Link>
          </Button>
        </div>
      ) : null}

      <nav
        aria-label="Leaderboard period"
        className="mb-4 flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
      >
        {periods.map((p) => (
          <Link
            key={p.id}
            href={`/leaderboard?period=${p.id}`}
            aria-current={period === p.id ? "page" : undefined}
            className={cn(
              "flex min-h-9 items-center rounded-md px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              period === p.id
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {p.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <EmptyState
          icon={<Trophy className="size-5" aria-hidden="true" />}
          title={
            period === "week"
              ? "Nobody has earned XP this week yet"
              : "Nobody is on the leaderboard yet"
          }
          description="Learners appear here once they earn XP and choose to be shown."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <caption className="sr-only">
              {period === "week" ? "XP earned this week" : "XP earned in total"}
            </caption>
            <thead className="border-b border-border text-left text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="w-16 px-4 py-3 font-medium">
                  Rank
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Learner
                </th>
                <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">
                  Level
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  XP
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.username} className={cn(r.is_me && "bg-accent/60")}>
                  <td className="px-4 py-3 tabular-nums">{r.rank}</td>
                  <td className="px-4 py-3">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        {r.display_name ?? r.username}
                        {r.is_me ? <span className="ml-2 text-xs text-primary">You</span> : null}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">@{r.username}</span>
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 tabular-nums sm:table-cell">{r.level}</td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">
                    {fmt.format(r.xp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
````

## `src/app/(app)/leads/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Field } from "@/components/forms/field";
import { OpenLead } from "@/components/leads/lead-forms";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { leadSearchSchema } from "@/lib/validation/leads";
import { requireOnboardedUser } from "@/server/auth";
import { LEADS_PAGE_SIZE, searchLeads } from "@/server/leads";
import { getMyPremium } from "@/server/premium";

export const metadata: Metadata = { title: "Business leads" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function LeadsPage({ searchParams }: PageProps<"/leads">) {
  await requireOnboardedUser("/leads");
  const premium = await getMyPremium();
  if (!premium.isPremium) {
    return (
      <>
        <PageHeader title="Business leads" />
        <EmptyState
          icon={<Building2 className="size-5" aria-hidden="true" />}
          title="Business leads are part of Premium"
          description="Businesses that agreed to be contacted about data work, each checked by our team with its source and permission recorded."
          action={
            <Button asChild>
              <Link href="/premium">See Premium</Link>
            </Button>
          }
        />
      </>
    );
  }
  const raw = await searchParams;
  const parsed = leadSearchSchema.safeParse({
    q: one(raw.q),
    industry: one(raw.industry),
    country: one(raw.country),
    city: one(raw.city),
    page: one(raw.page),
  });
  const f = parsed.success ? parsed.data : {};
  const page = f.page ?? 1;
  const { leads: found, industries, countries, used, limit } = await searchLeads({ ...f, page });
  const leads = found.slice(0, LEADS_PAGE_SIZE);
  const hasMore = found.length > LEADS_PAGE_SIZE;
  const pageLink = (n: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(f))
      if (v !== undefined && k !== "page") qs.set(k, String(v));
    qs.set("page", String(n));
    return `/leads?${qs}`;
  };

  return (
    <>
      <PageHeader
        title="Business leads"
        description="Businesses that agreed to be contacted. Each listing is checked by our team, with its source and permission recorded, and disappears when that permission expires."
      />
      <p className="mb-6 text-sm" aria-live="polite">
        <span className="font-semibold tabular-nums">
          {used} of {limit}
        </span>{" "}
        leads opened this month. Opening the same lead again does not count.
      </p>
      <form
        method="get"
        role="search"
        className="mb-8 grid gap-4 rounded-2xl border border-border bg-muted p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Field id="ld-q" label="Business or need">
          {(p) => <Input {...p} name="q" defaultValue={f.q ?? ""} maxLength={80} />}
        </Field>
        <Field id="ld-industry" label="Industry">
          {(p) => (
            <Select {...p} name="industry" defaultValue={f.industry ?? ""}>
              <option value="">Any industry</option>
              {industries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="ld-country" label="Country">
          {(p) => (
            <Select {...p} name="country" defaultValue={f.country ?? ""}>
              <option value="">Any country</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="ld-city" label="City">
          {(p) => <Input {...p} name="city" defaultValue={f.city ?? ""} maxLength={60} />}
        </Field>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit">
            <Search className="size-4" aria-hidden="true" /> Search
          </Button>
          <Button asChild variant="ghost">
            <Link href="/leads">Clear filters</Link>
          </Button>
        </div>
      </form>

      <section aria-labelledby="leads-title" className="flex flex-col gap-4">
        <h2 id="leads-title" className="text-lg font-semibold">
          Listings{page > 1 ? `, page ${page}` : ""}
        </h2>
        {leads.length === 0 ? (
          <EmptyState title="No listings match" description="Try fewer filters." />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {leads.map((l) => (
              <li
                key={l.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{l.industry}</Badge>
                  {l.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                  {l.viewed_this_month ? <Badge variant="secondary">Opened</Badge> : null}
                </div>
                <h3 className="text-lg font-semibold">{l.business_name}</h3>
                <p className="text-sm text-muted-foreground">
                  {[l.city, l.country].filter(Boolean).join(", ")}
                </p>
                {l.summary ? <p className="text-sm">{l.summary}</p> : null}
                <p className="text-xs text-muted-foreground">
                  {[l.has_email && "email", l.has_phone && "phone", l.has_website && "website"]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  · valid until {l.expires_on}
                </p>
                <OpenLead leadId={l.id} name={l.business_name} opened={l.viewed_this_month} />
              </li>
            ))}
          </ul>
        )}
        {page > 1 || hasMore ? (
          <nav aria-label="Result pages" className="flex gap-2">
            {page > 1 ? (
              <Button asChild variant="outline">
                <Link href={pageLink(page - 1)}>Previous page</Link>
              </Button>
            ) : null}
            {hasMore ? (
              <Button asChild variant="outline">
                <Link href={pageLink(page + 1)}>Next page</Link>
              </Button>
            ) : null}
          </nav>
        ) : null}
      </section>
    </>
  );
}
````

## `src/app/(app)/messages/[id]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar } from "@/components/community/avatar";
import { DirectChat } from "@/components/community/community-forms";
import { ActionButton } from "@/components/teams/action-button";
import { requireOnboardedUser } from "@/server/auth";
import { connectionStepAction } from "@/server/actions/community";
import { getConversation } from "@/server/community";
import { z } from "zod";

const uuid = (v: string) => z.uuid().safeParse(v).success;

export const metadata: Metadata = { title: "Conversation" };

export default async function ConversationPage({ params }: PageProps<"/messages/[id]">) {
  const { id } = await params;
  await requireOnboardedUser(`/messages/${id}`);
  if (!uuid(id)) notFound();
  const convo = await getConversation(id);
  if (!convo || convo.connection.status !== "accepted") notFound();
  const c = convo.connection;
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/messages" className="m-link hover:text-foreground">
          Messages
        </Link>
      </nav>
      <header className="flex flex-wrap items-center gap-3">
        <Avatar
          username={c.other_username}
          name={c.other_name}
          hasAvatar={c.other_has_avatar}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">{c.other_name}</h1>
          <Link href={`/people/${c.other_username}`} className="m-link text-sm text-primary">
            View profile
          </Link>
        </div>
        <ActionButton
          action={connectionStepAction}
          fields={{ connectionId: c.id, step: "remove" }}
          variant="ghost"
          confirm={`End your connection with ${c.other_name}? The conversation is deleted for both of you.`}
          pendingLabel="Ending…"
        >
          End connection
        </ActionButton>
      </header>
      <DirectChat
        connectionId={c.id}
        meId={convo.meId}
        otherName={c.other_name}
        initial={convo.messages}
        disabled={c.blocked ? "One of you has blocked the other, so messages are off." : undefined}
      />
    </div>
  );
}
````

## `src/app/(app)/messages/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquare, UserPlus } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Avatar } from "@/components/community/avatar";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/server/auth";
import { connectionStepAction } from "@/server/actions/community";
import { listConnections } from "@/server/community";

export const metadata: Metadata = { title: "Messages" };

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

export default async function MessagesPage() {
  await requireOnboardedUser("/messages");
  const all = await listConnections();
  const incoming = all.filter((c) => c.status === "pending" && !c.sent_by_me);
  const outgoing = all.filter((c) => c.status === "pending" && c.sent_by_me);
  const connected = all.filter((c) => c.status === "accepted");

  return (
    <>
      <PageHeader
        title="Messages"
        description="Talk to the people you are connected with. Messages stay on this site and your email is never shared."
      />
      <div className="flex flex-col gap-10">
        {incoming.length ? (
          <section aria-labelledby="incoming-title" className="flex flex-col gap-3">
            <h2 id="incoming-title" className="text-lg font-semibold">
              Connection requests
            </h2>
            <ul className="flex flex-col gap-3">
              {incoming.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-accent/40 p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/people/${c.other_username}`}
                    className="m-link flex min-w-0 flex-1 items-center gap-3"
                  >
                    <Avatar
                      username={c.other_username}
                      name={c.other_name}
                      hasAvatar={c.other_has_avatar}
                      size="md"
                    />
                    <span className="min-w-0">
                      <span className="block font-medium">{c.other_name}</span>
                      {c.note ? (
                        <span className="block text-sm text-muted-foreground">“{c.note}”</span>
                      ) : null}
                    </span>
                  </Link>
                  <span className="flex gap-2">
                    <ActionButton
                      action={connectionStepAction}
                      fields={{ connectionId: c.id, step: "accept" }}
                      variant="default"
                      aria-label={`Accept ${c.other_name}`}
                      pendingLabel="Saving…"
                    >
                      Accept
                    </ActionButton>
                    <ActionButton
                      action={connectionStepAction}
                      fields={{ connectionId: c.id, step: "decline" }}
                      aria-label={`Decline ${c.other_name}`}
                      pendingLabel="Saving…"
                    >
                      Decline
                    </ActionButton>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="conversations-title" className="flex flex-col gap-3">
          <h2 id="conversations-title" className="text-lg font-semibold">
            Conversations
          </h2>
          {connected.length === 0 ? (
            <EmptyState
              icon={<MessageSquare className="size-5" aria-hidden="true" />}
              title="No conversations yet"
              description="Find people in Community and send a connection request. You can message once they accept."
              action={
                <Button asChild variant="outline">
                  <Link href="/community">Open Community</Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {connected.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/messages/${c.id}`}
                    className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none"
                  >
                    <Avatar
                      username={c.other_username}
                      name={c.other_name}
                      hasAvatar={c.other_has_avatar}
                      size="md"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{c.other_name}</span>
                      <span className="block text-sm text-muted-foreground">
                        {c.last_message_at
                          ? `Last message ${fmt.format(new Date(c.last_message_at))}`
                          : "Connected. Say hello."}
                      </span>
                    </span>
                    {c.unread ? <Badge>New</Badge> : null}
                    {c.blocked ? <Badge variant="outline">Blocked</Badge> : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {outgoing.length ? (
          <section aria-labelledby="outgoing-title" className="flex flex-col gap-3">
            <h2 id="outgoing-title" className="text-lg font-semibold">
              Requests you sent
            </h2>
            <ul className="flex flex-col gap-2">
              {outgoing.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3"
                >
                  <span className="flex items-center gap-2">
                    <UserPlus className="size-4 text-muted-foreground" aria-hidden="true" />
                    Waiting for <span className="font-medium">{c.other_name}</span>
                  </span>
                  <ActionButton
                    action={connectionStepAction}
                    fields={{ connectionId: c.id, step: "remove" }}
                    variant="ghost"
                    confirm="Withdraw this request?"
                    aria-label={`Withdraw request to ${c.other_name}`}
                    pendingLabel="Saving…"
                  >
                    Withdraw
                  </ActionButton>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </>
  );
}
````

## `src/app/(app)/notifications/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Bell } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { MarkAllRead } from "@/components/portfolio/mark-all-read";
import { EmptyState } from "@/components/states/empty-state";
import { cn } from "@/lib/utils";
import { requireOnboardedUser } from "@/server/auth";
import { listNotifications } from "@/server/portfolio";

export const metadata: Metadata = { title: "Notifications" };

const fmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export default async function NotificationsPage() {
  await requireOnboardedUser("/notifications");
  const items = await listNotifications();
  const unread = items.filter((n) => !n.read_at).length;
  return (
    <>
      <PageHeader
        title="Notifications"
        description="Hire requests, answers, reviews and moderator decisions."
      />
      {unread ? (
        <div className="mb-4">
          <MarkAllRead count={unread} />
        </div>
      ) : null}
      {items.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-5" aria-hidden="true" />}
          title="Nothing new"
          description="You will see updates here."
        />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {items.map((n) => {
            const body = (
              <>
                <span className="flex items-center gap-2">
                  {!n.read_at ? (
                    <span
                      className="size-2 shrink-0 rounded-full bg-primary"
                      aria-label="Unread"
                      role="img"
                    />
                  ) : null}
                  <span className={cn("font-medium", n.read_at && "text-muted-foreground")}>
                    {n.title}
                  </span>
                </span>
                {n.body ? <span className="text-sm text-muted-foreground">{n.body}</span> : null}
                <time dateTime={n.created_at} className="text-xs text-muted-foreground">
                  {fmt.format(new Date(n.created_at))}
                </time>
              </>
            );
            return (
              <li key={n.id}>
                {n.link ? (
                  <Link
                    href={n.link}
                    className="flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="flex flex-col gap-1 px-5 py-4">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
````

## `src/app/(app)/organize/[id]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Markdown } from "@/components/content/markdown";
import { StatusBadge, formatWhen } from "@/components/hackathons/hackathon-bits";
import {
  AnnouncementForm,
  AssignJudgeForm,
  CriteriaForm,
  HackathonForm,
} from "@/components/hackathons/hackathon-forms";
import { FormMessage } from "@/components/forms/form-message";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { utcToZonedLocal } from "@/lib/timezones";
import { isPastDeadline } from "@/lib/validation/hackathons";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import {
  publishResultsAction,
  removeJudgeAction,
  setHackathonStatusAction,
} from "@/server/actions/hackathons";
import { getOrganizerView } from "@/server/hackathons";

export const metadata: Metadata = { title: "Manage hackathon" };

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
    >
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function ManageHackathonPage({
  params,
  searchParams,
}: PageProps<"/organize/[id]">) {
  const { id } = await params;
  const { created } = await searchParams;
  const { user, profile } = await requireOnboardedUser(`/organize/${id}`);
  const admin = await isAdmin();
  const view = await getOrganizerView(user.id, id, admin);
  if (!view) notFound();
  const h = view.hackathon;
  const tz = profile.timezone;
  const pastDeadline = isPastDeadline(h);
  const finished = h.status === "results_published" || h.status === "cancelled";
  const scoringStarted = view.entries.some((e) => e.judges_done > 0);
  const standing = new Map(view.standings.map((s) => [s.entry_id, s]));
  const status = (
    next: string,
    label: string,
    variant: "default" | "outline" = "outline",
    confirm?: string,
  ) => (
    <ActionButton
      action={setHackathonStatusAction}
      fields={{ hackathonId: h.id, status: next }}
      variant={variant}
      confirm={confirm}
      pendingLabel="Saving…"
    >
      {label}
    </ActionButton>
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/organize" className="m-link hover:text-foreground">
            Organise
          </Link>
        </nav>
        <PageHeader title={h.title} description={`Organised by ${h.organizer_name}`} />
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={h.status} />
          {h.is_sample ? <Badge variant="sample">Sample</Badge> : null}
          <Link
            href={`/hackathons/${h.slug}`}
            className="m-link inline-flex items-center gap-1 text-sm text-primary"
          >
            Public page <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {created ? (
        <FormMessage
          state={{
            status: "success",
            message:
              h.status === "pending_review"
                ? "Created and sent to an admin for approval. Add the rubric and judges now."
                : "Draft created. Add the rubric and judges next.",
          }}
        />
      ) : null}

      <Section id="status-title" title="Status">
        <p className="text-sm text-muted-foreground">
          {h.status === "draft"
            ? admin
              ? "Drafts are private. Publish when the rubric is ready."
              : "Drafts are private. Send it for approval when the brief and rubric are ready."
            : h.status === "pending_review"
              ? admin
                ? "This company asked to publish. Check the brief, dates and rubric."
                : "An admin is checking your event. You can still edit it."
              : h.status === "published"
                ? pastDeadline
                  ? "Submissions are closed. Publish the results once every judge has scored."
                  : `Live. Submissions close ${formatWhen(h.submission_deadline, tz)}.`
                : h.status === "results_published"
                  ? "Results are public and medals are awarded. The event is locked."
                  : "This event was cancelled."}
        </p>
        <div className="flex flex-wrap gap-2">
          {h.status === "draft" && !admin
            ? status("pending_review", "Send for approval", "default")
            : null}
          {(h.status === "draft" || h.status === "pending_review") && admin
            ? status(
                "published",
                h.status === "pending_review" ? "Approve and publish" : "Publish",
                "default",
              )
            : null}
          {h.status === "pending_review"
            ? status("draft", admin ? "Send back to draft" : "Back to draft")
            : null}
          {h.status === "published" && pastDeadline ? (
            <ActionButton
              action={publishResultsAction}
              fields={{ hackathonId: h.id }}
              variant="default"
              confirm="Publish the results? Rankings and medals become final."
              pendingLabel="Publishing…"
            >
              Publish results and award medals
            </ActionButton>
          ) : null}
          {!finished
            ? status(
                "cancelled",
                "Cancel event",
                "outline",
                "Cancel this hackathon? This cannot be undone.",
              )
            : null}
        </div>
      </Section>

      <Section
        id="entries-title"
        title={`Entries (${view.entries.length}) · ${view.registrations} registered`}
      >
        {view.entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">No entries yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">
                Entries with judging progress and the current standing
              </caption>
              <thead className="border-b border-border text-left text-muted-foreground">
                <tr>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Entrant
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Submitted
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Judges done
                  </th>
                  <th scope="col" className="py-2 pr-4 text-right font-medium">
                    Standing
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {view.entries.map((e) => {
                  const s = standing.get(e.entry_id);
                  return (
                    <tr key={e.entry_id}>
                      <td className="py-2 pr-4">
                        <a
                          href={e.repo_url}
                          className="m-link font-medium"
                          rel="noopener noreferrer nofollow"
                          target="_blank"
                        >
                          {e.entrant}
                        </a>
                        {e.is_team ? (
                          <Badge variant="outline" className="ml-2">
                            Team
                          </Badge>
                        ) : null}
                      </td>
                      <td className="py-2 pr-4 whitespace-nowrap">
                        {formatWhen(e.submitted_at, tz)}
                      </td>
                      <td className="py-2 pr-4 tabular-nums">
                        {e.judges_done} / {view.judges.length}
                      </td>
                      <td className="py-2 pr-4 text-right tabular-nums">
                        {s ? `#${s.rank} · ${s.final_score.toFixed(1)}%` : "–"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Standings are private to you until you publish results. Ties: heaviest criterion, then
          earlier submission.
        </p>
      </Section>

      <Section id="judges-title" title="Judges">
        {view.judges.length === 0 ? (
          <p className="text-sm text-muted-foreground">No judges yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {view.judges.map((j) => (
              <li key={j.user_id} className="flex items-center justify-between gap-3">
                <span>@{j.username ?? "unknown"}</span>
                {!finished && !scoringStarted ? (
                  <ActionButton
                    action={removeJudgeAction}
                    fields={{ hackathonId: h.id, judgeId: j.user_id }}
                    variant="ghost"
                    aria-label={`Remove judge @${j.username ?? ""}`}
                    pendingLabel="Removing…"
                  >
                    Remove
                  </ActionButton>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {!finished ? <AssignJudgeForm hackathonId={h.id} /> : null}
      </Section>

      <Section id="rubric-title" title="Judging rubric">
        <CriteriaForm
          hackathonId={h.id}
          locked={finished || scoringStarted}
          initial={h.criteria.map((c) => ({
            title: c.title,
            description: c.description,
            weight: c.weight,
          }))}
        />
      </Section>

      <Section id="news-title" title="Announcements">
        {h.status !== "cancelled" ? <AnnouncementForm hackathonId={h.id} /> : null}
        {h.announcements.length > 0 ? (
          <ul className="flex flex-col gap-3 border-t border-border pt-4">
            {h.announcements.map((a) => (
              <li key={a.id}>
                <p className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-medium">{a.title}</span>
                  <time dateTime={a.created_at} className="text-xs text-muted-foreground">
                    {formatWhen(a.created_at, tz)}
                  </time>
                </p>
                {a.body_md ? <Markdown source={a.body_md} className="text-sm" /> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </Section>

      {!finished ? (
        <Section id="details-title" title="Details and dates">
          <HackathonForm
            hackathonId={h.id}
            timeZone={tz}
            initial={{
              title: h.title,
              slug: h.slug,
              organizerName: h.organizer_name,
              summary: h.summary,
              briefMd: h.brief_md,
              prizesMd: h.prizes_md,
              registrationOpens: utcToZonedLocal(new Date(h.registration_opens_at), tz),
              registrationCloses: utcToZonedLocal(new Date(h.registration_closes_at), tz),
              submissionDeadline: utcToZonedLocal(new Date(h.submission_deadline), tz),
              allowSolo: h.allow_solo,
              minTeamSize: h.min_team_size,
              maxTeamSize: h.max_team_size,
            }}
          />
        </Section>
      ) : null}
    </div>
  );
}
````

## `src/app/(app)/organize/new/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { HackathonForm } from "@/components/hackathons/hackathon-forms";
import { EmptyState } from "@/components/states/empty-state";
import { utcToZonedLocal } from "@/lib/timezones";
import { requireOnboardedUser } from "@/server/auth";
import { canCreateHackathons } from "@/server/hackathons";

export const metadata: Metadata = { title: "New hackathon" };

const DAY = 86_400_000;

export default async function NewHackathonPage() {
  const { profile } = await requireOnboardedUser("/organize/new");
  if (!(await canCreateHackathons())) {
    return (
      <EmptyState
        title="For company accounts"
        description="Only company accounts and admins can create hackathons."
      />
    );
  }
  // Sensible starting dates: registration opens tomorrow, building runs two weeks.
  const hour = new Date();
  hour.setUTCMinutes(0, 0, 0);
  const start = new Date(hour.getTime() + 3_600_000 + DAY);
  const at = (offset: number) =>
    utcToZonedLocal(new Date(start.getTime() + offset), profile.timezone);
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-2 text-sm text-muted-foreground">
        <Link href="/organize" className="m-link hover:text-foreground">
          Organise
        </Link>
      </nav>
      <PageHeader
        title="New hackathon"
        description="Save a draft first. Add the rubric and judges, then send it to an admin for approval."
      />
      <div className="max-w-2xl">
        <HackathonForm
          timeZone={profile.timezone}
          initial={{
            title: "",
            slug: "",
            organizerName: profile.display_name ?? "",
            summary: "",
            briefMd: "",
            prizesMd: "",
            registrationOpens: at(0),
            registrationCloses: at(7 * DAY),
            submissionDeadline: at(14 * DAY),
            allowSolo: true,
            minTeamSize: 1,
            maxTeamSize: 4,
          }}
        />
      </div>
    </>
  );
}
````

## `src/app/(app)/organize/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Plus } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge, formatWhen } from "@/components/hackathons/hackathon-bits";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import { canCreateHackathons, listOrganizedHackathons } from "@/server/hackathons";

export const metadata: Metadata = { title: "Organise hackathons" };

export default async function OrganizePage() {
  const { user, profile } = await requireOnboardedUser("/organize");
  const [admin, organizer] = await Promise.all([isAdmin(), canCreateHackathons()]);
  if (!organizer) {
    return (
      <>
        <PageHeader title="Organise hackathons" />
        <EmptyState
          icon={<Building2 className="size-5" aria-hidden="true" />}
          title="For company accounts"
          description="Companies and communities run hackathons here. Choose the company account type in your profile settings (adults only), then create your first event. An admin approves it before it goes public."
        />
      </>
    );
  }
  const events = await listOrganizedHackathons(user.id, admin);
  const pending = admin ? events.filter((e) => e.status === "pending_review") : [];
  const rest = admin ? events.filter((e) => e.status !== "pending_review") : events;

  const list = (items: typeof events) => (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {items.map((h) => (
        <li key={h.id}>
          <Link
            href={`/organize/${h.id}`}
            className="flex flex-col gap-1 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none sm:flex-row sm:items-center sm:gap-4"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{h.title}</span>
                {h.is_sample ? <Badge variant="sample">Sample</Badge> : null}
              </span>
              <span className="text-sm text-muted-foreground">
                {h.organizer_name} · deadline {formatWhen(h.submission_deadline, profile.timezone)}
              </span>
            </span>
            <StatusBadge status={h.status} />
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <PageHeader
        title="Organise hackathons"
        description="Create an event, set the rubric, assign judges and post announcements. New events go to an admin for approval before anyone can see them."
      />
      <Button asChild className="mb-8 w-fit">
        <Link href="/organize/new">
          <Plus className="size-4" aria-hidden="true" /> New hackathon
        </Link>
      </Button>
      {pending.length > 0 ? (
        <section aria-labelledby="pending-title" className="mb-8 flex flex-col gap-3">
          <h2 id="pending-title" className="text-lg font-semibold">
            Waiting for your approval
          </h2>
          {list(pending)}
        </section>
      ) : null}
      <section aria-labelledby="mine-title" className="flex flex-col gap-3">
        <h2 id="mine-title" className="text-lg font-semibold">
          {admin ? "All events" : "Your events"}
        </h2>
        {rest.length === 0 ? (
          <EmptyState
            title="No events yet"
            description="Create a draft. You can change everything until judging starts."
          />
        ) : (
          list(rest)
        )}
      </section>
    </>
  );
}
````

## `src/app/(app)/people/[username]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Briefcase,
  Flame,
  Handshake,
  Lock,
  MessageSquare,
  Settings2,
} from "lucide-react";
import { Avatar } from "@/components/community/avatar";
import { CourseCover } from "@/components/learn/course-cover";
import { ConnectForm } from "@/components/community/community-forms";
import { TeamInviteForm } from "@/components/community/team-invite-form";
import { MedalBadge } from "@/components/hackathons/hackathon-bits";
import { ReportButton } from "@/components/portfolio/portfolio-forms";
import { Stars } from "@/components/portfolio/stars";
import { ActionButton } from "@/components/teams/action-button";
import { TierBadge } from "@/components/teams/tier-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ratingText } from "@/lib/validation/portfolio";
import { requireOnboardedUser } from "@/server/auth";
import { connectionStepAction } from "@/server/actions/community";
import { blockAction } from "@/server/actions/portfolio";
import { getCommunityProfile } from "@/server/community";
import { listMyTeams } from "@/server/teams";

export async function generateMetadata({
  params,
}: PageProps<"/people/[username]">): Promise<Metadata> {
  const { username } = await params;
  const p = await getCommunityProfile(username);
  return { title: p ? p.display_name : "Page not found", robots: { index: false } };
}

const fmt = new Intl.NumberFormat("en");
const dateFmt = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function PersonPage({ params }: PageProps<"/people/[username]">) {
  const { username } = await params;
  await requireOnboardedUser(`/people/${username}`);
  const p = await getCommunityProfile(username);
  if (!p) notFound();
  const teams = p.is_owner ? [] : (await listMyTeams()).filter((t) => t.role !== "member");
  const s = p.stats;
  const stats = [
    { label: "Level", value: s.level },
    { label: "Total XP", value: fmt.format(s.total_xp) },
    {
      label: "Current streak",
      value: `${s.current_streak} ${s.current_streak === 1 ? "day" : "days"}`,
    },
    {
      label: "Longest streak",
      value: `${s.longest_streak} ${s.longest_streak === 1 ? "day" : "days"}`,
    },
    { label: "Lessons completed", value: fmt.format(s.lessons_completed) },
    { label: "Courses completed", value: fmt.format(s.courses_completed) },
    { label: "Problems solved", value: fmt.format(s.problems_solved) },
    { label: "Hackathons entered", value: fmt.format(s.hackathons_entered) },
  ];
  const maxSkill = Math.max(1, ...p.skills.map((k) => k.level));

  return (
    <article className="flex flex-col gap-10">
      {p.is_owner && (!p.is_listed || p.hidden_by_admin) ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-border bg-muted px-3.5 py-3 text-sm"
        >
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            {p.hidden_by_admin
              ? "A moderator hid your community profile. Only you can see this page."
              : "Only you can see this page. Switch on your community profile in Profile settings to be found."}
          </p>
        </div>
      ) : null}

      <header className="overflow-hidden rounded-3xl border border-border bg-card">
        <div className="h-28 sm:h-36">
          <CourseCover slug={`person:${p.username}`} />
        </div>
        <div className="flex flex-col gap-6 px-5 pb-6 sm:flex-row sm:items-start sm:px-8">
          <Avatar
            username={p.username}
            name={p.display_name}
            hasAvatar={p.has_avatar}
            size="xl"
            className="-mt-16 border-4 border-card"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-3 sm:pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {p.open_to_collaborate ? (
                <Badge variant="secondary">
                  <Handshake className="size-3.5" aria-hidden="true" /> Open to collaborate
                </Badge>
              ) : null}
              {p.best_team_tier && p.best_team_tier !== "none" ? (
                <TierBadge tier={p.best_team_tier} />
              ) : null}
              {p.medals.map((m) => (
                <MedalBadge key={m} medal={m} />
              ))}
            </div>
            <h1 className="text-4xl font-bold text-balance">{p.display_name}</h1>
            <p className="text-muted-foreground">
              @{p.username} · member since {dateFmt.format(new Date(p.member_since))}
            </p>
            {p.headline ? <p className="text-xl">{p.headline}</p> : null}
            <p className="flex flex-wrap items-center gap-2 text-sm">
              {p.rating.count ? <Stars value={p.rating.average ?? 0} /> : null}
              <span className="text-muted-foreground">
                {ratingText(p.rating.average, p.rating.count)}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {p.is_owner ? (
                <Button asChild variant="outline" size="sm">
                  <Link href="/settings/profile">
                    <Settings2 className="size-4" aria-hidden="true" /> Edit profile
                  </Link>
                </Button>
              ) : null}
              {p.connection?.status === "accepted" ? (
                <Button asChild size="sm">
                  <Link href={`/messages/${p.connection.id}`}>
                    <MessageSquare className="size-4" aria-hidden="true" /> Message
                  </Link>
                </Button>
              ) : null}
              {p.has_portfolio ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/u/${p.username}`}>
                    <Briefcase className="size-4" aria-hidden="true" /> Hiring portfolio
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {p.bio || p.collaborate_note ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {p.bio ? (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="mb-2 text-sm font-medium text-muted-foreground">About</h2>
              <p className="whitespace-pre-line">{p.bio}</p>
            </div>
          ) : null}
          {p.collaborate_note ? (
            <div className="rounded-2xl border border-border bg-card p-5">
              <h2 className="mb-2 text-sm font-medium text-muted-foreground">
                Would like to work on
              </h2>
              <p className="whitespace-pre-line">{p.collaborate_note}</p>
            </div>
          ) : null}
        </div>
      ) : null}

      <Section id="stats-title" title="Stats">
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((x) => (
            <div
              key={x.label}
              className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4"
            >
              <dt className="flex items-center gap-1 text-xs text-muted-foreground">
                {x.label.includes("streak") ? (
                  <Flame className="size-3.5" aria-hidden="true" />
                ) : null}
                {x.label}
              </dt>
              <dd className="font-display text-3xl font-bold tabular-nums">{x.value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="skills-title" title="Skills">
        {p.skills.length ? (
          <ul className="flex flex-col gap-3">
            {p.skills.map((k) => (
              <li key={k.name} className="grid grid-cols-[8rem_1fr_auto] items-center gap-3">
                <span className="font-medium">{k.name}</span>
                <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${Math.max(6, (k.level / maxSkill) * 100)}%` }}
                  />
                </span>
                <span className="text-sm tabular-nums">level {k.level}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">
            No skill levels yet. They grow with passed quizzes and solved problems.
          </p>
        )}
      </Section>

      <Section id="verified-title" title="Verified work">
        {p.verified_projects.length || p.event_medals.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {p.verified_projects.map((v) => (
              <li key={v.slug}>
                <Link
                  href={`/projects/${v.slug}`}
                  className="m-lift flex items-start gap-3 rounded-xl border border-success/30 bg-card p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <BadgeCheck
                    className="mt-0.5 size-5 shrink-0 text-success-foreground"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="block font-medium">{v.title}</span>
                    <span className="text-sm text-muted-foreground">
                      Passed mentor review · {dateFmt.format(new Date(v.verified_at))}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
            {p.event_medals.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/hackathons/${m.slug}#results`}
                  className="m-lift flex items-center gap-3 rounded-2xl border border-border bg-card p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <MedalBadge medal={m.medal} />
                  <span className="font-medium">{m.hackathon}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No verified projects or hackathon medals yet.</p>
        )}
      </Section>

      {p.reviews.length ? (
        <Section id="reviews-title" title="Client reviews">
          <ul className="flex flex-col gap-3">
            {p.reviews.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
              >
                <p className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{r.client}</span>
                  <Stars value={r.rating} />
                </p>
                {r.comment ? <p className="text-sm whitespace-pre-line">{r.comment}</p> : null}
                {r.reply ? (
                  <p className="border-l-2 border-primary/40 pl-3 text-sm text-muted-foreground">
                    Reply: {r.reply}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {!p.is_owner ? (
        <section
          aria-labelledby="connect-title"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
        >
          <h2 id="connect-title" className="text-xl font-semibold">
            Connect with {p.display_name}
          </h2>
          {p.connection?.status === "accepted" ? (
            <p className="text-muted-foreground">
              You are connected. Messages stay on this site; emails are never shared.
            </p>
          ) : p.connection && p.connection.sent_by_me ? (
            <p className="text-muted-foreground">Your request is waiting for an answer.</p>
          ) : p.connection ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground">{p.display_name} wants to connect.</span>
              <ActionButton
                action={connectionStepAction}
                fields={{ connectionId: p.connection.id, step: "accept" }}
                variant="default"
                pendingLabel="Saving…"
              >
                Accept
              </ActionButton>
              <ActionButton
                action={connectionStepAction}
                fields={{ connectionId: p.connection.id, step: "decline" }}
                pendingLabel="Saving…"
              >
                Decline
              </ActionButton>
            </div>
          ) : (
            <ConnectForm username={p.username} name={p.display_name} />
          )}
          {teams.length ? (
            <div className="border-t border-border pt-4">
              <TeamInviteForm
                username={p.username}
                teams={teams.map((t) => ({ id: t.id, name: t.name }))}
              />
            </div>
          ) : null}
        </section>
      ) : null}

      {!p.is_owner ? (
        <div className="flex flex-wrap items-start gap-2 border-t border-border pt-4">
          <ReportButton kind="profile" targetId={p.user_id} label="Report profile" />
          <ActionButton
            action={blockAction}
            fields={{ username: p.username }}
            variant="ghost"
            confirm={`Block @${p.username}? Neither of you will see the other, and messages stop.`}
            pendingLabel="Blocking…"
          >
            Block @{p.username}
          </ActionButton>
        </div>
      ) : null}
    </article>
  );
}
````

## `src/app/(app)/projects/[slug]/page.tsx`

````tsx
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
        <h1 className="text-3xl font-bold text-balance">{project.title}</h1>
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
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {project.rubric.map((c) => (
            <li key={c.id} className="flex items-start justify-between gap-4 px-4 py-3">
              <div>
                <p className="font-medium">{c.title}</p>
                <p className="text-sm text-muted-foreground">{c.description}</p>
              </div>
              {c.weight > 1 ? (
                <span className="shrink-0 text-xs text-muted-foreground">×{c.weight}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="submit-title"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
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
````

## `src/app/(app)/projects/page.tsx`

````tsx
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
````

## `src/app/(app)/requests/[id]/page.tsx`

````tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { HireConversationView } from "@/components/calls/hire-conversation";
import { requireOnboardedUser } from "@/server/auth";
import { getHireConversation } from "@/server/hire-chat";

export const metadata: Metadata = { title: "Conversation" };

const isUuid = (v: string) => z.uuid().safeParse(v).success;

export default async function HireConversationPage({ params }: PageProps<"/requests/[id]">) {
  const { id } = await params;
  await requireOnboardedUser(`/requests/${id}`);
  if (!isUuid(id)) notFound();
  const convo = await getHireConversation(id);
  if (!convo) notFound();
  return <HireConversationView convo={convo} backHref="/requests" backLabel="Hire requests" />;
}
````

## `src/app/(app)/requests/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Inbox, Mail, MessageSquare, Phone, Send } from "lucide-react";
import { CallButton } from "@/components/calls/call-button";
import { PageHeader } from "@/components/app/page-header";
import { ReplyForm, ReportButton, ReviewForm } from "@/components/portfolio/portfolio-forms";
import { Stars } from "@/components/portfolio/stars";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/server/auth";
import { blockAction, hireRequestStepAction } from "@/server/actions/portfolio";
import { listMyRequests, type HireRequestView, type RequestStatus } from "@/server/portfolio";

export const metadata: Metadata = { title: "Hire requests" };

const statusText: Record<RequestStatus, string> = {
  pending: "Waiting for an answer",
  accepted: "Accepted",
  declined: "Declined",
  withdrawn: "Withdrawn",
  completed: "Finished",
};
const statusVariant: Record<RequestStatus, "warning" | "success" | "outline" | "secondary"> = {
  pending: "warning",
  accepted: "success",
  declined: "outline",
  withdrawn: "outline",
  completed: "secondary",
};
const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function Step({
  id,
  step,
  label,
  confirm,
}: {
  id: string;
  step: string;
  label: string;
  confirm?: string;
}) {
  return (
    <ActionButton
      action={hireRequestStepAction}
      fields={{ requestId: id, step }}
      variant={step === "accept" ? "default" : "outline"}
      confirm={confirm}
      pendingLabel="Saving…"
    >
      {label}
    </ActionButton>
  );
}

function RequestCard({ r }: { r: HireRequestView }) {
  const open = r.status === "accepted";
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold break-words">{r.title}</p>
          <p className="text-sm text-muted-foreground">
            {r.role === "client" ? "To " : "From "}
            {r.role === "client" && r.other.username ? (
              <Link href={`/u/${r.other.username}`} className="m-link text-foreground">
                {r.other.name}
              </Link>
            ) : (
              <span className="text-foreground">{r.other.name}</span>
            )}{" "}
            · {dateFmt.format(new Date(r.created_at))}
          </p>
        </div>
        <Badge variant={statusVariant[r.status]}>{statusText[r.status]}</Badge>
      </div>
      <p className="text-sm whitespace-pre-line">{r.message}</p>

      {r.role === "client" && r.contact ? (
        <div className="flex flex-col gap-1 rounded-lg border border-success/30 bg-success/5 p-3 text-sm">
          <p className="font-medium">Contact details, shared with you only</p>
          <a
            href={`mailto:${r.contact.email}`}
            className="m-link inline-flex items-center gap-1.5 text-primary"
          >
            <Mail className="size-4" aria-hidden="true" /> {r.contact.email}
          </a>
          {r.contact.phone ? (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="size-4" aria-hidden="true" /> {r.contact.phone}
            </span>
          ) : null}
        </div>
      ) : null}
      {r.role === "learner" && open ? (
        <p className="text-sm text-muted-foreground">
          You accepted: they can now see your contact details.
        </p>
      ) : null}

      {open || r.status === "completed" ? (
        <div className="flex flex-wrap gap-2 rounded-xl border border-primary/20 bg-accent/60 p-3">
          <Button asChild variant={open ? "default" : "outline"} size="sm">
            <Link href={`/requests/${r.id}`}>
              <MessageSquare aria-hidden="true" />
              {open ? "Message" : "Read conversation"}
            </Link>
          </Button>
          {open ? (
            <CallButton
              requestId={r.id}
              size="sm"
              variant="outline"
              peer={{
                name: r.other.name,
                username: r.other.username ?? "",
                hasAvatar: r.other.hasAvatar,
              }}
            />
          ) : null}
          {open ? (
            <p className="basis-full text-xs text-accent-foreground">
              Talk here on the site: messages and video calls stay between the two of you.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {r.role === "learner" && r.status === "pending" ? (
          <>
            <Step id={r.id} step="accept" label="Accept and share contact details" />
            <Step id={r.id} step="decline" label="Decline" />
          </>
        ) : null}
        {r.role === "client" && r.status === "pending" ? (
          <Step
            id={r.id}
            step="withdraw"
            label="Withdraw request"
            confirm="Withdraw this request?"
          />
        ) : null}
        {open ? (
          <Step
            id={r.id}
            step="complete"
            label="Mark job finished"
            confirm="Mark this job as finished?"
          />
        ) : null}
      </div>

      {r.review ? (
        <div className="flex flex-col gap-2 rounded-lg border border-border p-3 text-sm">
          <p className="flex items-center gap-2">
            <Stars value={r.review.rating} />
            {r.review.hidden ? <Badge variant="outline">Hidden by a moderator</Badge> : null}
          </p>
          {r.review.comment ? <p className="whitespace-pre-line">{r.review.comment}</p> : null}
          {r.review.reply ? (
            <p className="border-l-2 border-primary/40 pl-3 text-muted-foreground">
              Reply: {r.review.reply}
            </p>
          ) : r.role === "learner" ? (
            <ReplyForm reviewId={r.review.id} />
          ) : null}
        </div>
      ) : r.role === "client" && r.status === "completed" ? (
        <ReviewForm requestId={r.id} />
      ) : null}

      <div className="flex flex-wrap items-start gap-2 border-t border-border pt-3">
        <ReportButton kind="request" targetId={r.id} label="Report" />
        {r.other.username ? (
          <ActionButton
            action={blockAction}
            fields={{ username: r.other.username }}
            variant="ghost"
            confirm={`Block ${r.other.name}? Open requests end and shared contact details are hidden again.`}
            pendingLabel="Blocking…"
          >
            Block
          </ActionButton>
        ) : null}
      </div>
    </li>
  );
}

export default async function RequestsPage() {
  const { profile } = await requireOnboardedUser("/requests");
  const all = await listMyRequests();
  const received = all.filter((r) => r.role === "learner");
  const sent = all.filter((r) => r.role === "client");
  const client = profile.account_type === "client";

  return (
    <>
      <PageHeader
        title="Hire requests"
        description="Once a learner accepts a request, the two of you can message and video call here. Contact details are shared only with that client. No payments happen on this site."
      />
      <div className="flex flex-col gap-10">
        {client ? (
          <section aria-labelledby="sent-title" className="flex flex-col gap-4">
            <h2 id="sent-title" className="text-lg font-semibold">
              Requests you sent
            </h2>
            {sent.length ? (
              <ul className="flex flex-col gap-4">
                {sent.map((r) => (
                  <RequestCard key={r.id} r={r} />
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<Send className="size-5" aria-hidden="true" />}
                title="No requests sent yet"
                description="Find someone in Find talent and send a request from their portfolio."
              />
            )}
          </section>
        ) : (
          <section aria-labelledby="received-title" className="flex flex-col gap-4">
            <h2 id="received-title" className="text-lg font-semibold">
              Requests you received
            </h2>
            {received.length ? (
              <ul className="flex flex-col gap-4">
                {received.map((r) => (
                  <RequestCard key={r.id} r={r} />
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<Inbox className="size-5" aria-hidden="true" />}
                title="No requests yet"
                description="Switch your portfolio on so clients can find you."
              />
            )}
          </section>
        )}
      </div>
    </>
  );
}
````

## `src/app/(app)/review/[id]/page.tsx`

````tsx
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
        <h1 className="text-3xl font-bold">{target.project_title}</h1>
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
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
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
````

## `src/app/(app)/review/page.tsx`

````tsx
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
````

## `src/app/(app)/settings/billing/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { FormMessage } from "@/components/forms/form-message";
import { CancelSubscriptionButton } from "@/components/premium/premium-forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/server/auth";
import { getMyAiUsage, getMyPremium } from "@/server/premium";

export const metadata: Metadata = { title: "Billing" };

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function BillingPage({ searchParams }: PageProps<"/settings/billing">) {
  await requireOnboardedUser("/settings/billing");
  const { status } = await searchParams;
  const [premium, usage] = await Promise.all([getMyPremium(), getMyAiUsage()]);
  return (
    <>
      <PageHeader
        title="Billing"
        description="Your plan, its dates and AI Tutor Plus usage. Payments run in test mode."
      />
      <div className="flex max-w-2xl flex-col gap-6">
        {status === "success" ? (
          <FormMessage state={{ status: "success", message: "Payment received. Premium is on." }} />
        ) : status === "declined" ? (
          <FormMessage
            state={{
              status: "error",
              message: "The payment was declined. You have not been charged.",
            }}
          />
        ) : null}
        <section
          aria-labelledby="plan-title"
          className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
        >
          <h2 id="plan-title" className="flex items-center gap-2 text-lg font-semibold">
            Plan{" "}
            {premium.isPremium ? (
              <Badge variant="success">Premium</Badge>
            ) : (
              <Badge variant="outline">Free</Badge>
            )}
          </h2>
          {premium.isPremium && premium.currentPeriodEnd ? (
            <>
              <p className="text-sm">
                {premium.plan === "yearly" ? "Yearly" : "Monthly"} ·{" "}
                {premium.cancelAtPeriodEnd
                  ? `Cancelled. Premium ends on ${dateFmt.format(new Date(premium.currentPeriodEnd))}.`
                  : `Renews on ${dateFmt.format(new Date(premium.currentPeriodEnd))}.`}
              </p>
              {!premium.cancelAtPeriodEnd ? <CancelSubscriptionButton /> : null}
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {premium.status === "past_due"
                  ? "Your last payment failed, so Premium is paused until it is paid."
                  : premium.status === "expired"
                    ? "Your Premium subscription has ended."
                    : "You are on the free plan. Everything to learn, practise and build stays free."}
              </p>
              <Button asChild className="w-fit">
                <Link href="/premium">See Premium plans</Link>
              </Button>
            </>
          )}
        </section>
        {premium.isPremium ? (
          <section
            aria-labelledby="usage-title"
            className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
          >
            <h2 id="usage-title" className="text-lg font-semibold">
              AI Tutor Plus usage
            </h2>
            <p className="text-sm">
              Today: {usage.today} of {usage.daily_limit} · This month: {usage.this_month} of{" "}
              {usage.monthly_limit}
            </p>
          </section>
        ) : null}
      </div>
    </>
  );
}
````

## `src/app/(app)/settings/company/page.tsx`

````tsx
import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { CompanyForm } from "@/components/portfolio/portfolio-forms";
import { EmptyState } from "@/components/states/empty-state";
import { requireOnboardedUser } from "@/server/auth";
import { getOwnCompany } from "@/server/portfolio";

export const metadata: Metadata = { title: "Company" };

export default async function CompanySettingsPage() {
  const { profile } = await requireOnboardedUser("/settings/company");
  if (profile.account_type !== "client") {
    return (
      <>
        <PageHeader title="Company" />
        <EmptyState
          title="For client accounts"
          description="Client accounts (adults who want to hire) add their company details here."
        />
      </>
    );
  }
  return (
    <>
      <PageHeader
        title="Company"
        description="Learners see this name on your hire requests and reviews."
      />
      <div className="max-w-xl rounded-2xl border border-border bg-card p-5">
        <CompanyForm initial={await getOwnCompany()} />
      </div>
    </>
  );
}
````

## `src/app/(app)/settings/layout.tsx`

````tsx
import { SettingsNav } from "@/components/app/settings-nav";
import { requireOnboardedUser } from "@/server/auth";

/** All settings pages share one set of tabs (the side menu has a single Settings item). */
export default async function SettingsLayout({ children }: LayoutProps<"/settings">) {
  const { profile } = await requireOnboardedUser("/settings/profile");
  const tabs = [
    { href: "/settings/profile", label: "Profile" },
    { href: "/settings/privacy", label: "Privacy and time zone" },
    profile.account_type === "client"
      ? { href: "/settings/company", label: "Company" }
      : { href: "/settings/portfolio", label: "Portfolio" },
    { href: "/settings/billing", label: "Billing" },
  ];
  return (
    <div className="flex flex-col gap-6">
      <SettingsNav tabs={tabs} />
      <div>{children}</div>
    </div>
  );
}
````

## `src/app/(app)/settings/portfolio/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, FileText, ShieldAlert, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { FormMessage } from "@/components/forms/form-message";
import {
  AddItemForm,
  AddQualificationForm,
  ContactForm,
  FileUpload,
  PortfolioSettingsForm,
} from "@/components/portfolio/portfolio-forms";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { ageInYears } from "@/lib/age";
import { requireOnboardedUser } from "@/server/auth";
import { deletePortfolioEntryAction } from "@/server/actions/portfolio";
import { getOwnPortfolio } from "@/server/portfolio";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Portfolio" };

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-lg font-semibold">
          {title}
        </h2>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

const kb = (n: number) =>
  n < 1024 * 1024
    ? `${Math.max(1, Math.round(n / 1024))} KB`
    : `${(n / 1024 / 1024).toFixed(1)} MB`;

export default async function PortfolioSettingsPage() {
  const { user, profile } = await requireOnboardedUser("/settings/portfolio");
  const supabase = await createSupabaseServerClient();
  const [p, { data: dob }] = await Promise.all([
    getOwnPortfolio(),
    supabase.from("profile_private").select("date_of_birth").maybeSingle(),
  ]);
  // Display only: the database refuses a minor's portfolio whatever the page says.
  const canPublish =
    profile.account_type === "learner" && dob?.date_of_birth
      ? ageInYears(dob.date_of_birth) >= 18
      : false;
  const filesFor = (key: "item_id" | "qualification_id", id: string) =>
    p.files.filter((f) => f[key] === id);
  const fileList = (files: typeof p.files) =>
    files.length ? (
      <ul className="flex flex-col gap-1">
        {files.map((f) => (
          <li key={f.id} className="flex items-center justify-between gap-2 text-sm">
            <a
              href={`/api/portfolio-files/${f.id}`}
              className="m-link inline-flex min-w-0 items-center gap-1.5 text-primary"
            >
              <FileText className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{f.file_name}</span>
            </a>
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              {kb(f.size_bytes)}
              <ActionButton
                action={deletePortfolioEntryAction}
                fields={{ kind: "file", id: f.id }}
                variant="ghost"
                confirm="Delete this file?"
                aria-label={`Delete ${f.file_name}`}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </ActionButton>
            </span>
          </li>
        ))}
      </ul>
    ) : null;

  return (
    <>
      <PageHeader
        title="Portfolio"
        description="Private until you switch it on. Verified projects and hackathon medals are added for you; everything else you add here."
      />
      <div className="flex max-w-3xl flex-col gap-6">
        {p.hiddenByAdmin ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm"
          >
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
            <p>
              A moderator hid your portfolio{p.hiddenReason ? `: ${p.hiddenReason}` : "."} Nobody
              else can see it until they restore it.
            </p>
          </div>
        ) : null}
        {p.isPublic && !p.hiddenByAdmin && profile.username ? (
          <FormMessage state={{ status: "success", message: "Your portfolio is switched on." }} />
        ) : null}
        {profile.username ? (
          <Link
            href={`/u/${profile.username}`}
            className="m-link inline-flex w-fit items-center gap-1 text-sm text-primary"
          >
            See your portfolio page <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
        ) : null}

        <Section id="profile-title" title="Profile and visibility">
          <PortfolioSettingsForm canPublish={canPublish} initial={p} />
        </Section>

        <Section
          id="contact-title"
          title="Contact details"
          description="Never shown on your page. A client sees them only after you accept their request, and loses them if either of you blocks the other."
        >
          <ContactForm initial={p.contact ?? { email: user.email ?? "", phone: "" }} />
        </Section>

        <Section
          id="projects-title"
          title="Projects"
          description="Work you want clients to see. Attach PDFs or images (up to 10 MB each, 20 files in all)."
        >
          {p.items.length ? (
            <ul className="flex flex-col gap-3">
              {p.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 rounded-lg border border-border p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium break-words">{item.title}</p>
                      {item.description ? (
                        <p className="text-sm whitespace-pre-line text-muted-foreground">
                          {item.description}
                        </p>
                      ) : null}
                      {item.url ? (
                        <a
                          href={item.url}
                          className="m-link text-sm break-all text-primary"
                          rel="noopener noreferrer nofollow"
                          target="_blank"
                        >
                          {item.url}
                        </a>
                      ) : null}
                    </div>
                    <ActionButton
                      action={deletePortfolioEntryAction}
                      fields={{ kind: "item", id: item.id }}
                      variant="ghost"
                      confirm="Delete this project and its files?"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </ActionButton>
                  </div>
                  {fileList(filesFor("item_id", item.id))}
                  <FileUpload
                    target="item"
                    targetId={item.id}
                    label={`Attach file to ${item.title}`}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No projects yet.</p>
          )}
          <div className="border-t border-border pt-4">
            <AddItemForm />
          </div>
        </Section>

        <Section
          id="quals-title"
          title="Qualifications"
          description="Degrees, diplomas and certificates. Attach a proof file if you like."
        >
          {p.qualifications.length ? (
            <ul className="flex flex-col gap-3">
              {p.qualifications.map((q) => (
                <li key={q.id} className="flex flex-col gap-2 rounded-lg border border-border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0">
                      <span className="font-medium">{q.title}</span>
                      <span className="block text-sm text-muted-foreground">
                        {[q.institution, q.year].filter(Boolean).join(" · ")}
                      </span>
                    </p>
                    <ActionButton
                      action={deletePortfolioEntryAction}
                      fields={{ kind: "qualification", id: q.id }}
                      variant="ghost"
                      confirm="Delete this qualification and its files?"
                      aria-label={`Delete ${q.title}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </ActionButton>
                  </div>
                  {fileList(filesFor("qualification_id", q.id))}
                  <FileUpload
                    target="qualification"
                    targetId={q.id}
                    label={`Attach file to ${q.title}`}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No qualifications yet.</p>
          )}
          <div className="border-t border-border pt-4">
            <AddQualificationForm />
          </div>
        </Section>
        <p className="text-sm text-muted-foreground">
          <Badge variant="outline">{p.files.length} / 20 files</Badge>
        </p>
      </div>
    </>
  );
}
````

## `src/app/(app)/settings/privacy/page.tsx`

````tsx
import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { PrivacyForm } from "@/components/app/privacy-form";
import { TimezoneForm } from "@/components/app/timezone-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { nextTimezoneChangeDate, supportedTimeZones } from "@/lib/timezones";
import { requireOnboardedUser } from "@/server/auth";
import { getGameSettings, settingValue } from "@/server/game";
import { ActionButton } from "@/components/teams/action-button";
import { unblockAction } from "@/server/actions/portfolio";
import { listMyBlocks } from "@/server/portfolio";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Privacy and time zone" };

export default async function PrivacySettingsPage() {
  const { profile } = await requireOnboardedUser("/settings/privacy");
  const supabase = await createSupabaseServerClient();
  const { data: privacy } = await supabase
    .from("privacy_settings")
    .select("leaderboard_visible")
    .maybeSingle<{ leaderboard_visible: boolean }>();

  const [settings, blocked] = await Promise.all([getGameSettings(), listMyBlocks()]);
  const cooldownDays = settingValue(settings, "streak.timezone_cooldown_days", 30);
  const nextChange = nextTimezoneChangeDate(profile.timezone_changed_at, new Date(), cooldownDays);

  return (
    <>
      <PageHeader
        title="Privacy and time zone"
        description="Everything is private until you choose otherwise."
      />
      <div className="grid max-w-2xl gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Visibility</CardTitle>
            <CardDescription>Choose what other people can see.</CardDescription>
          </CardHeader>
          <PrivacyForm leaderboardVisible={privacy?.leaderboard_visible ?? false} />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Time zone</CardTitle>
            <CardDescription>Decides when your day starts for streaks.</CardDescription>
          </CardHeader>
          <TimezoneForm
            current={profile.timezone}
            timeZones={supportedTimeZones()}
            nextChange={nextChange}
            cooldownDays={cooldownDays}
          />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Blocked people</CardTitle>
            <CardDescription>
              People you blocked cannot see your portfolio or send you requests, and you do not see
              theirs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {blocked.length ? (
              <ul className="flex flex-col gap-2">
                {blocked.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-3">
                    <span>@{b.username}</span>
                    <ActionButton
                      action={unblockAction}
                      fields={{ userId: b.id }}
                      variant="ghost"
                      aria-label={`Unblock @${b.username}`}
                    >
                      Unblock
                    </ActionButton>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">You have not blocked anyone.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
````

## `src/app/(app)/settings/profile/page.tsx`

````tsx
import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ProfileForm } from "@/components/app/profile-form";
import { Avatar } from "@/components/community/avatar";
import { AvatarForm, CommunitySettingsForm } from "@/components/community/community-forms";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ageInYears } from "@/lib/age";
import { requireOnboardedUser } from "@/server/auth";
import { getOwnCommunitySettings } from "@/server/community";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfileSettingsPage() {
  const { profile, user } = await requireOnboardedUser("/settings/profile");
  const supabase = await createSupabaseServerClient();
  const [community, { data: dob }] = await Promise.all([
    getOwnCommunitySettings(),
    supabase.from("profile_private").select("date_of_birth").maybeSingle(),
  ]);
  // Display only: the database refuses minors and client accounts whatever this says.
  const canList =
    profile.account_type === "learner" &&
    Boolean(dob?.date_of_birth) &&
    ageInYears(dob!.date_of_birth) >= 18;
  const name = profile.display_name ?? profile.username ?? "";
  return (
    <>
      <PageHeader
        title="Profile"
        description="Private by default. Others see your profile only if you switch on Community or your hiring portfolio."
      />
      <div className="flex max-w-2xl flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Picture</CardTitle>
            <CardDescription>
              Shown on your dashboard, and to people who can see your profile, your teammates and
              your connections.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Avatar
              username={profile.username ?? ""}
              name={name}
              hasAvatar={Boolean(profile.avatar_path)}
              version={profile.avatar_path?.split("/").pop()}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <AvatarForm hasAvatar={Boolean(profile.avatar_path)} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <dl className="grid gap-4 border-b border-border pb-6 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Username</dt>
              <dd className="mt-1 font-medium">@{profile.username}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="mt-1 truncate font-medium">{user.email ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Account type</dt>
              <dd className="mt-1 font-medium capitalize">{profile.account_type}</dd>
            </div>
          </dl>
          <ProfileForm displayName={profile.display_name ?? ""} bio={profile.bio ?? ""} />
        </Card>
        <Card id="community">
          <CardHeader>
            <CardTitle>Community</CardTitle>
            <CardDescription>
              {community.hiddenByAdmin
                ? "A moderator hid your community profile. Nobody else can see it until they restore it."
                : "Let other members find you, see your stats and skills, and ask to connect."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CommunitySettingsForm canList={canList} initial={community} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
````

## `src/app/(app)/talent/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Briefcase, MapPin, Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { CourseCover } from "@/components/learn/course-cover";
import { Field } from "@/components/forms/field";
import { Stars } from "@/components/portfolio/stars";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { JOB_STATUSES, jobStatusLabel, searchSchema } from "@/lib/validation/portfolio";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import {
  SEARCH_PAGE_SIZE,
  getOwnHiringRestriction,
  listSkills,
  searchTalent,
} from "@/server/portfolio";

export const metadata: Metadata = { title: "Find talent" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function TalentPage({ searchParams }: PageProps<"/talent">) {
  const { profile } = await requireOnboardedUser("/talent");
  const [admin, restriction] = await Promise.all([isAdmin(), getOwnHiringRestriction()]);
  if (profile.account_type !== "client" && !admin) {
    return (
      <>
        <PageHeader title="Find talent" />
        <EmptyState
          icon={<Search className="size-5" aria-hidden="true" />}
          title="For client accounts"
          description="Clients (adults who want to hire) search portfolios here. Learners show up in search by switching their portfolio on."
        />
      </>
    );
  }
  if (restriction && !admin) {
    return (
      <>
        <PageHeader title="Find talent" />
        <EmptyState
          title="Hiring access suspended"
          description={restriction.reason || "A moderator suspended your hiring access."}
        />
      </>
    );
  }

  const raw = await searchParams;
  const parsed = searchSchema.safeParse({
    q: one(raw.q),
    skill: one(raw.skill),
    level: one(raw.level),
    status: one(raw.status),
    country: one(raw.country),
    verified: one(raw.verified),
    rating: one(raw.rating),
    page: one(raw.page),
  });
  const f = parsed.success ? parsed.data : {};
  const page = f.page ?? 1;
  const [skills, found] = await Promise.all([
    listSkills(),
    searchTalent({ ...f, verified: f.verified === "1", page }),
  ]);
  const results = found.slice(0, SEARCH_PAGE_SIZE);
  const hasMore = found.length > SEARCH_PAGE_SIZE;
  const pageLink = (n: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(f))
      if (v !== undefined && k !== "page") qs.set(k, String(v));
    qs.set("page", String(n));
    return `/talent?${qs}`;
  };

  return (
    <>
      <PageHeader
        title="Find talent"
        description="Only adults who switched their portfolio on appear here. Skill levels come from work checked on this site."
      />
      <form
        method="get"
        className="mb-8 grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4"
        role="search"
      >
        <div className="sm:col-span-2">
          <Field id="t-q" label="Name or headline">
            {(p) => (
              <Input
                {...p}
                name="q"
                defaultValue={f.q ?? ""}
                maxLength={80}
                placeholder="data analyst"
              />
            )}
          </Field>
        </div>
        <Field id="t-skill" label="Skill">
          {(p) => (
            <Select {...p} name="skill" defaultValue={f.skill ?? ""}>
              <option value="">Any skill</option>
              {skills.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="t-level" label="Minimum skill level">
          {(p) => (
            <Select {...p} name="level" defaultValue={f.level ? String(f.level) : ""}>
              <option value="">Any level</option>
              {[2, 3, 5, 8, 10].map((l) => (
                <option key={l} value={l}>
                  Level {l}+
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="t-status" label="Job status">
          {(p) => (
            <Select {...p} name="status" defaultValue={f.status ?? ""}>
              <option value="">Any status</option>
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {jobStatusLabel[s]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="t-country" label="Country">
          {(p) => <Input {...p} name="country" defaultValue={f.country ?? ""} maxLength={60} />}
        </Field>
        <Field id="t-rating" label="Minimum rating">
          {(p) => (
            <Select {...p} name="rating" defaultValue={f.rating ? String(f.rating) : ""}>
              <option value="">Any rating</option>
              {[3, 4, 4.5].map((r) => (
                <option key={r} value={r}>
                  {r}+ stars
                </option>
              ))}
            </Select>
          )}
        </Field>
        <label className="flex min-h-11 items-center gap-2 self-end text-sm">
          <input
            type="checkbox"
            name="verified"
            value="1"
            defaultChecked={f.verified === "1"}
            className="size-4 accent-primary"
          />
          Verified work only
        </label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit">
            <Search className="size-4" aria-hidden="true" /> Search
          </Button>
          <Button asChild variant="ghost">
            <Link href="/talent">Clear filters</Link>
          </Button>
        </div>
      </form>

      <section aria-labelledby="results-title" className="flex flex-col gap-4">
        <h2 id="results-title" className="text-lg font-semibold">
          {results.length ? `Results${page > 1 ? `, page ${page}` : ""}` : "Results"}
        </h2>
        {results.length === 0 ? (
          <EmptyState
            title="Nobody matches these filters"
            description="Try fewer filters or a lower skill level."
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {results.map((r) => (
              <li key={r.username}>
                <Link
                  href={`/u/${r.username}`}
                  className="m-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="block h-12">
                    <CourseCover slug={`person:${r.username}`} />
                  </span>
                  <span className="flex flex-1 flex-col gap-3 p-5">
                    <span className="flex items-start justify-between gap-3">
                      <span className="flex flex-col">
                        <span className="text-lg font-semibold">{r.display_name}</span>
                        <span className="text-sm text-muted-foreground">@{r.username}</span>
                      </span>
                      {r.review_count ? (
                        <span className="flex flex-col items-end gap-0.5 text-xs text-muted-foreground">
                          <Stars value={r.rating ?? 0} />
                          {r.review_count} {r.review_count === 1 ? "review" : "reviews"}
                        </span>
                      ) : null}
                    </span>
                    {r.headline ? <span className="text-sm">{r.headline}</span> : null}
                    <span className="flex flex-wrap gap-2">
                      {r.job_status ? (
                        <Badge
                          variant={r.job_status === "unemployed_looking" ? "success" : "secondary"}
                        >
                          <Briefcase className="size-3.5" aria-hidden="true" />{" "}
                          {jobStatusLabel[r.job_status]}
                        </Badge>
                      ) : null}
                      {r.city || r.country ? (
                        <Badge variant="outline">
                          <MapPin className="size-3.5" aria-hidden="true" />
                          {[r.city, r.country].filter(Boolean).join(", ")}
                        </Badge>
                      ) : null}
                      {r.verified_count ? (
                        <Badge variant="success">
                          <BadgeCheck className="size-3.5" aria-hidden="true" /> {r.verified_count}{" "}
                          verified
                        </Badge>
                      ) : null}
                    </span>
                    {r.top_skills.length ? (
                      <span className="mt-auto text-xs text-muted-foreground">
                        {r.top_skills
                          .slice(0, 4)
                          .map((s) => `${s.name} ${s.level}`)
                          .join(" · ")}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {page > 1 || hasMore ? (
          <nav aria-label="Result pages" className="flex gap-2">
            {page > 1 ? (
              <Button asChild variant="outline">
                <Link href={pageLink(page - 1)}>Previous page</Link>
              </Button>
            ) : null}
            {hasMore ? (
              <Button asChild variant="outline">
                <Link href={pageLink(page + 1)}>Next page</Link>
              </Button>
            ) : null}
          </nav>
        ) : null}
      </section>
    </>
  );
}
````

## `src/app/(app)/teams/[id]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CircleCheck, ExternalLink, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { TeamChat } from "@/components/teams/team-chat";
import {
  AddTaskForm,
  ContributionForm,
  InviteForm,
  InviteLinkForm,
  RepoForm,
} from "@/components/teams/team-forms";
import { TierBadge } from "@/components/teams/tier-badge";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { requireOnboardedUser } from "@/server/auth";
import {
  removeMemberAction,
  removeRepoAction,
  reviewContributionAction,
  setRoleAction,
  updateTaskAction,
} from "@/server/actions/teams";
import { listProjects } from "@/server/projects";
import { getTeam, type TeamTask } from "@/server/teams";

export const metadata: Metadata = { title: "Team" };

const tabs = [
  { id: "board", label: "Board" },
  { id: "chat", label: "Chat" },
  { id: "work", label: "Projects and contributions" },
  { id: "members", label: "Members" },
] as const;
type Tab = (typeof tabs)[number]["id"];

const columns: { id: TeamTask["status"]; label: string }[] = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "Doing" },
  { id: "done", label: "Done" },
];
const roleLabel = { owner: "Owner", maintainer: "Maintainer", member: "Member" } as const;
const fmt = new Intl.NumberFormat("en");

export default async function TeamPage({ params, searchParams }: PageProps<"/teams/[id]">) {
  const { id } = await params;
  const { user } = await requireOnboardedUser(`/teams/${id}`);
  const team = await getTeam(id);
  if (!team) notFound();
  const query = await searchParams;
  const tab: Tab = tabs.some((t) => t.id === query.tab) ? (query.tab as Tab) : "board";
  const manager = team.myRole !== "member";
  const names = Object.fromEntries(
    team.roster.map((m) => [m.user_id, m.display_name ?? m.username]),
  );
  const teamProjects = (await listProjects()).filter((p) => p.team_allowed);
  const projectTitle = new Map(teamProjects.map((p) => [p.id, p.title]));
  const hackathonTitle = new Map(team.hackathons.map((h) => [h.id, h.title]));
  const openHackathons = team.hackathons
    .filter((h) => h.open)
    .map((h) => ({ id: h.id, title: h.title }));

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/teams" className="m-link hover:text-foreground">
            Teams
          </Link>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold break-words">{team.name}</h1>
          <TierBadge tier={team.tier} />
        </div>
        {team.description ? <p className="text-muted-foreground">{team.description}</p> : null}
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">Team XP</dt>
            <dd className="font-medium tabular-nums">{fmt.format(team.totalXp)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">Members</dt>
            <dd className="font-medium">{team.roster.length}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">Your role</dt>
            <dd className="font-medium">{roleLabel[team.myRole]}</dd>
          </div>
        </dl>
      </header>

      <nav
        aria-label="Team sections"
        className="-mx-1 flex gap-1 overflow-x-auto border-b border-border px-1"
      >
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`/teams/${team.id}?tab=${t.id}`}
            aria-current={tab === t.id ? "page" : undefined}
            className={cn(
              "flex min-h-11 shrink-0 items-center border-b-2 px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              tab === t.id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "board" ? (
        <section aria-label="Task board" className="flex flex-col gap-5">
          <AddTaskForm
            teamId={team.id}
            members={team.roster.map((m) => ({ id: m.user_id, name: names[m.user_id]! }))}
          />
          <div className="grid gap-4 md:grid-cols-3">
            {columns.map((col, ci) => {
              const tasks = team.tasks.filter((t) => t.status === col.id);
              return (
                <section
                  key={col.id}
                  aria-labelledby={`col-${col.id}`}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-3"
                >
                  <h2
                    id={`col-${col.id}`}
                    className="flex items-center justify-between px-1 text-sm font-semibold"
                  >
                    {col.label}
                    <span className="text-xs text-muted-foreground">{tasks.length}</span>
                  </h2>
                  {tasks.length === 0 ? (
                    <p className="px-1 py-4 text-center text-sm text-muted-foreground">
                      Nothing here.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {tasks.map((t) => (
                        <li
                          key={t.id}
                          className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3"
                        >
                          <p className="text-sm font-medium break-words">{t.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {t.assignee_id
                              ? (names[t.assignee_id] ?? "Former member")
                              : "Unassigned"}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {ci > 0 ? (
                              <ActionButton
                                action={updateTaskAction}
                                fields={{
                                  teamId: team.id,
                                  taskId: t.id,
                                  status: columns[ci - 1]!.id,
                                }}
                                variant="ghost"
                                aria-label={`Move "${t.title}" to ${columns[ci - 1]!.label}`}
                              >
                                <ArrowLeft className="size-3.5" aria-hidden="true" />{" "}
                                {columns[ci - 1]!.label}
                              </ActionButton>
                            ) : null}
                            {ci < columns.length - 1 ? (
                              <ActionButton
                                action={updateTaskAction}
                                fields={{
                                  teamId: team.id,
                                  taskId: t.id,
                                  status: columns[ci + 1]!.id,
                                }}
                                variant="ghost"
                                aria-label={`Move "${t.title}" to ${columns[ci + 1]!.label}`}
                              >
                                {columns[ci + 1]!.label}{" "}
                                <ArrowRight className="size-3.5" aria-hidden="true" />
                              </ActionButton>
                            ) : null}
                            {t.created_by === user.id || manager ? (
                              <ActionButton
                                action={updateTaskAction}
                                fields={{ teamId: team.id, taskId: t.id, op: "delete" }}
                                variant="ghost"
                                confirm="Delete this task?"
                                aria-label={`Delete "${t.title}"`}
                              >
                                <Trash2 className="size-3.5" aria-hidden="true" />
                              </ActionButton>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        </section>
      ) : null}

      {tab === "chat" ? (
        <section aria-label="Team chat" className="max-w-3xl">
          <TeamChat teamId={team.id} meId={user.id} names={names} initial={team.messages} />
        </section>
      ) : null}

      {tab === "work" ? (
        <div className="flex flex-col gap-8">
          <section aria-labelledby="team-projects" className="flex flex-col gap-3">
            <h2 id="team-projects" className="text-lg font-semibold">
              Team projects
            </h2>
            {teamProjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">No team projects are published yet.</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {teamProjects.map((p) => {
                  const accepted = new Set(
                    team.contributions
                      .filter((c) => c.project_id === p.id && c.status === "accepted")
                      .map((c) => c.user_id),
                  );
                  const verified = team.verifiedProjectIds.includes(p.id);
                  return (
                    <li
                      key={p.id}
                      className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4"
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        <Link href={`/projects/${p.slug}`} className="m-link font-medium">
                          {p.title}
                        </Link>
                        {verified ? (
                          <Badge variant="success">
                            <CircleCheck className="size-3.5" aria-hidden="true" /> Verified
                          </Badge>
                        ) : null}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {accepted.size} {accepted.size === 1 ? "member has" : "members have"}{" "}
                        accepted contributions.
                        {accepted.size < 2 && !verified ? " Team XP needs at least 2." : ""}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="repos-title" className="flex flex-col gap-3">
            <h2 id="repos-title" className="text-lg font-semibold">
              GitHub repositories
            </h2>
            {team.repos.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {team.repos.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2"
                  >
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="m-link inline-flex min-w-0 items-center gap-1.5 font-mono text-sm break-all text-primary"
                    >
                      <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />{" "}
                      {r.url.replace("https://github.com/", "")}
                    </a>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      {r.project_id ? projectTitle.get(r.project_id) : null}
                      {r.added_by === user.id || manager ? (
                        <ActionButton
                          action={removeRepoAction}
                          fields={{ teamId: team.id, repoId: r.id }}
                          variant="ghost"
                          confirm="Remove this link?"
                          aria-label={`Remove ${r.url}`}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </ActionButton>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No repositories linked yet.</p>
            )}
            <RepoForm
              teamId={team.id}
              projects={teamProjects.map((p) => ({ id: p.id, title: p.title }))}
            />
          </section>

          <section aria-labelledby="contrib-heading" className="flex flex-col gap-3">
            <h2 id="contrib-heading" className="text-lg font-semibold">
              Contributions
            </h2>
            <p className="text-sm text-muted-foreground">
              Log what you did. An owner or maintainer accepts it; nobody accepts their own.
            </p>
            {teamProjects.length > 0 || openHackathons.length > 0 ? (
              <div className="rounded-2xl border border-border bg-card p-4">
                <ContributionForm
                  teamId={team.id}
                  projects={teamProjects.map((p) => ({ id: p.id, title: p.title }))}
                  hackathons={openHackathons}
                />
              </div>
            ) : null}
            {team.contributions.length === 0 ? (
              <EmptyState
                title="No contributions yet"
                description="Contributions appear here once a member logs one."
              />
            ) : (
              <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
                {team.contributions.map((c) => (
                  <li
                    key={c.id}
                    className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium break-words">{c.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {names[c.user_id] ?? "Former member"} ·{" "}
                        {c.project_id
                          ? (projectTitle.get(c.project_id) ?? "Project")
                          : (hackathonTitle.get(c.hackathon_id ?? "") ?? "Hackathon")}
                        {c.link ? (
                          <>
                            {" · "}
                            <a
                              href={c.link}
                              target="_blank"
                              rel="noopener noreferrer nofollow"
                              className="m-link text-primary"
                            >
                              link
                            </a>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {c.status === "pending" ? (
                        manager && c.user_id !== user.id ? (
                          <>
                            <ActionButton
                              action={reviewContributionAction}
                              fields={{ teamId: team.id, contributionId: c.id, decision: "accept" }}
                              variant="default"
                              aria-label={`Accept "${c.title}" by ${names[c.user_id] ?? "member"}`}
                            >
                              Accept
                            </ActionButton>
                            <ActionButton
                              action={reviewContributionAction}
                              fields={{ teamId: team.id, contributionId: c.id, decision: "reject" }}
                              aria-label={`Reject "${c.title}" by ${names[c.user_id] ?? "member"}`}
                            >
                              Reject
                            </ActionButton>
                          </>
                        ) : (
                          <Badge variant="secondary">Waiting for review</Badge>
                        )
                      ) : c.status === "accepted" ? (
                        <Badge variant="success">Accepted</Badge>
                      ) : (
                        <Badge variant="danger">Rejected</Badge>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}

      {tab === "members" ? (
        <div className="flex flex-col gap-8">
          <section aria-labelledby="members-title" className="flex flex-col gap-3">
            <h2 id="members-title" className="text-lg font-semibold">
              Members
            </h2>
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {team.roster.map((m) => (
                <li
                  key={m.user_id}
                  className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-medium">
                      {m.display_name ?? m.username}
                      {m.user_id === user.id ? (
                        <span className="ml-2 text-xs text-primary">You</span>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      @{m.username} · {roleLabel[m.role]}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {team.myRole === "owner" && m.user_id !== user.id ? (
                      <>
                        {m.role === "member" ? (
                          <ActionButton
                            action={setRoleAction}
                            fields={{ teamId: team.id, userId: m.user_id, role: "maintainer" }}
                            aria-label={`Make ${m.username} a maintainer`}
                          >
                            Make maintainer
                          </ActionButton>
                        ) : (
                          <ActionButton
                            action={setRoleAction}
                            fields={{ teamId: team.id, userId: m.user_id, role: "member" }}
                            aria-label={`Make ${m.username} a member`}
                          >
                            Make member
                          </ActionButton>
                        )}
                        <ActionButton
                          action={setRoleAction}
                          fields={{ teamId: team.id, userId: m.user_id, role: "owner" }}
                          confirm={`Hand ownership to @${m.username}? You become a maintainer.`}
                          aria-label={`Make ${m.username} the owner`}
                        >
                          Make owner
                        </ActionButton>
                      </>
                    ) : null}
                    {m.user_id !== user.id &&
                    (team.myRole === "owner" ||
                      (team.myRole === "maintainer" && m.role === "member")) ? (
                      <ActionButton
                        action={removeMemberAction}
                        fields={{ teamId: team.id, userId: m.user_id }}
                        confirm={`Remove @${m.username} from the team?`}
                        aria-label={`Remove ${m.username}`}
                      >
                        Remove
                      </ActionButton>
                    ) : null}
                    {m.user_id === user.id ? (
                      <ActionButton
                        action={removeMemberAction}
                        fields={{ teamId: team.id, userId: user.id }}
                        confirm="Leave this team?"
                      >
                        Leave team
                      </ActionButton>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {manager ? (
            <section
              aria-labelledby="invite-title"
              className="flex max-w-2xl flex-col gap-4 rounded-2xl border border-border bg-card p-5"
            >
              <h2 id="invite-title" className="text-lg font-semibold">
                Invite people
              </h2>
              <InviteForm teamId={team.id} />
              <InviteLinkForm teamId={team.id} />
              {team.pendingInvites.length > 0 ? (
                <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                  {team.pendingInvites.map((i) => (
                    <li key={i.id}>
                      {i.link ? "Invite link" : `@${i.username ?? "unknown"}`} · waiting until{" "}
                      {new Date(i.expires_at).toISOString().slice(0, 10)}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
````

## `src/app/(app)/teams/join/[token]/page.tsx`

````tsx
import type { Metadata } from "next";
import { createHash } from "node:crypto";
import { PageHeader } from "@/components/app/page-header";
import { ActionButton } from "@/components/teams/action-button";
import { requireOnboardedUser } from "@/server/auth";
import { joinByLinkAction } from "@/server/actions/teams";
import { createSupabaseAdminClient } from "@/server/supabase/admin";

export const metadata: Metadata = { title: "Join a team" };

/** Opening a link never joins by itself: the learner confirms with a button (a POST). */
export default async function JoinTeamPage({ params }: PageProps<"/teams/join/[token]">) {
  const { token } = await params;
  await requireOnboardedUser(`/teams/join/${encodeURIComponent(token)}`);
  let teamName: string | null = null;
  if (/^[A-Za-z0-9_-]{20,64}$/.test(token)) {
    const admin = createSupabaseAdminClient();
    const { data } = await admin
      .from("team_invites")
      .select("expires_at, status, teams (name)")
      .eq("token_hash", createHash("sha256").update(token).digest("hex"))
      .maybeSingle();
    const team = data
      ? ((Array.isArray(data.teams) ? data.teams[0] : data.teams) as { name: string } | null)
      : null;
    if (data && data.status === "pending" && new Date(data.expires_at) > new Date() && team)
      teamName = team.name;
  }
  if (!teamName) {
    return (
      <PageHeader
        title="This invite link does not work"
        description="It may have expired or been replaced. Ask the team for a new link."
      />
    );
  }
  return (
    <>
      <PageHeader
        title={`Join ${teamName}?`}
        description="You will see the team's board, chat and contributions, and can work on team projects with them."
      />
      <ActionButton
        action={joinByLinkAction}
        fields={{ token }}
        variant="default"
        size="default"
        pendingLabel="Joining…"
      >
        Join {teamName}
      </ActionButton>
    </>
  );
}
````

## `src/app/(app)/teams/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Users } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { CreateTeamForm } from "@/components/teams/team-forms";
import { TierBadge } from "@/components/teams/tier-badge";
import { requireOnboardedUser } from "@/server/auth";
import { respondToInviteAction } from "@/server/actions/teams";
import { listMyInvites, listMyTeams } from "@/server/teams";

export const metadata: Metadata = { title: "Teams" };

const roleLabel = { owner: "Owner", maintainer: "Maintainer", member: "Member" } as const;
const fmt = new Intl.NumberFormat("en");

export default async function TeamsPage() {
  await requireOnboardedUser("/teams");
  const [teams, invites] = await Promise.all([listMyTeams(), listMyInvites()]);
  return (
    <>
      <PageHeader
        title="Teams"
        description="Build team projects together: plan on the board, talk in the chat, log contributions. Team XP comes from verified team projects."
      />

      {invites.length > 0 ? (
        <section aria-labelledby="invites-title" className="mb-8 flex flex-col gap-3">
          <h2 id="invites-title" className="text-lg font-semibold">
            Invites for you
          </h2>
          <ul className="flex flex-col gap-2">
            {invites.map((i) => (
              <li
                key={i.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-accent px-4 py-3 text-accent-foreground"
              >
                <span className="flex items-center gap-2">
                  <Mail className="size-4" aria-hidden="true" />
                  <span>
                    Join <strong>{i.teamName}</strong>
                  </span>
                </span>
                <span className="flex gap-2">
                  <ActionButton
                    action={respondToInviteAction}
                    fields={{ inviteId: i.id, decision: "accept" }}
                    variant="default"
                    aria-label={`Accept invite to ${i.teamName}`}
                  >
                    Accept
                  </ActionButton>
                  <ActionButton
                    action={respondToInviteAction}
                    fields={{ inviteId: i.id, decision: "decline" }}
                    aria-label={`Decline invite to ${i.teamName}`}
                  >
                    Decline
                  </ActionButton>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="my-teams" className="mb-10 flex flex-col gap-4">
        <h2 id="my-teams" className="text-lg font-semibold">
          Your teams
        </h2>
        {teams.length === 0 ? (
          <EmptyState
            icon={<Users className="size-5" aria-hidden="true" />}
            title="You are not in a team yet"
            description="Create one below, or ask a team for an invite."
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {teams.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/teams/${t.id}`}
                  className="m-lift flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="text-lg font-semibold">{t.name}</span>
                    <TierBadge tier={t.tier} />
                  </span>
                  {t.description ? (
                    <span className="line-clamp-2 text-sm text-muted-foreground">
                      {t.description}
                    </span>
                  ) : null}
                  <span className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span>{roleLabel[t.role]}</span>
                    <span>
                      {t.memberCount} {t.memberCount === 1 ? "member" : "members"}
                    </span>
                    <span className="tabular-nums">{fmt.format(t.totalXp)} team XP</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-labelledby="create-title"
        className="max-w-xl rounded-2xl border border-border bg-card p-5"
      >
        <h2 id="create-title" className="mb-4 text-lg font-semibold">
          Create a team
        </h2>
        <CreateTeamForm />
      </section>
    </>
  );
}
````

## `src/app/(auth)/forgot-password/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Reset your password"
      description="Enter the email you signed up with. We will send you a link to choose a new password."
      footer={
        <Link href="/sign-in" className="m-link font-medium text-primary">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
````

## `src/app/(auth)/layout.tsx`

````tsx
import { SitePhoto } from "@/components/marketing/site-photo";
import { photos } from "@/config/photos";

// Auth pages read the request (search params, session), so they render per request.
export const instant = false;

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
      <div className="mx-auto w-full max-w-md lg:mx-0">{children}</div>
      <SitePhoto
        photo={photos.learning}
        sizes="(min-width: 1024px) 600px, 0px"
        className="for-learners hidden aspect-[4/5] lg:block"
      />
      <SitePhoto
        photo={photos.hiring}
        sizes="(min-width: 1024px) 600px, 0px"
        className="for-hirers hidden aspect-[4/5] lg:block"
      />
    </div>
  );
}
````

## `src/app/(auth)/reset-password/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { FormMessage } from "@/components/forms/form-message";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage() {
  const user = await getSessionUser();
  return (
    <AuthCard title="Choose a new password">
      {user ? (
        <ResetPasswordForm />
      ) : (
        <>
          <FormMessage
            state={{
              status: "error",
              message: "This reset link has expired or was opened in another browser.",
            }}
          />
          <Link href="/forgot-password" className="m-link text-sm font-medium text-primary">
            Request a new link
          </Link>
        </>
      )}
    </AuthCard>
  );
}
````

## `src/app/(auth)/sign-in/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AudienceSwitch, audienceOf } from "@/components/auth/audience-switch";
import { AuthCard, OrDivider } from "@/components/auth/auth-card";
import { GoogleButton } from "@/components/auth/google-button";
import { SignInForm } from "@/components/auth/sign-in-form";
import { FormMessage } from "@/components/forms/form-message";
import { safeNextPath } from "@/lib/redirect";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Sign in" };

const errors: Record<string, string> = {
  link: "That link is invalid or has expired. Please try again.",
  google:
    "Google sign-in did not finish. Try again, or sign in with your email and password instead.",
};

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const audience = audienceOf(params.as);
  const hire = audience === "hire";
  const next = safeNextPath(params.next, hire ? "/hire" : "/dashboard");
  if (await getSessionUser()) redirect(next);
  const error = typeof params.error === "string" ? errors[params.error] : undefined;

  return (
    <div data-portal={hire ? "hire" : undefined} className="flex flex-col gap-6">
      <AudienceSwitch active={audience} path="/sign-in" />
      <AuthCard
        title={hire ? "Sign in to hire" : "Sign in"}
        description={
          hire
            ? "Open your Hire portal: find skilled people, invite them, then message and video call."
            : "Welcome back. Continue where you left off."
        }
        footer={
          <>
            New here?{" "}
            <Link
              href={hire ? "/sign-up?as=hire" : "/sign-up"}
              className="m-link font-medium text-primary"
            >
              {hire ? "Create a hiring account" : "Create an account"}
            </Link>
          </>
        }
      >
        {error ? <FormMessage state={{ status: "error", message: error }} /> : null}
        <GoogleButton next={next} label="Continue with Google" />
        <OrDivider />
        <SignInForm next={next} />
      </AuthCard>
    </div>
  );
}
````

## `src/app/(auth)/sign-up/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AudienceSwitch, audienceOf } from "@/components/auth/audience-switch";
import { AuthCard, OrDivider } from "@/components/auth/auth-card";
import { GoogleButton } from "@/components/auth/google-button";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { FormMessage } from "@/components/forms/form-message";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const params = await searchParams;
  const audience = audienceOf(params.as);
  const hire = audience === "hire";
  if (await getSessionUser()) redirect(hire ? "/hire" : "/dashboard");
  const blocked = params.blocked === "age";

  return (
    <div data-portal={hire ? "hire" : undefined} className="flex flex-col gap-6">
      <AudienceSwitch active={audience} path="/sign-up" />
      <AuthCard
        title={hire ? "Start hiring" : "Create your account"}
        description={
          hire
            ? "Free to search skilled people and invite them. Hiring accounts are for adults (18+)."
            : "Free to learn and practise. You need to be 13 or older."
        }
        footer={
          <>
            Already have an account?{" "}
            <Link
              href={hire ? "/sign-in?as=hire" : "/sign-in"}
              className="m-link font-medium text-primary"
            >
              Sign in
            </Link>
          </>
        }
      >
        {blocked ? (
          <FormMessage
            state={{
              status: "error",
              message:
                "You need to be 13 or older to use this site. We did not keep any of your details.",
            }}
          />
        ) : null}
        <GoogleButton
          next={hire ? "/onboarding?as=hire" : "/onboarding"}
          label="Sign up with Google"
        />
        <OrDivider />
        <SignUpForm audience={audience} />
      </AuthCard>
    </div>
  );
}
````

## `src/app/courses/[course]/[lesson]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { Markdown } from "@/components/content/markdown";
import { CourseSidebar } from "@/components/courses/course-sidebar";
import { CourseTabs } from "@/components/courses/course-tabs";
import { PrevNext } from "@/components/courses/prev-next";
import { CompleteLesson } from "@/components/learn/complete-lesson";
import { QuizForm } from "@/components/learn/quiz-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { findTutorialCourse } from "@/config/courses";
import { getOwnProfile, getSessionUser } from "@/server/auth";
import { getCompletedLessonIds, getLesson, hasPassedQuiz } from "@/server/content";
import { getTutorial } from "@/server/tutorials";

export async function generateMetadata({
  params,
}: PageProps<"/courses/[course]/[lesson]">): Promise<Metadata> {
  const { course, lesson } = await params;
  const data = await getLesson(lesson);
  const meta = findTutorialCourse(course);
  return { title: data ? `${data.lesson.title}${meta ? ` · ${meta.short}` : ""}` : "Course" };
}

export default async function CoursePage({ params }: PageProps<"/courses/[course]/[lesson]">) {
  const { course, lesson: lessonSlug } = await params;
  const [tutorial, data, user] = await Promise.all([
    getTutorial(course),
    getLesson(lessonSlug),
    getSessionUser(),
  ]);
  // The page must exist, be published, and belong to this course.
  if (!tutorial || !data || data.course.slug !== tutorial.slug) notFound();
  const { lesson, quiz } = data;

  const [completed, profile, passed] = await Promise.all([
    user ? getCompletedLessonIds() : Promise.resolve(new Set<string>()),
    user ? getOwnProfile() : Promise.resolve(null),
    user && quiz ? hasPassedQuiz(quiz.id) : Promise.resolve(false),
  ]);
  const index = tutorial.pages.findIndex((p) => p.id === lesson.id);
  const prev = index > 0 ? tutorial.pages[index - 1]! : null;
  const next = index >= 0 && index < tutorial.pages.length - 1 ? tutorial.pages[index + 1]! : null;
  const canLearn = Boolean(user && profile?.onboarded_at);
  const here = `/courses/${tutorial.slug}/${lesson.slug}`;
  const accent = findTutorialCourse(tutorial.slug)?.accent ?? "teal";
  const done = completed.has(lesson.id);
  const doneCount = tutorial.pages.filter((p) => completed.has(p.id)).length;

  return (
    <div className={`accent-${accent}`}>
      <CourseTabs active={tutorial.slug} />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-10">
        <aside className="min-w-0">
          <CourseSidebar tutorial={tutorial} activeSlug={lesson.slug} completed={completed} />
        </aside>

        <article className="flex min-w-0 flex-col gap-8">
          <PrevNext courseSlug={tutorial.slug} prev={prev} next={next} />

          <header className="flex flex-col gap-4 border-b border-border pb-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <span className="font-semibold text-primary">{tutorial.title}</span>
              <span>
                Page {index + 1} of {tutorial.pages.length}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-4" aria-hidden="true" /> {lesson.estimated_minutes} min
              </span>
              {lesson.is_sample ? <Badge variant="sample">Sample</Badge> : null}
              {done ? <Badge>Completed</Badge> : null}
            </div>
            <h1 className="text-4xl font-bold text-balance sm:text-5xl">{lesson.title}</h1>
            {lesson.summary ? (
              <p className="max-w-[65ch] text-lg text-muted-foreground">{lesson.summary}</p>
            ) : null}
            {user ? (
              <div className="flex max-w-sm flex-col gap-1.5">
                <p className="text-sm text-muted-foreground">
                  {doneCount}/{tutorial.pages.length} pages completed in this course
                </p>
                <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-border/70">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${tutorial.pages.length ? Math.round((100 * doneCount) / tutorial.pages.length) : 0}%`,
                    }}
                  />
                </div>
              </div>
            ) : null}
          </header>

          <Markdown source={lesson.body_md} className="max-w-[72ch]" tryIt />

          {quiz && quiz.questions.length > 0 ? (
            <section
              aria-labelledby="exercise-title"
              className="flex max-w-[72ch] flex-col gap-5 rounded-2xl border border-border bg-muted p-5 sm:p-7"
            >
              <h2 id="exercise-title" className="text-2xl font-bold">
                Test yourself
              </h2>
              {canLearn ? (
                <QuizForm
                  quizId={quiz.id}
                  lessonSlug={lesson.slug}
                  passPercent={quiz.pass_percent}
                  questions={quiz.questions}
                  alreadyPassed={passed}
                />
              ) : (
                <div className="flex flex-col items-start gap-3">
                  <p>
                    {user
                      ? "Finish setting up your account to answer the questions."
                      : "Sign in to answer the questions and save your progress."}
                  </p>
                  <Button asChild>
                    <Link href={user ? "/onboarding" : `/sign-in?next=${encodeURIComponent(here)}`}>
                      {user ? "Finish setting up" : "Sign in to test yourself"}
                    </Link>
                  </Button>
                </div>
              )}
            </section>
          ) : null}

          {canLearn ? (
            <div className="max-w-[72ch]">
              <CompleteLesson
                lessonId={lesson.id}
                lessonSlug={lesson.slug}
                completed={done}
                nextHref={next ? `/courses/${tutorial.slug}/${next.slug}` : null}
                pathHref={`/courses/${tutorial.slug}`}
              />
            </div>
          ) : null}

          <div className="border-t border-border pt-6">
            <PrevNext courseSlug={tutorial.slug} prev={prev} next={next} />
          </div>
        </article>
      </div>
    </div>
  );
}
````

## `src/app/courses/[course]/page.tsx`

````tsx
import { notFound, redirect } from "next/navigation";
import { getTutorial } from "@/server/tutorials";

/** A course's home is its first page. */
export default async function CourseHome({ params }: PageProps<"/courses/[course]">) {
  const { course } = await params;
  const tutorial = await getTutorial(course);
  const first = tutorial?.pages[0];
  if (!tutorial || !first) notFound();
  redirect(`/courses/${tutorial.slug}/${first.slug}`);
}
````

## `src/app/courses/layout.tsx`

````tsx
// Course pages show the visitor's own progress, so they render per request.
export const instant = false;

export default function CoursesLayout({ children }: LayoutProps<"/courses">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
````

## `src/app/courses/page.tsx`

````tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CourseTabs } from "@/components/courses/course-tabs";
import { Badge } from "@/components/ui/badge";
import { tutorialCourses } from "@/config/courses";
import { getTutorialSummaries } from "@/server/tutorials";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const summaries = await getTutorialSummaries();

  return (
    <>
      <CourseTabs />
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="mb-10 flex max-w-2xl flex-col gap-3">
          <h1 className="text-4xl font-bold text-balance sm:text-5xl">Courses</h1>
          <p className="text-lg text-muted-foreground">
            Short pages with examples you can copy, and a quick check at the end of each page. Read
            them in order or jump to the topic you need.
          </p>
        </header>
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {tutorialCourses.map((c) => {
            const s = summaries.get(c.slug);
            const href = s?.firstSlug ? `/courses/${c.slug}/${s.firstSlug}` : `/courses/${c.slug}`;
            return (
              <li key={c.slug}>
                <Link
                  href={href}
                  className="group flex h-full flex-col gap-3 rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background focus-visible:outline-none"
                >
                  <span className="relative block aspect-[5/2] overflow-hidden rounded-2xl border border-border bg-stage">
                    <Image
                      src={c.cover}
                      alt=""
                      width={1280}
                      height={517}
                      sizes="(min-width: 1280px) 300px, (min-width: 640px) 50vw, 100vw"
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </span>
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-display text-2xl font-bold group-hover:text-primary">
                      {c.short}
                    </span>
                    {s?.isSample ? <Badge variant="sample">Sample</Badge> : null}
                  </span>
                  <span className="text-muted-foreground">{c.blurb}</span>
                  <span className="mt-auto flex items-center justify-between gap-2 pt-1 text-sm">
                    <span className="text-muted-foreground">
                      {s ? `${s.pages} pages` : "Coming soon"}
                    </span>
                    <span className="font-semibold">Free</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
````

## `src/app/credits/page.tsx`

````tsx
import type { Metadata } from "next";
import { logoCredits, photos } from "@/config/photos";

export const metadata: Metadata = {
  title: "Picture credits",
  description: "Where the photographs and logos on this site come from, and their licences.",
};

export default function CreditsPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <header className="flex flex-col gap-3">
        <h1 className="text-4xl font-bold">Picture credits</h1>
        <p className="text-lg text-muted-foreground">
          The photographs and logos on this site come from Wikimedia Commons. We thank the people
          who shared them. Course covers and profile banners are drawn by our own code.
        </p>
      </header>

      <section aria-labelledby="photos-title" className="flex flex-col gap-4">
        <h2 id="photos-title" className="text-2xl font-bold">
          Photographs
        </h2>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {Object.values(photos).map((p) => (
            <li key={p.src} className="flex flex-col gap-1 p-5">
              <p className="font-semibold">{p.title}</p>
              <p className="text-sm text-muted-foreground">
                By {p.author}. Licence:{" "}
                {p.licenseUrl ? (
                  <a href={p.licenseUrl} className="m-link text-primary" rel="license noopener">
                    {p.license}
                  </a>
                ) : (
                  p.license
                )}
                . Resized for this site.
              </p>
              <a href={p.source} className="m-link w-fit text-sm text-primary" rel="noopener">
                View the original on Wikimedia Commons
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="logos-title" className="flex flex-col gap-4">
        <h2 id="logos-title" className="text-2xl font-bold">
          Logos
        </h2>
        <p className="text-muted-foreground">
          The logos name the course they belong to. Each logo and name belongs to its project; this
          site is not endorsed by them.
        </p>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {logoCredits.map((l) => (
            <li key={l.name} className="flex flex-col gap-1 p-5">
              <p className="font-semibold">{l.name}</p>
              <p className="text-sm text-muted-foreground">
                {l.owner}. {l.license}.
              </p>
              <a href={l.source} className="m-link w-fit text-sm text-primary" rel="noopener">
                View on Wikimedia Commons
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="banners-title" className="flex flex-col gap-4">
        <h2 id="banners-title" className="text-2xl font-bold">
          Course banners
        </h2>
        <p className="text-muted-foreground">
          The Python, NumPy, Pandas and C++ banners on the course cards were made for this site. The
          logos shown in them belong to their projects, as listed above.
        </p>
      </section>
    </div>
  );
}
````

## `src/app/error.tsx`

````tsx
"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/states/error-state";
import { Button } from "@/components/ui/button";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Phase 1+: send to error monitoring. Never show error details to users.
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
      <ErrorState
        description="This page could not load. Please try again."
        action={
          <Button variant="outline" onClick={() => retry()}>
            Try again
          </Button>
        }
      />
    </div>
  );
}
````

## `src/app/globals.css`

````css
@import "tailwindcss";
@import "tw-animate-css";

/* Class-based dark mode (set before paint by the inline theme script). */
@custom-variant dark (&:where(.dark, .dark *));

/*
 * Design tokens (shadcn/ui naming), taken from the brand logo:
 * paper white and mint washes, Forest for actions, Ink (dark green) for text,
 * Leaf (the logo's bright green) for decoration only, never for text.
 * Text/background pairs meet WCAG 2.2 AA (4.5:1) contrast.
 */
:root {
  --radius: 0.75rem;
  --background: #ffffff;
  --foreground: #0f2e24;
  --card: #ffffff;
  --card-foreground: var(--foreground);
  --popover: #ffffff;
  --popover-foreground: var(--foreground);
  --primary: #08744c;
  --primary-foreground: #ffffff;
  --secondary: #e4f6ea;
  --secondary-foreground: #0b5e3e;
  --muted: #f3fbf5;
  --muted-foreground: #4a6358;
  --accent: #e4f6ea;
  --accent-foreground: #0b5e3e;
  --destructive: oklch(0.55 0.21 27);
  --destructive-foreground: oklch(0.99 0 0);
  --warning: oklch(0.77 0.15 75);
  --warning-foreground: oklch(0.42 0.1 60);
  --success: oklch(0.55 0.13 150);
  --success-foreground: oklch(0.38 0.09 152);
  --bronze: oklch(0.5 0.11 55);
  --silver: oklch(0.48 0.015 250);
  --gold: oklch(0.52 0.11 85);
  --border: #d6ebdd;
  --input: #c2dfcc;
  --ring: #08744c;
  /* Decoration only (particles, flames, progress fills). */
  --leaf: #1fdb78;
  --lime: #8ef07e;
  /* Video call stage: deep forest in both themes so faces read well. */
  --stage: #06170f;
  --stage-foreground: #e6f5ec;
}

.dark {
  --background: #0b1f18;
  --foreground: #e6f5ec;
  --card: #10291f;
  --card-foreground: var(--foreground);
  --popover: #10291f;
  --popover-foreground: var(--foreground);
  --primary: #3ddc8e;
  --primary-foreground: #04241a;
  --secondary: #163327;
  --secondary-foreground: #dcf3e5;
  --muted: #10291f;
  --muted-foreground: #9dbbae;
  --accent: #163327;
  --accent-foreground: #dcf3e5;
  --destructive: oklch(0.72 0.17 25);
  --destructive-foreground: oklch(0.2 0.05 25);
  --warning: oklch(0.8 0.14 80);
  --warning-foreground: oklch(0.86 0.12 85);
  --success: oklch(0.74 0.15 152);
  --success-foreground: oklch(0.85 0.12 152);
  --bronze: oklch(0.78 0.11 60);
  --silver: oklch(0.82 0.015 250);
  --gold: oklch(0.85 0.13 88);
  --border: #1f4134;
  --input: #2a5141;
  --ring: #3ddc8e;
  --leaf: #2fe58a;
  --lime: #9af58c;
  --stage: #03100a;
  --stage-foreground: #e6f5ec;
}

/*
 * Hire portal: a calmer "workspace" look for people who hire. Any page that
 * contains [data-portal="hire"] switches the whole window (header and footer
 * too): cool paper greys, Ink for actions, and Lime highlights in dark mode.
 * Same names as the main tokens, so every component follows.
 */
:root:has([data-portal="hire"]) {
  --background: #f3f6f4;
  --card: #ffffff;
  --popover: #ffffff;
  --primary: #0f2e24;
  --primary-foreground: #ffffff;
  --secondary: #e6ede8;
  --secondary-foreground: #0f2e24;
  --muted: #eaf0ec;
  --muted-foreground: #46594f;
  --accent: #e9f6cf;
  --accent-foreground: #2c4a0c;
  --border: #d5e0d9;
  --input: #bfcfc5;
  --ring: #0f2e24;
  --portal: #0f2e24;
  --portal-foreground: #f1f7f3;
  --portal-muted: #b9cdc2;
  --portal-highlight: #c6f36f;
}
:root.dark:has([data-portal="hire"]) {
  --background: #070e0b;
  --card: #0e1814;
  --popover: #0e1814;
  --primary: #c6f36f;
  --primary-foreground: #10200a;
  --secondary: #15221c;
  --secondary-foreground: #e4eee8;
  --muted: #0e1814;
  --muted-foreground: #a2b5ab;
  --accent: #1d2d15;
  --accent-foreground: #d7f3a4;
  --border: #1f2f28;
  --input: #2d4037;
  --ring: #c6f36f;
  --portal: #0b1511;
  --portal-foreground: #eef5f0;
  --portal-muted: #a2b5ab;
  --portal-highlight: #c6f36f;
}

@theme inline {
  --font-sans: var(--font-body), ui-sans-serif, system-ui, sans-serif;
  --font-display: var(--font-heading), var(--font-body), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-code), ui-monospace, monospace;
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  --color-bronze: var(--bronze);
  --color-silver: var(--silver);
  --color-gold: var(--gold);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-leaf: var(--leaf);
  --color-lime: var(--lime);
  --color-stage: var(--stage);
  --color-stage-foreground: var(--stage-foreground);
  --color-portal: var(--portal);
  --color-portal-foreground: var(--portal-foreground);
  --color-portal-muted: var(--portal-muted);
  --color-portal-highlight: var(--portal-highlight);
}

@layer base {
  * {
    @apply border-border;
  }
  html {
    @apply bg-background;
  }
  body {
    @apply bg-background font-sans text-foreground antialiased;
  }
  /* Headings carry the personality: Bricolage Grotesque, slightly narrow and tight. */
  h1,
  h2,
  h3 {
    font-family: var(--font-display);
    font-stretch: 96%;
    letter-spacing: -0.02em;
  }
  ::selection {
    @apply bg-primary/20;
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-delay: 0ms !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
}

/* ---------------------------------------------------------------------------
 * Motion layer: quiet hover/press feedback and a one-time hero entrance.
 * Transform and opacity only. Everything rests under reduced motion.
 * ------------------------------------------------------------------------ */
@layer components {
  /* A card that is a link lifts 2px and its border darkens a step. */
  .m-lift {
    transition:
      transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
      border-color 180ms ease,
      box-shadow 180ms ease;
  }
  @media (hover: hover) and (pointer: fine) {
    .m-lift:hover {
      transform: translateY(-2px);
      border-color: color-mix(in oklch, var(--foreground) 22%, var(--border));
      box-shadow: 0 12px 24px -12px color-mix(in oklch, var(--foreground) 12%, transparent);
    }
  }
  .m-lift:focus-visible {
    transform: translateY(-2px);
  }

  /* Text links draw their underline on hover. */
  .m-link {
    background-image: linear-gradient(currentColor, currentColor);
    background-size: 0% 1px;
    background-position: 0 100%;
    background-repeat: no-repeat;
    transition: background-size 180ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .m-link:hover,
  .m-link:focus-visible {
    background-size: 100% 1px;
  }

  /* Hero entrance: once per load, words rise 12px and fade in, staggered by --d. */
  .m-enter {
    animation: m-rise 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
    animation-delay: calc(var(--d, 0) * 90ms);
  }
}

@layer components {
  /* Ringing: soft leaf-green rings grow out of a call avatar. */
  .m-ring {
    position: relative;
    isolation: isolate;
  }
  .m-ring::before,
  .m-ring::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: 9999px;
    border: 2px solid var(--leaf);
    animation: m-pulse 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
  }
  .m-ring::after {
    animation-delay: 1.2s;
  }
}

@media (prefers-reduced-motion: reduce) {
  .m-enter,
  .m-ring::before,
  .m-ring::after {
    animation: none;
  }
}

@keyframes m-pulse {
  from {
    opacity: 0.7;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(1.7);
  }
}

@keyframes m-rise {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* ---------------------------------------------------------------------------
 * Lesson prose (Markdown). One type scale, code on a quiet surface.
 * ------------------------------------------------------------------------ */
@layer components {
  .md {
    font-size: 1.0625rem;
    line-height: 1.75;
    color: var(--foreground);
    max-width: 68ch;
  }
  .md > * + * {
    margin-top: 1.1em;
  }
  .md h2 {
    margin-top: 2.2em;
    font-size: 1.375rem;
    line-height: 1.3;
    font-weight: 600;
    letter-spacing: -0.015em;
  }
  .md h3 {
    margin-top: 1.8em;
    font-size: 1.125rem;
    font-weight: 600;
  }
  .md strong {
    font-weight: 600;
  }
  .md a {
    color: var(--primary);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .md ul,
  .md ol {
    padding-left: 1.4em;
  }
  .md ul {
    list-style: disc;
  }
  .md ol {
    list-style: decimal;
  }
  .md li + li {
    margin-top: 0.35em;
  }
  .md :not(pre) > code {
    font-family: var(--font-mono);
    font-size: 0.88em;
    padding: 0.12em 0.4em;
    border-radius: 0.35rem;
    background: var(--muted);
    border: 1px solid var(--border);
  }
  .md pre {
    font-family: var(--font-mono);
    font-size: 0.875rem;
    line-height: 1.65;
    padding: 1rem 1.15rem;
    border-radius: 0.75rem;
    background: var(--muted);
    border: 1px solid var(--border);
    overflow-x: auto;
  }
  .md blockquote {
    border-left: 3px solid var(--primary);
    padding-left: 1rem;
    color: var(--muted-foreground);
  }
  .md-table {
    overflow-x: auto;
  }
  .md table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.95rem;
  }
  .md th,
  .md td {
    text-align: left;
    padding: 0.55rem 0.75rem;
    border-bottom: 1px solid var(--border);
  }
  .md th {
    font-weight: 600;
    color: var(--muted-foreground);
  }
}

/* ---------------------------------------------------------------------------
 * Course accents (decorative only: bars, markers, dots — never body text).
 * ------------------------------------------------------------------------ */
.accent-blue {
  --course: oklch(0.55 0.14 255);
}
.accent-teal {
  --course: oklch(0.55 0.1 180);
}
.accent-amber {
  --course: oklch(0.7 0.15 70);
}
.accent-rose {
  --course: oklch(0.58 0.17 15);
}
.dark .accent-blue {
  --course: oklch(0.72 0.12 255);
}
.dark .accent-teal {
  --course: oklch(0.78 0.11 180);
}
.dark .accent-amber {
  --course: oklch(0.8 0.14 75);
}
.dark .accent-rose {
  --course: oklch(0.72 0.14 15);
}

/* Code examples in lessons: a labelled box with a copy button. */
@layer components {
  .md .code-box {
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    overflow: hidden;
    background: var(--muted);
  }
  .md .code-box pre {
    border: 0;
    border-radius: 0;
    margin: 0;
  }
  .md .code-box-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.35rem 0.5rem 0.35rem 1rem;
    border-bottom: 1px solid var(--border);
    background: var(--card);
    font-size: 0.75rem;
    color: var(--muted-foreground);
  }
}

/* Pages shared by both audiences (sign-in, sign-up) show the matching picture.
 * Unlayered on purpose, so it wins over responsive display utilities. */
:root:has([data-portal="hire"]) .for-learners,
:root:not(:has([data-portal="hire"])) .for-hirers {
  display: none;
}
````

## `src/app/hackathons/[slug]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Megaphone, Settings2, Users } from "lucide-react";
import { Markdown } from "@/components/content/markdown";
import {
  MedalBadge,
  PhaseBadge,
  StatusBadge,
  Timeline,
  formatWhen,
} from "@/components/hackathons/hackathon-bits";
import { EntryForm, RegisterForm } from "@/components/hackathons/hackathon-forms";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { hackathonPhase } from "@/lib/validation/hackathons";
import { getOwnProfile, getSessionUser, isAdmin } from "@/server/auth";
import { withdrawAction } from "@/server/actions/hackathons";
import {
  getHackathon,
  getMyFeedback,
  getMyRegistration,
  getPublicResults,
} from "@/server/hackathons";
import { listMyTeams } from "@/server/teams";

export async function generateMetadata({
  params,
}: PageProps<"/hackathons/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const h = await getHackathon(slug);
  return { title: h?.title ?? "Hackathon", description: h?.summary || undefined };
}

export default async function HackathonPage({ params }: PageProps<"/hackathons/[slug]">) {
  const { slug } = await params;
  const user = await getSessionUser();
  const h = await getHackathon(slug);
  if (!h) notFound();
  const [profile, admin] = await Promise.all([
    user ? getOwnProfile() : null,
    user ? isAdmin() : false,
  ]);
  const tz = profile?.timezone ?? "UTC";
  const phase = hackathonPhase(h);
  const organizer = Boolean(user && (h.created_by === user.id || admin));
  const [registration, teams, results] = await Promise.all([
    user && profile?.onboarded_at ? getMyRegistration(h.id) : null,
    user && profile?.onboarded_at ? listMyTeams() : [],
    phase === "results" ? getPublicResults(h.id) : [],
  ]);
  const feedback =
    phase === "results" && registration?.entry ? await getMyFeedback(registration.entry.id) : [];
  const myTeam = registration?.team_id ? teams.find((t) => t.id === registration.team_id) : null;
  const canManageEntry = registration
    ? registration.team_id === null || (myTeam ? myTeam.role !== "member" : false)
    : false;
  const managedTeams = teams
    .filter((t) => t.role !== "member")
    .map((t) => ({ id: t.id, name: t.name, memberCount: t.memberCount }));
  const open = phase === "registration" || phase === "building";
  const maxScore = h.criteria.reduce((n, c) => n + c.weight, 0);
  const here = `/hackathons/${h.slug}`;

  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <header className="flex flex-col gap-4">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/hackathons" className="m-link hover:text-foreground">
            Hackathons
          </Link>
        </nav>
        <div className="flex flex-wrap items-center gap-2">
          {h.status === "published" || h.status === "results_published" ? (
            <PhaseBadge phase={phase} />
          ) : (
            <StatusBadge status={h.status} />
          )}
          <Badge variant="secondary">
            <Users className="size-3.5" aria-hidden="true" />
            {h.allow_solo ? "Solo or " : ""}teams of {h.min_team_size}–{h.max_team_size}
          </Badge>
          {h.is_sample ? <Badge variant="sample">Sample</Badge> : null}
        </div>
        <h1 className="text-4xl font-bold text-balance">{h.title}</h1>
        <p className="text-muted-foreground">
          Organised by <span className="font-medium text-foreground">{h.organizer_name}</span>
        </p>
        {h.summary ? <p className="text-lg">{h.summary}</p> : null}
        {organizer ? (
          <Button asChild variant="outline" size="sm" className="w-fit">
            <Link href={`/organize/${h.id}`}>
              <Settings2 className="size-4" aria-hidden="true" /> Manage this event
            </Link>
          </Button>
        ) : null}
      </header>

      <Timeline
        opens={h.registration_opens_at}
        closes={h.registration_closes_at}
        deadline={h.submission_deadline}
        phase={phase}
        timeZone={tz}
      />

      {phase === "results" ? (
        <section id="results" aria-labelledby="results-title" className="flex flex-col gap-4">
          <h2 id="results-title" className="text-2xl font-semibold">
            Results
          </h2>
          {results.length === 0 ? (
            <p className="text-muted-foreground">No entries were scored.</p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full text-sm">
                <caption className="sr-only">Final ranking, best first</caption>
                <thead className="border-b border-border text-left text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Rank
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Entrant
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      Score
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Project
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {results.map((r) => (
                    <tr key={`${r.rank}-${r.entrant}`}>
                      <td className="px-4 py-3 tabular-nums">#{r.rank}</td>
                      <td className="px-4 py-3">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{r.entrant}</span>
                          {r.is_team ? <Badge variant="outline">Team</Badge> : null}
                          {r.medal ? <MedalBadge medal={r.medal} /> : null}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {r.final_score.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={r.repo_url}
                          className="m-link text-primary"
                          rel="noopener noreferrer nofollow"
                          target="_blank"
                        >
                          Code<span className="sr-only"> by {r.entrant}</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {feedback.length > 0 ? (
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
              <h3 className="font-semibold">Judges’ feedback on your entry</h3>
              <ul className="flex flex-col gap-3">
                {feedback.map((f, i) => (
                  <li
                    key={i}
                    className="border-l-2 border-primary/40 pl-3 text-sm whitespace-pre-line"
                  >
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      {phase !== "results" && phase !== "cancelled" ? (
        <section
          aria-labelledby="take-part"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
        >
          <h2 id="take-part" className="text-lg font-semibold">
            Take part
          </h2>
          {!user ? (
            <div className="flex flex-col items-start gap-3">
              <p className="text-muted-foreground">Sign in to register and submit your entry.</p>
              <Button asChild>
                <Link href={`/sign-in?next=${encodeURIComponent(here)}`}>Sign in to register</Link>
              </Button>
            </div>
          ) : !profile?.onboarded_at ? (
            <Button asChild className="w-fit">
              <Link href="/onboarding">Finish setting up your account</Link>
            </Button>
          ) : registration ? (
            <div className="flex flex-col gap-4">
              <p>
                You are registered{" "}
                {myTeam ? (
                  <>
                    with <strong>{myTeam.name}</strong>
                  </>
                ) : (
                  "on your own"
                )}
                .{" "}
                {registration.entry ? (
                  <>
                    Entry saved{" "}
                    <time dateTime={registration.entry.submitted_at}>
                      {formatWhen(registration.entry.submitted_at, tz)}
                    </time>
                    .
                  </>
                ) : (
                  "No entry yet."
                )}
              </p>
              {open && canManageEntry ? (
                <>
                  <EntryForm
                    registrationId={registration.id}
                    slug={h.slug}
                    initial={
                      registration.entry
                        ? {
                            repoUrl: registration.entry.repo_url,
                            demoUrl: registration.entry.demo_url ?? "",
                            description: registration.entry.description,
                          }
                        : null
                    }
                  />
                  <ActionButton
                    action={withdrawAction}
                    fields={{ registrationId: registration.id, slug: h.slug }}
                    variant="ghost"
                    confirm="Withdraw from this hackathon? Your entry is removed."
                    pendingLabel="Withdrawing…"
                  >
                    Withdraw
                  </ActionButton>
                </>
              ) : open ? (
                <p className="text-sm text-muted-foreground">
                  Your team’s owner or a maintainer submits the entry. Log your work as a
                  contribution on the team page so you count for team XP.
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Submissions are closed. Judges are scoring now.
                </p>
              )}
            </div>
          ) : phase === "registration" ? (
            <RegisterForm
              hackathonId={h.id}
              slug={h.slug}
              allowSolo={h.allow_solo}
              teams={managedTeams}
            />
          ) : (
            <p className="text-muted-foreground">
              {phase === "upcoming"
                ? `Registration opens ${formatWhen(h.registration_opens_at, tz)}.`
                : phase === "unpublished"
                  ? "Registration opens once an admin approves this event."
                  : "Registration has closed."}
            </p>
          )}
        </section>
      ) : null}

      {h.announcements.length > 0 ? (
        <section aria-labelledby="news-title" className="flex flex-col gap-4">
          <h2 id="news-title" className="flex items-center gap-2 text-lg font-semibold">
            <Megaphone className="size-5 text-primary" aria-hidden="true" /> Announcements
          </h2>
          <ul className="flex flex-col gap-3">
            {h.announcements.map((a) => (
              <li key={a.id} className="rounded-2xl border border-border bg-card p-5">
                <p className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold">{a.title}</span>
                  <time dateTime={a.created_at} className="text-xs text-muted-foreground">
                    {formatWhen(a.created_at, tz)}
                  </time>
                </p>
                {a.body_md ? <Markdown source={a.body_md} className="mt-2 text-sm" /> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="brief-title" className="flex flex-col gap-4">
        <h2 id="brief-title" className="text-2xl font-semibold">
          The brief
        </h2>
        {h.brief_md ? (
          <Markdown source={h.brief_md} />
        ) : (
          <p className="text-muted-foreground">The organizer has not written the brief yet.</p>
        )}
      </section>

      {h.prizes_md ? (
        <section aria-labelledby="prizes-title" className="flex flex-col gap-4">
          <h2 id="prizes-title" className="text-2xl font-semibold">
            Prizes
          </h2>
          <Markdown source={h.prizes_md} />
        </section>
      ) : null}

      <section aria-labelledby="rubric-title" className="flex flex-col gap-4">
        <h2 id="rubric-title" className="text-2xl font-semibold">
          How entries are judged
        </h2>
        <p className="text-muted-foreground">
          Each assigned judge scores every criterion from 0 to 4. A score is the weighted average of
          all judges. Ties go to the higher score on the heaviest criterion, then to the earlier
          submission. Judges never score an entry they are part of.
        </p>
        {h.criteria.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {h.criteria.map((c) => (
              <li
                key={c.id}
                className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">{c.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {Math.round((c.weight / maxScore) * 100)}%
                  </span>
                </span>
                {c.description ? (
                  <span className="text-sm text-muted-foreground">{c.description}</span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </article>
  );
}
````

## `src/app/hackathons/layout.tsx`

````tsx
// Hackathon pages show the visitor's own registration and entry, so they render per request.
export const instant = false;

export default function HackathonsLayout({ children }: LayoutProps<"/hackathons">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
````

## `src/app/hackathons/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { SitePhoto } from "@/components/marketing/site-photo";
import { photos } from "@/config/photos";
import { Building2, Trophy } from "lucide-react";
import { PhaseBadge, formatWhen } from "@/components/hackathons/hackathon-bits";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { hackathonPhase } from "@/lib/validation/hackathons";
import { getOwnProfile, getSessionUser } from "@/server/auth";
import { canCreateHackathons, listHackathons } from "@/server/hackathons";

export const metadata: Metadata = {
  title: "Hackathons",
  description: "Team up, build against the clock and get judged on a public rubric.",
};

export default async function HackathonsPage() {
  // Read the session first: it makes the page per-request and skips profile
  // lookups for signed-out visitors (and when Supabase is not configured).
  const user = await getSessionUser();
  const [events, profile, organizer] = await Promise.all([
    listHackathons(),
    user ? getOwnProfile() : null,
    user ? canCreateHackathons() : false,
  ]);
  const tz = profile?.timezone ?? "UTC";
  const now = new Date();
  const withPhase = events.map((h) => ({ ...h, phase: hackathonPhase(h, now) }));
  const live = withPhase.filter((h) => h.phase !== "results" && h.phase !== "cancelled");
  const past = withPhase.filter((h) => h.phase === "results");

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-2xl flex-col gap-3">
          <h1 className="text-4xl font-bold text-balance">Hackathons</h1>
          <p className="text-lg text-muted-foreground">
            Register alone or with your team, ship before the deadline, and get scored by assigned
            judges on a published rubric. Top places win event medals.
          </p>
        </div>
        {organizer ? (
          <Button asChild variant="outline">
            <Link href="/organize">
              <Building2 className="size-4" aria-hidden="true" /> Organise a hackathon
            </Link>
          </Button>
        ) : null}
      </header>

      <SitePhoto
        photo={photos.hackathon}
        sizes="(min-width: 1152px) 1104px, 100vw"
        priority
        className="mb-12 aspect-[21/9]"
      />

      <section aria-labelledby="live-title" className="mb-12 flex flex-col gap-4">
        <h2 id="live-title" className="text-lg font-semibold">
          Open and upcoming
        </h2>
        {live.length === 0 ? (
          <EmptyState
            icon={<Trophy className="size-5" aria-hidden="true" />}
            title="No hackathons open right now"
            description="New events appear here once an admin approves them."
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {live.map((h) => (
              <li key={h.id}>
                <Link
                  href={`/hackathons/${h.slug}`}
                  className="m-lift flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <PhaseBadge phase={h.phase} />
                    {h.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                  </span>
                  <span className="text-lg font-semibold">{h.title}</span>
                  <span className="text-sm text-muted-foreground">by {h.organizer_name}</span>
                  {h.summary ? (
                    <span className="line-clamp-2 text-sm text-muted-foreground">{h.summary}</span>
                  ) : null}
                  <span className="mt-auto text-sm">
                    Deadline{" "}
                    <time dateTime={h.submission_deadline} className="font-medium tabular-nums">
                      {formatWhen(h.submission_deadline, tz)}
                    </time>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 ? (
        <section aria-labelledby="past-title" className="flex flex-col gap-4">
          <h2 id="past-title" className="text-lg font-semibold">
            Results
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {past.map((h) => (
              <li key={h.id}>
                <Link
                  href={`/hackathons/${h.slug}#results`}
                  className="flex flex-wrap items-center gap-3 px-5 py-4 transition-colors hover:bg-accent/60 focus-visible:bg-accent focus-visible:outline-none"
                >
                  <span className="font-medium">{h.title}</span>
                  {h.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                  <span className="ml-auto text-sm text-muted-foreground">{h.organizer_name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
````

## `src/app/hire/layout.tsx`

````tsx
import Link from "next/link";
import { ArrowLeft, Briefcase } from "lucide-react";
import { PortalNav } from "@/components/hire/portal-nav";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import { getOwnCompany, getOwnHiringRestriction } from "@/server/portfolio";
import { CallSessionSeed } from "@/components/calls/call-root";
import { callSessionFor } from "@/server/hire-chat";

// The portal depends on who is signed in, so it renders per request.
export const instant = false;

/**
 * The Hire portal: a separate workspace for people who hire. Its own bar and
 * menu, and [data-portal="hire"] switches the whole window to the portal look.
 */
export default async function HireLayout({ children }: LayoutProps<"/hire">) {
  const { user, profile } = await requireOnboardedUser("/hire");
  const [admin, restriction, company] = await Promise.all([
    isAdmin(),
    getOwnHiringRestriction(),
    getOwnCompany(),
  ]);
  const client = profile.account_type === "client";
  const name = company.companyName || profile.display_name || profile.username || "";

  let gate: React.ReactNode = null;
  if (!client && !admin) {
    gate = (
      <EmptyState
        icon={<Briefcase className="size-5" aria-hidden="true" />}
        title="The Hire portal is for hiring accounts"
        description="Your account is set up for learning. Hiring accounts are made by choosing “I want to hire” when you create an account."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to your dashboard</Link>
          </Button>
        }
      />
    );
  } else if (restriction && !admin) {
    gate = (
      <EmptyState
        title="Hiring access suspended"
        description={restriction.reason || "A moderator suspended your hiring access."}
      />
    );
  }

  return (
    <div data-portal="hire" className="flex flex-1 flex-col">
      {/* Calls are ready straight away: who is signed in is already known here. */}
      <CallSessionSeed session={callSessionFor(user.id)} />
      <div className="border-b border-portal bg-portal text-portal-foreground">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 pt-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-portal-highlight text-portal">
                <Briefcase className="size-5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="font-display text-lg font-semibold">
                  {siteConfig.name} <span className="text-portal-highlight">Hire</span>
                </p>
                {name ? <p className="text-sm text-portal-muted">Signed in as {name}</p> : null}
              </div>
            </div>
            <Link
              href="/dashboard"
              className="m-link inline-flex min-h-11 items-center gap-1.5 text-sm text-portal-muted hover:text-portal-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> Main site
            </Link>
          </div>
          {gate ? null : <PortalNav />}
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 md:py-10">
        {gate ?? children}
      </div>
    </div>
  );
}
````

## `src/app/hire/needs/page.tsx`

````tsx
import type { Metadata } from "next";
import { HiringNeedsForm } from "@/components/hire/hiring-needs-form";
import { getHiringNeeds } from "@/server/hire-portal";
import { listSkills } from "@/server/portfolio";

export const metadata: Metadata = { title: "Hiring needs" };

export default async function HiringNeedsPage() {
  const [skills, needs] = await Promise.all([listSkills(), getHiringNeeds()]);
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="m-enter text-3xl font-bold sm:text-4xl">What talent do you need?</h1>
        <p
          className="m-enter max-w-2xl text-muted-foreground"
          style={{ "--d": 1 } as React.CSSProperties}
        >
          Tell us the skills and level you are looking for. Discover then shows matching people
          first. Only you can see these settings.
        </p>
      </header>
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <HiringNeedsForm skills={skills} initial={needs} />
      </div>
    </div>
  );
}
````

## `src/app/hire/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal, Sparkles, Users } from "lucide-react";
import { Field } from "@/components/forms/field";
import { TalentCard } from "@/components/hire/talent-card";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { JOB_STATUSES, jobStatusLabel, searchSchema } from "@/lib/validation/portfolio";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import { getHiringNeeds } from "@/server/hire-portal";
import { SEARCH_PAGE_SIZE, listSkills, searchTalent, type TalentResult } from "@/server/portfolio";

export const metadata: Metadata = { title: "Discover talent" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const FILTER_KEYS = ["q", "skill", "level", "status", "country", "verified", "rating"] as const;

export default async function DiscoverPage({ searchParams }: PageProps<"/hire">) {
  // The layout shows the gate to everyone else; skip the search for them.
  const { profile } = await requireOnboardedUser("/hire");
  if (profile.account_type !== "client" && !(await isAdmin())) return null;
  const raw = await searchParams;
  const parsed = searchSchema.safeParse({
    q: one(raw.q),
    skill: one(raw.skill),
    level: one(raw.level),
    status: one(raw.status),
    country: one(raw.country),
    verified: one(raw.verified),
    rating: one(raw.rating),
    page: one(raw.page),
  });
  const f = parsed.success ? parsed.data : {};
  const page = f.page ?? 1;
  const filtered = FILTER_KEYS.some((k) => f[k] !== undefined);
  const [skills, needs] = await Promise.all([listSkills(), getHiringNeeds()]);
  // With saved needs and no filters of their own, clients see their matches first.
  const matchMode = Boolean(needs) && !filtered && one(raw.all) !== "1";
  const skillName = new Map(skills.map((s) => [s.slug, s.name]));

  let found: TalentResult[] = [];
  let failed = false;
  try {
    found = matchMode
      ? // One query for all saved skills, so every page is exact; best matches first.
        await searchTalent({
          skills: needs!.skills,
          level: needs!.minLevel,
          status: needs!.jobStatus,
          country: needs!.country || undefined,
          page,
        })
      : await searchTalent({ ...f, verified: f.verified === "1", page });
  } catch {
    failed = true;
  }
  const results = found.slice(0, SEARCH_PAGE_SIZE);
  const hasMore = found.length > SEARCH_PAGE_SIZE;
  const pageLink = (n: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(f))
      if (v !== undefined && k !== "page") qs.set(k, String(v));
    if (!matchMode && !filtered) qs.set("all", "1");
    qs.set("page", String(n));
    return `/hire?${qs}`;
  };
  const needsSummary = needs
    ? [
        needs.skills.map((s) => skillName.get(s) ?? s).join(", "),
        needs.minLevel ? `level ${needs.minLevel}+` : "",
        needs.jobStatus ? jobStatusLabel[needs.jobStatus].toLowerCase() : "",
        needs.country,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <div className="flex flex-col gap-8">
      {one(raw.welcome) ? (
        <section
          aria-labelledby="welcome-title"
          className="m-enter rounded-2xl border border-border bg-card p-6"
        >
          <h2 id="welcome-title" className="text-2xl font-semibold">
            Welcome to your Hire portal
          </h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ["Tell us what you need", "Pick skills and level in Hiring needs."],
              ["Discover and invite", "Open a profile and send an invitation."],
              ["Talk here", "Once they accept: messages and video calls."],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-3 rounded-xl bg-muted p-4">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-sm text-primary-foreground">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="block text-sm text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <header className="flex flex-col gap-2">
        <h1 className="m-enter text-3xl font-bold text-balance sm:text-4xl">Discover talent</h1>
        <p
          className="m-enter max-w-2xl text-muted-foreground"
          style={{ "--d": 1 } as React.CSSProperties}
        >
          Adults who switched their portfolio on. Skill levels come from work checked on this site,
          not from what people say about themselves.
        </p>
      </header>

      <section aria-labelledby="pick-title" className="flex flex-col gap-3">
        <h2 id="pick-title" className="text-sm font-medium text-muted-foreground">
          What talent are you looking for?
        </h2>
        <ul className="flex flex-wrap gap-2">
          {skills.map((s) => {
            const on = !matchMode && f.skill === s.slug;
            return (
              <li key={s.slug}>
                <Link
                  href={on ? "/hire?all=1" : `/hire?skill=${s.slug}`}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:border-primary hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  {s.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside aria-labelledby="filters-title" className="lg:sticky lg:top-24 lg:self-start">
          <form
            method="get"
            role="search"
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
          >
            <h2 id="filters-title" className="flex items-center gap-2 font-semibold">
              <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters
            </h2>
            <Field id="t-q" label="Name or headline">
              {(p) => (
                <Input
                  {...p}
                  name="q"
                  defaultValue={f.q ?? ""}
                  maxLength={80}
                  placeholder="data analyst"
                />
              )}
            </Field>
            <Field id="t-skill" label="Skill">
              {(p) => (
                <Select {...p} name="skill" defaultValue={f.skill ?? ""}>
                  <option value="">Any skill</option>
                  {skills.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field id="t-level" label="Minimum skill level">
              {(p) => (
                <Select {...p} name="level" defaultValue={f.level ? String(f.level) : ""}>
                  <option value="">Any level</option>
                  {[2, 3, 5, 8, 10].map((l) => (
                    <option key={l} value={l}>
                      Level {l}+
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field id="t-status" label="Job status">
              {(p) => (
                <Select {...p} name="status" defaultValue={f.status ?? ""}>
                  <option value="">Any status</option>
                  {JOB_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {jobStatusLabel[s]}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field id="t-country" label="Country">
              {(p) => <Input {...p} name="country" defaultValue={f.country ?? ""} maxLength={60} />}
            </Field>
            <Field id="t-rating" label="Minimum rating">
              {(p) => (
                <Select {...p} name="rating" defaultValue={f.rating ? String(f.rating) : ""}>
                  <option value="">Any rating</option>
                  {[3, 4, 4.5].map((r) => (
                    <option key={r} value={r}>
                      {r}+ stars
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="verified"
                value="1"
                defaultChecked={f.verified === "1"}
                className="size-4 accent-[var(--primary)]"
              />
              Verified work only
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">
                <Search className="size-4" aria-hidden="true" /> Show people
              </Button>
              <Button asChild variant="ghost">
                <Link href="/hire?all=1">Clear</Link>
              </Button>
            </div>
          </form>
        </aside>

        <section aria-labelledby="results-title" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="results-title" className="text-xl font-semibold">
              {matchMode ? "Matches for your hiring needs" : filtered ? "Results" : "Everyone"}
              {page > 1 ? `, page ${page}` : ""}
            </h2>
            {results.length ? (
              <p className="text-sm text-muted-foreground">
                {results.length}
                {hasMore ? "+" : ""} {results.length === 1 ? "person" : "people"}
              </p>
            ) : null}
          </div>
          {matchMode ? (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
              <Sparkles className="size-4 shrink-0" aria-hidden="true" />
              <span>{needsSummary || "Your saved hiring needs"}</span>
              <Link href="/hire?all=1" className="m-link font-medium">
                Show everyone
              </Link>
              <Link href="/hire/needs" className="m-link font-medium">
                Edit needs
              </Link>
            </p>
          ) : !needs ? (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-muted px-4 py-3 text-sm">
              <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
              Tell us what talent you need and we will show matching people first.
              <Link href="/hire/needs" className="m-link font-medium text-primary">
                Set hiring needs
              </Link>
            </p>
          ) : null}

          {failed ? (
            <ErrorState
              title="Search is not available right now"
              description="Please try again in a moment."
            />
          ) : results.length === 0 ? (
            <EmptyState
              icon={<Users className="size-5" aria-hidden="true" />}
              title={matchMode ? "Nobody matches your needs yet" : "Nobody matches these filters"}
              description={
                matchMode
                  ? "Only adult learners who chose to be found by hirers appear here, and more do every day. Try a lower level or fewer skills."
                  : "Try fewer filters or a lower skill level. Only adult learners who chose to be found by hirers appear here; nobody is listed without saying yes."
              }
              action={
                <Button asChild variant="outline">
                  <Link href="/hire?all=1">Show everyone</Link>
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {results.map((r, i) => (
                <li key={r.username}>
                  <TalentCard person={r} index={i} />
                </li>
              ))}
            </ul>
          )}
          {page > 1 || hasMore ? (
            <nav aria-label="Result pages" className="flex gap-2">
              {page > 1 ? (
                <Button asChild variant="outline">
                  <Link href={pageLink(page - 1)}>Previous page</Link>
                </Button>
              ) : null}
              {hasMore ? (
                <Button asChild variant="outline">
                  <Link href={pageLink(page + 1)}>Next page</Link>
                </Button>
              ) : null}
            </nav>
          ) : null}
        </section>
      </div>
    </div>
  );
}
````

## `src/app/hire/requests/[id]/page.tsx`

````tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { HireConversationView } from "@/components/calls/hire-conversation";
import { getHireConversation } from "@/server/hire-chat";

export const metadata: Metadata = { title: "Conversation" };

const isUuid = (v: string) => z.uuid().safeParse(v).success;

export default async function PortalConversationPage({ params }: PageProps<"/hire/requests/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const convo = await getHireConversation(id);
  if (!convo) notFound();
  return (
    <HireConversationView
      convo={convo}
      backHref="/hire/requests"
      backLabel="Invitations & chats"
      portfolioHref={convo.other.username ? `/hire/talent/${convo.other.username}` : undefined}
    />
  );
}
````

## `src/app/hire/requests/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MessageSquare, MessagesSquare, Phone, Send } from "lucide-react";
import { CallButton } from "@/components/calls/call-button";
import { ReviewForm } from "@/components/portfolio/portfolio-forms";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/validation/community";
import { hireRequestStepAction } from "@/server/actions/portfolio";
import { listMyRequests, type HireRequestView } from "@/server/portfolio";

export const metadata: Metadata = { title: "Invitations & chats" };

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const pastText = { declined: "Declined", withdrawn: "Withdrawn", completed: "Finished" } as const;

function Person({ r }: { r: HireRequestView }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary font-display font-semibold text-primary-foreground"
      >
        {initials(r.other.name)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold">
          {r.other.username ? (
            <Link href={`/hire/talent/${r.other.username}`} className="m-link">
              {r.other.name}
            </Link>
          ) : (
            r.other.name
          )}
        </p>
        <p className="truncate text-sm text-muted-foreground">
          {r.title} · {dateFmt.format(new Date(r.created_at))}
        </p>
      </div>
    </div>
  );
}

export default async function InvitationsPage() {
  const sent = (await listMyRequests()).filter((r) => r.role === "client");
  const talking = sent.filter((r) => r.status === "accepted");
  const waiting = sent.filter((r) => r.status === "pending");
  const past = sent.filter((r) => r.status !== "accepted" && r.status !== "pending");

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="m-enter text-3xl font-bold sm:text-4xl">Invitations & chats</h1>
        <p
          className="m-enter max-w-2xl text-muted-foreground"
          style={{ "--d": 1 } as React.CSSProperties}
        >
          When someone accepts your invitation, you can message and video call them here and see the
          contact details they shared with you.
        </p>
      </header>

      {sent.length === 0 ? (
        <EmptyState
          icon={<Send className="size-5" aria-hidden="true" />}
          title="No invitations yet"
          description="Find someone in Discover talent and invite them from their profile."
          action={
            <Button asChild>
              <Link href="/hire">Discover talent</Link>
            </Button>
          }
        />
      ) : null}

      {talking.length ? (
        <section aria-labelledby="talking-title" className="flex flex-col gap-4">
          <h2 id="talking-title" className="flex items-center gap-2 text-xl font-semibold">
            <MessagesSquare className="size-5 text-primary" aria-hidden="true" /> Talking now
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {talking.map((r) => (
              <li
                key={r.id}
                className="m-enter flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <Person r={r} />
                  <Badge variant="success">Accepted</Badge>
                </div>
                {r.contact ? (
                  <div className="flex flex-col gap-1 rounded-xl bg-muted p-3 text-sm">
                    <a
                      href={`mailto:${r.contact.email}`}
                      className="m-link inline-flex w-fit items-center gap-1.5"
                    >
                      <Mail className="size-4" aria-hidden="true" /> {r.contact.email}
                    </a>
                    {r.contact.phone ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-4" aria-hidden="true" /> {r.contact.phone}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link href={`/hire/requests/${r.id}`}>
                      <MessageSquare aria-hidden="true" /> Message
                    </Link>
                  </Button>
                  <CallButton
                    requestId={r.id}
                    size="sm"
                    variant="outline"
                    peer={{
                      name: r.other.name,
                      username: r.other.username ?? "",
                      hasAvatar: r.other.hasAvatar,
                    }}
                  />
                  <ActionButton
                    action={hireRequestStepAction}
                    fields={{ requestId: r.id, step: "complete" }}
                    variant="ghost"
                    confirm="Mark this job as finished? Messages and calls close, and you can leave a review."
                    pendingLabel="Saving…"
                  >
                    Mark job finished
                  </ActionButton>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {waiting.length ? (
        <section aria-labelledby="waiting-title" className="flex flex-col gap-4">
          <h2 id="waiting-title" className="flex items-center gap-2 text-xl font-semibold">
            <Clock className="size-5 text-muted-foreground" aria-hidden="true" /> Waiting for an
            answer
          </h2>
          <ul className="flex flex-col gap-3">
            {waiting.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <Person r={r} />
                <ActionButton
                  action={hireRequestStepAction}
                  fields={{ requestId: r.id, step: "withdraw" }}
                  variant="outline"
                  confirm="Withdraw this invitation?"
                  pendingLabel="Saving…"
                >
                  Withdraw
                </ActionButton>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {past.length ? (
        <section aria-labelledby="past-title" className="flex flex-col gap-4">
          <h2 id="past-title" className="text-xl font-semibold">
            Past
          </h2>
          <ul className="flex flex-col gap-3">
            {past.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Person r={r} />
                  <span className="flex items-center gap-2">
                    <Badge variant="outline">
                      {pastText[r.status as keyof typeof pastText] ?? r.status}
                    </Badge>
                    {r.status === "completed" ? (
                      <Button asChild size="sm" variant="ghost">
                        <Link href={`/hire/requests/${r.id}`}>Read conversation</Link>
                      </Button>
                    ) : null}
                  </span>
                </div>
                {r.status === "completed" && !r.review ? <ReviewForm requestId={r.id} /> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
````

## `src/app/hire/talent/[username]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  ExternalLink,
  MapPin,
  MessageSquare,
} from "lucide-react";
import { CallButton } from "@/components/calls/call-button";
import { MedalBadge } from "@/components/hackathons/hackathon-bits";
import { CourseCover } from "@/components/learn/course-cover";
import { HireRequestForm } from "@/components/portfolio/portfolio-forms";
import { Stars } from "@/components/portfolio/stars";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/validation/community";
import { jobStatusLabel, ratingText } from "@/lib/validation/portfolio";
import { getPublicPortfolio, listMyRequests } from "@/server/portfolio";

export async function generateMetadata({
  params,
}: PageProps<"/hire/talent/[username]">): Promise<Metadata> {
  const { username } = await params;
  const p = await getPublicPortfolio(username);
  return { title: p?.display_name ?? "Page not found", robots: { index: false } };
}

const LEVEL_SCALE = 10;

export default async function TalentProfilePage({ params }: PageProps<"/hire/talent/[username]">) {
  const { username } = await params;
  const p = await getPublicPortfolio(username);
  // Private, hidden, minor or blocked: the database answers nothing.
  if (!p || p.is_owner) notFound();
  // An open invitation (waiting or accepted); finished ones allow a new invitation.
  const existing = (await listMyRequests()).find(
    (r) =>
      r.role === "client" &&
      r.other.username === p.username &&
      (r.status === "pending" || r.status === "accepted"),
  );
  const place = p.location ? [p.location.city, p.location.country].filter(Boolean).join(", ") : "";

  return (
    <div className="flex flex-col gap-8">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/hire" className="m-link inline-flex items-center gap-1 hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" /> Discover talent
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <article className="flex min-w-0 flex-col gap-8">
          <header className="m-enter overflow-hidden rounded-3xl border border-border bg-card pb-6">
            <div className="relative h-28 sm:h-36">
              <CourseCover slug={`person:${p.username}`} />
              <span
                aria-hidden="true"
                className="absolute -bottom-8 left-6 flex size-16 items-center justify-center rounded-full border-4 border-card bg-primary font-display text-xl font-semibold text-primary-foreground"
              >
                {initials(p.display_name)}
              </span>
            </div>
            <div className="flex flex-col gap-3 px-6 pt-12">
              <h1 className="text-3xl font-bold text-balance sm:text-4xl">{p.display_name}</h1>
              <p className="text-muted-foreground">@{p.username}</p>
              {p.headline ? <p className="text-lg">{p.headline}</p> : null}
              <div className="flex flex-wrap items-center gap-2">
                {p.job_status ? (
                  <Badge variant={p.job_status === "unemployed_looking" ? "success" : "secondary"}>
                    <Briefcase className="size-3.5" aria-hidden="true" />
                    {jobStatusLabel[p.job_status]}
                  </Badge>
                ) : null}
                {place ? (
                  <Badge variant="outline">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {place}
                  </Badge>
                ) : null}
                <span className="flex items-center gap-2 text-sm">
                  {p.rating.count ? <Stars value={p.rating.average ?? 0} /> : null}
                  <span className="text-muted-foreground">
                    {ratingText(p.rating.average, p.rating.count)}
                  </span>
                </span>
              </div>
              {p.about ? <p className="max-w-prose whitespace-pre-line">{p.about}</p> : null}
            </div>
          </header>

          {p.skills.length ? (
            <section aria-labelledby="skills-title" className="flex flex-col gap-4">
              <h2 id="skills-title" className="text-xl font-semibold">
                Checked skills
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.skills.map((s) => (
                  <li key={s.name} className="rounded-xl border border-border bg-card p-4">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-medium">{s.name}</span>
                      <span className="font-mono text-sm text-muted-foreground">
                        Level {s.level}
                      </span>
                    </span>
                    <span
                      className="mt-2 block h-2 overflow-hidden rounded-full bg-muted"
                      aria-hidden="true"
                    >
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(100, (s.level / LEVEL_SCALE) * 100)}%` }}
                      />
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">
                Levels come from lessons, problems and projects checked on this site.
              </p>
            </section>
          ) : null}

          {p.verified_projects.length || p.event_medals.length ? (
            <section aria-labelledby="verified-title" className="flex flex-col gap-4">
              <h2 id="verified-title" className="text-xl font-semibold">
                Verified work
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.verified_projects.map((v) => (
                  <li
                    key={v.title}
                    className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
                  >
                    <BadgeCheck
                      className="mt-0.5 size-5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="font-medium">{v.title}</span>
                  </li>
                ))}
                {p.event_medals.map((m) => (
                  <li
                    key={m.slug}
                    className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
                  >
                    <MedalBadge medal={m.medal} />
                    <span className="font-medium">{m.hackathon}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {p.items.length ? (
            <section aria-labelledby="projects-title" className="flex flex-col gap-4">
              <h2 id="projects-title" className="text-xl font-semibold">
                Projects
              </h2>
              <ul className="flex flex-col gap-3">
                {p.items.slice(0, 4).map((i) => (
                  <li key={i.id} className="rounded-xl border border-border bg-card p-4">
                    <h3 className="font-semibold">{i.title}</h3>
                    {i.description ? (
                      <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">
                        {i.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <Link
            href={`/u/${p.username}`}
            className="m-link inline-flex w-fit items-center gap-1.5 text-sm font-medium text-primary"
          >
            Full portfolio with files, qualifications and reviews
            <ExternalLink className="size-4" aria-hidden="true" />
          </Link>
        </article>

        <aside aria-labelledby="invite-title" className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
            <h2 id="invite-title" className="text-xl font-semibold">
              {existing ? "Your invitation" : `Invite ${p.display_name}`}
            </h2>
            {existing?.status === "accepted" ? (
              <>
                <p className="text-sm text-muted-foreground">
                  They accepted “{existing.title}”. Talk here on the site.
                </p>
                <Button asChild>
                  <Link href={`/hire/requests/${existing.id}`}>
                    <MessageSquare aria-hidden="true" /> Message
                  </Link>
                </Button>
                <CallButton
                  requestId={existing.id}
                  variant="outline"
                  peer={{
                    name: p.display_name,
                    username: p.username,
                    hasAvatar: existing.other.hasAvatar,
                  }}
                />
              </>
            ) : existing?.status === "pending" ? (
              <p className="text-sm text-muted-foreground">
                You invited them for “{existing.title}”. You will be notified when they answer, then
                messages and video calls open.
              </p>
            ) : p.viewer_is_client ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Describe the work. If they accept, you can message and video call here, and see
                  their contact details.
                </p>
                <HireRequestForm username={p.username} name={p.display_name} />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Invitations come from hiring accounts.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
````

## `src/app/layout.tsx`

````tsx
import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { CallRoot } from "@/components/calls/call-root";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { siteConfig } from "@/config/site";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

// Headings: friendly, a little playful. Body: built for easy reading. Code: only in code.
const heading = Bricolage_Grotesque({
  variable: "--font-heading",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz", "wdth"],
});
const body = Atkinson_Hyperlegible_Next({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
  // Next.js has no metrics for this font yet; fall back to the system sans.
  adjustFontFallback: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
const code = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  robots: { index: false, follow: false }, // pre-launch: keep out of search engines
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1f18" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${heading.variable} ${body.variable} ${code.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SkipLink />
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
          {/* One call system for the whole site, so calls survive every page change. */}
          <CallRoot>{children}</CallRoot>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
````

## `src/app/learn/[path]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { ProgressBar } from "@/components/learn/progress-bar";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { getSessionUser } from "@/server/auth";
import { getCompletedLessonIds, getPathTree, progressOf } from "@/server/content";

export async function generateMetadata({ params }: PageProps<"/learn/[path]">): Promise<Metadata> {
  const { path } = await params;
  const tree = await getPathTree(path);
  return { title: tree?.title ?? "Learning path" };
}

export default async function PathPage({ params }: PageProps<"/learn/[path]">) {
  const { path: slug } = await params;
  const [tree, user] = await Promise.all([getPathTree(slug), getSessionUser()]);
  if (!tree) notFound();
  const completed = user ? await getCompletedLessonIds() : new Set<string>();
  const allLessonIds = tree.courses.flatMap((c) =>
    c.modules.flatMap((m) => m.lessons.map((l) => l.id)),
  );
  const overall = progressOf(allLessonIds, completed);
  const nextLesson = tree.courses
    .flatMap((c) => c.modules.flatMap((m) => m.lessons))
    .find((l) => !completed.has(l.id));

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <Link href="/learn" className="m-link hover:text-foreground">
          Learning paths
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{tree.title}</span>
      </nav>

      <header className="mb-10 grid gap-6 md:grid-cols-[1fr_20rem] md:items-end">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold">{tree.title}</h1>
            {tree.is_sample ? <Badge variant="sample">Sample</Badge> : null}
          </div>
          <p className="max-w-2xl text-lg text-muted-foreground">{tree.summary}</p>
        </div>
        {user ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
            <ProgressBar done={overall.done} total={overall.total} label="Path progress" />
            {nextLesson ? (
              <Link
                href={`/learn/lesson/${nextLesson.slug}`}
                className="m-link w-fit text-sm font-medium text-primary"
              >
                Next: {nextLesson.title}
              </Link>
            ) : overall.total > 0 ? (
              <p className="text-sm font-medium text-primary">Path complete. Well done.</p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            <Link
              href={`/sign-in?next=/learn/${tree.slug}`}
              className="m-link font-medium text-primary"
            >
              Sign in
            </Link>{" "}
            to save your progress.
          </p>
        )}
      </header>

      {tree.courses.length === 0 ? (
        <EmptyState title="No courses are published in this path yet" />
      ) : (
        <div className="flex flex-col gap-12">
          {tree.courses.map((course) => {
            const lessons = course.modules.flatMap((m) => m.lessons);
            const p = progressOf(
              lessons.map((l) => l.id),
              completed,
            );
            return (
              <section
                key={course.id}
                aria-labelledby={`course-${course.id}`}
                className="flex flex-col gap-5"
              >
                <div className="flex flex-col gap-1">
                  <h2 id={`course-${course.id}`} className="text-2xl font-semibold tracking-tight">
                    {course.title}
                  </h2>
                  <p className="text-muted-foreground">{course.summary}</p>
                  {user ? (
                    <p className="text-xs text-muted-foreground">
                      {p.done}/{p.total} complete
                    </p>
                  ) : null}
                </div>
                {lessons.length === 0 ? (
                  <EmptyState
                    title="No lessons are published in this course yet"
                    description="New lessons appear here as soon as they are published."
                  />
                ) : (
                  course.modules
                    .filter((m) => m.lessons.length > 0)
                    .map((m) => (
                      <div key={m.id} className="flex flex-col gap-2">
                        <h3 className="text-sm font-semibold text-muted-foreground">{m.title}</h3>
                        <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
                          {m.lessons.map((l) => {
                            const done = completed.has(l.id);
                            return (
                              <li key={l.id}>
                                <Link
                                  href={`/learn/lesson/${l.slug}`}
                                  className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                                >
                                  {done ? (
                                    <CheckCircle2
                                      role="img"
                                      className="size-5 shrink-0 text-primary"
                                      aria-label="Completed"
                                    />
                                  ) : (
                                    <Circle
                                      role="img"
                                      className="size-5 shrink-0 text-muted-foreground/50"
                                      aria-label="Not completed"
                                    />
                                  )}
                                  <span className="flex min-w-0 flex-1 flex-col">
                                    <span className="font-medium">{l.title}</span>
                                    <span className="truncate text-sm text-muted-foreground">
                                      {l.summary}
                                    </span>
                                  </span>
                                  {l.is_sample ? (
                                    <Badge variant="sample" className="hidden sm:inline-flex">
                                      Sample
                                    </Badge>
                                  ) : null}
                                  <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
                                    <Clock className="size-3.5" aria-hidden="true" />
                                    {l.estimated_minutes} min
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ol>
                      </div>
                    ))
                )}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
````

## `src/app/learn/layout.tsx`

````tsx
// Catalogue pages show the visitor's own progress, so they render per request.
export const instant = false;

export default function LearnLayout({ children }: LayoutProps<"/learn">) {
  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">{children}</div>
  );
}
````

## `src/app/learn/lesson/[slug]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { Markdown } from "@/components/content/markdown";
import { CompleteLesson } from "@/components/learn/complete-lesson";
import { QuizForm } from "@/components/learn/quiz-form";
import { TutorPanel } from "@/components/premium/tutor-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getOwnProfile, getSessionUser } from "@/server/auth";
import { getMyPremium } from "@/server/premium";
import { getCompletedLessonIds, getLesson, getPathTree, hasPassedQuiz } from "@/server/content";

export async function generateMetadata({
  params,
}: PageProps<"/learn/lesson/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getLesson(slug);
  return { title: data?.lesson.title ?? "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/learn/lesson/[slug]">) {
  const { slug } = await params;
  const [data, user] = await Promise.all([getLesson(slug), getSessionUser()]);
  if (!data) notFound();
  const { lesson, course, path, quiz } = data;

  const [tree, completed, profile, passed] = await Promise.all([
    getPathTree(path.slug),
    user ? getCompletedLessonIds() : Promise.resolve(new Set<string>()),
    user ? getOwnProfile() : Promise.resolve(null),
    user && quiz ? hasPassedQuiz(quiz.id) : Promise.resolve(false),
  ]);
  const premium = user ? await getMyPremium() : null;
  const ordered = tree?.courses.flatMap((c) => c.modules.flatMap((m) => m.lessons)) ?? [];
  const index = ordered.findIndex((l) => l.id === lesson.id);
  const prev = index > 0 ? ordered[index - 1] : null;
  const next = index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null;
  const canLearn = Boolean(user && profile?.onboarded_at);
  const here = `/learn/lesson/${lesson.slug}`;

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/learn" className="m-link hover:text-foreground">
          Learning paths
        </Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/learn/${path.slug}`} className="m-link hover:text-foreground">
          {path.title}
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{course.title}</span>
      </nav>

      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" aria-hidden="true" /> {lesson.estimated_minutes} min
          </span>
          {lesson.is_sample ? <Badge variant="sample">Sample</Badge> : null}
          {completed.has(lesson.id) ? <Badge>Completed</Badge> : null}
        </div>
        <h1 className="text-4xl font-bold text-balance">{lesson.title}</h1>
        {lesson.summary ? <p className="text-lg text-muted-foreground">{lesson.summary}</p> : null}
      </header>

      <Markdown source={lesson.body_md} tryIt />

      {canLearn ? (
        <TutorPanel
          contextKind="lesson"
          contextId={lesson.id}
          premium={Boolean(premium?.isPremium)}
        />
      ) : null}

      {quiz && quiz.questions.length > 0 ? (
        <section
          aria-labelledby="quiz-title"
          className="flex flex-col gap-5 border-t border-border pt-10"
        >
          <h2 id="quiz-title" className="text-2xl font-semibold tracking-tight">
            Check your understanding
          </h2>
          {canLearn ? (
            <QuizForm
              quizId={quiz.id}
              lessonSlug={lesson.slug}
              passPercent={quiz.pass_percent}
              questions={quiz.questions}
              alreadyPassed={passed}
            />
          ) : (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-border bg-card p-5">
              <p>
                {user
                  ? "Finish setting up your account to take the quiz."
                  : "Sign in to take the quiz and save your progress."}
              </p>
              <Button asChild>
                <Link href={user ? "/onboarding" : `/sign-in?next=${encodeURIComponent(here)}`}>
                  {user ? "Finish setting up" : "Sign in to take the quiz"}
                </Link>
              </Button>
            </div>
          )}
        </section>
      ) : null}

      {canLearn ? (
        <section aria-label="Lesson progress" className="border-t border-border pt-8">
          <CompleteLesson
            lessonId={lesson.id}
            lessonSlug={lesson.slug}
            completed={completed.has(lesson.id)}
            nextHref={next ? `/learn/lesson/${next.slug}` : null}
            pathHref={`/learn/${path.slug}`}
          />
        </section>
      ) : null}

      <nav
        aria-label="Lesson navigation"
        className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between"
      >
        {prev ? (
          <Link
            href={`/learn/lesson/${prev.slug}`}
            className="m-link text-sm text-muted-foreground hover:text-foreground"
          >
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/learn/lesson/${next.slug}`}
            className="m-link text-sm text-muted-foreground hover:text-foreground"
          >
            {next.title} →
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
````

## `src/app/learn/page.tsx`

````tsx
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CourseCover } from "@/components/learn/course-cover";
import { ProgressBar } from "@/components/learn/progress-bar";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { coverImageFor } from "@/config/courses";
import { getSessionUser } from "@/server/auth";
import { getCompletedLessonIds, listPublishedPaths, progressOf } from "@/server/content";

export const metadata: Metadata = { title: "Learning paths" };

export default async function LearnPage() {
  const [user, paths] = await Promise.all([getSessionUser(), listPublishedPaths()]);
  const completed = user ? await getCompletedLessonIds() : new Set<string>();

  return (
    <>
      <header className="mb-10 flex max-w-2xl flex-col gap-3">
        <h1 className="text-4xl font-bold text-balance sm:text-5xl">Learning paths</h1>
        <p className="text-lg text-muted-foreground">
          Each path is a set of courses in order. Read a lesson, pass its quiz, and your progress is
          saved.
        </p>
      </header>

      {paths.length === 0 ? (
        <EmptyState title="No paths are published yet" description="Check back soon." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {paths.map((p) => {
            const progress = progressOf(p.lessonIds, completed);
            const cover = coverImageFor(p.slug);
            return (
              <li key={p.id}>
                <Link
                  href={`/learn/${p.slug}`}
                  className="m-lift group flex h-full flex-col gap-5 overflow-hidden rounded-2xl border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="block aspect-[5/2] overflow-hidden border-b border-border bg-stage">
                    {cover ? (
                      <Image
                        src={cover}
                        alt=""
                        width={1280}
                        height={517}
                        sizes="(min-width: 768px) 50vw, 100vw"
                        className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    ) : (
                      <CourseCover slug={p.slug} />
                    )}
                  </span>
                  <div className="flex items-start justify-between gap-3 px-6">
                    <h2 className="text-2xl font-bold">{p.title}</h2>
                    {p.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                  </div>
                  <p className="px-6 text-muted-foreground">{p.summary}</p>
                  <div className="mt-auto flex flex-col gap-4 px-6 pb-6">
                    {user ? (
                      <ProgressBar
                        done={progress.done}
                        total={progress.total}
                        label="Your progress"
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {progress.total} lessons published
                      </p>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      {progress.done > 0 ? "Continue the path" : "Open the path"}
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
````

## `src/app/loading.tsx`

````tsx
import { LoadingState } from "@/components/states/loading-state";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <LoadingState label="Loading page" rows={4} />
    </div>
  );
}
````

## `src/app/not-found.tsx`

````tsx
import Link from "next/link";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
      <EmptyState
        title="Page not found"
        description="The page you are looking for does not exist or has moved."
        action={
          <Button asChild variant="outline">
            <Link href="/">Back to home</Link>
          </Button>
        }
      />
    </div>
  );
}
````

## `src/app/onboarding/page.tsx`

````tsx
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { supportedTimeZones } from "@/lib/timezones";
import { getOwnProfile, requireUser } from "@/server/auth";

export const metadata: Metadata = { title: "Set up your account" };
export const instant = false;

export default async function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  await requireUser("/onboarding");
  const profile = await getOwnProfile();
  if (profile?.onboarded_at) redirect(profile.account_type === "client" ? "/hire" : "/dashboard");
  const hire = (await searchParams).as === "hire";

  return (
    <div
      data-portal={hire ? "hire" : undefined}
      className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12 sm:py-20"
    >
      <AuthCard
        title={hire ? "Set up your hiring account" : "Set up your account"}
        description={
          hire
            ? "A few details, then your Hire portal opens. Only you can see them."
            : "A few details before you start. Only you can see them."
        }
      >
        <OnboardingForm
          timeZones={supportedTimeZones()}
          defaultAccountType={hire ? "client" : "learner"}
        />
      </AuthCard>
    </div>
  );
}
````

## `src/app/page.tsx`

````tsx
import Link from "next/link";
import { Check, Flame, Snowflake } from "lucide-react";
import { GrowthField } from "@/components/marketing/growth-field";
import { Section } from "@/components/marketing/section";
import { DifficultyBadge } from "@/components/problems/difficulty-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SitePhoto } from "@/components/marketing/site-photo";
import { photos } from "@/config/photos";
import { siteConfig } from "@/config/site";
import { getHomeData, type HomeStats } from "@/server/home";

const steps = [
  {
    title: "Learn",
    text: "Read a short lesson, try the code right on the page, then pass a quick quiz.",
    href: "/courses",
    link: "Browse courses",
  },
  {
    title: "Practise",
    text: "Solve coding problems. Run is free to try; Submit is checked on our servers, so a pass means you really did it.",
    href: "/problems",
    link: "Try a problem",
  },
  {
    title: "Build proof",
    text: "Finish projects alone or with a team, join hackathons, and get mentor reviews on your work.",
    href: "/hackathons",
    link: "See hackathons",
  },
  {
    title: "Get hired",
    text: "Turn on your portfolio when you are ready. Clients send hire requests, and your contact details stay hidden until you accept.",
    href: "/sign-up",
    link: "Create your profile",
  },
] as const;

const faq = [
  {
    q: "Can I sign up today?",
    a: `Yes. ${siteConfig.name} is open as a preview: courses, coding problems, projects, teams and hackathons are open now. Content that is still being written is marked Sample.`,
  },
  {
    q: "Is it free?",
    a: "Lessons, problems, streaks and teams are free. Premium adds AI Tutor Plus, certificates and business leads for $9 a month or $90 a year. Payments are in test mode during the preview.",
  },
  {
    q: "Who can join?",
    a: "Anyone aged 13 or over can learn and practise. Hiring features, such as a public portfolio and hire requests, are for adults only.",
  },
  {
    q: "Who sees my data?",
    a: "Only you, by default. You choose what goes on a public profile or the leaderboard, and you can export or delete your data at any time.",
  },
] as const;

const week = [
  { day: "Mon", done: true },
  { day: "Tue", done: true },
  { day: "Wed", done: true },
  { day: "Thu", done: true },
  { day: "Fri", done: true },
  { day: "Sat", done: true },
  { day: "Sun", done: false },
] as const;

function Numbers({ stats }: { stats: HomeStats | null }) {
  const items = stats
    ? [
        { value: stats.courses, label: stats.courses === 1 ? "course" : "courses" },
        { value: stats.lessons, label: stats.lessons === 1 ? "lesson" : "lessons" },
        {
          value: stats.problems,
          label: stats.problems === 1 ? "practice problem" : "practice problems",
        },
      ].filter((item) => item.value > 0)
    : [];
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="numbers-title" className="border-b border-border">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <h2 id="numbers-title" className="sr-only">
          What you can learn today
        </h2>
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-border">
          {items.map((item) => (
            <li key={item.label} className="flex items-baseline gap-3 sm:px-8 sm:first:pl-0">
              <span className="font-display text-5xl font-bold tracking-tight tabular-nums">
                {item.value}
              </span>
              <span className="text-lg text-muted-foreground">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default async function HomePage() {
  const { stats, problems } = await getHomeData();
  return (
    <>
      {/* Hero: the promise on the left, the path of growth flowing behind and beside it. */}
      <section
        aria-labelledby="hero-title"
        className="relative isolate overflow-hidden border-b border-border bg-muted"
      >
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col justify-center px-4 pt-16 pb-6 sm:px-6 sm:pt-24 lg:min-h-[min(46rem,calc(100svh-4rem))] lg:py-24">
          <div className="flex max-w-xl flex-col gap-6">
            <h1
              id="hero-title"
              className="m-enter text-5xl leading-[0.98] font-bold text-balance sm:text-6xl lg:text-7xl"
            >
              <span className="sm:block">Learn a technical</span>{" "}
              <span className="sm:block">skill, prove it,</span>{" "}
              <span className="sm:block">get hired.</span>
            </h1>
            <p
              className="m-enter max-w-lg text-lg text-pretty text-muted-foreground sm:text-xl"
              style={{ "--d": 1 } as React.CSSProperties}
            >
              Short lessons, coding problems that are really checked, and projects you can show.
              Made for students and working professionals, and free to start.
            </p>
            <div
              className="m-enter flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:gap-6"
              style={{ "--d": 2 } as React.CSSProperties}
            >
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
                <Link href="/sign-up">Start learning free</Link>
              </Button>
              <Link
                href="/talent"
                className="m-link w-fit py-2 font-medium text-primary focus-visible:outline-none"
              >
                Hiring? Find talent
              </Link>
            </div>
          </div>
        </div>
        <div className="relative h-72 sm:h-96 lg:absolute lg:inset-0 lg:h-auto">
          <GrowthField />
        </div>
      </section>

      <Numbers stats={stats} />

      <Section
        id="how"
        title="How it works"
        lead="Four steps, at your own pace. Every step builds on the one before."
      >
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {steps.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-full bg-secondary font-display text-lg font-bold text-secondary-foreground"
                >
                  {index + 1}
                </span>
                <h3 className="text-2xl font-bold">{step.title}</h3>
                <p className="text-muted-foreground">{step.text}</p>
                <Link
                  href={step.href}
                  className="m-link mt-auto w-fit py-1 font-medium text-primary focus-visible:outline-none"
                >
                  {step.link}
                </Link>
              </li>
            ))}
          </ol>
          <SitePhoto photo={photos.learning} sizes="(min-width: 1024px) 480px, 100vw" />
        </div>
      </Section>

      <Section
        id="problems"
        tone="muted"
        title="Practise like a developer"
        lead="Pick a problem, write your code, and submit it. Easy, medium and hard, with real tests behind every one."
      >
        {problems.length > 0 ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <ul className="divide-y divide-border">
              {problems.map((problem) => (
                <li key={problem.slug}>
                  <Link
                    href={`/problems/${problem.slug}`}
                    className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none sm:grid-cols-[1fr_10rem_6rem] sm:px-6"
                  >
                    <span className="flex flex-wrap items-center gap-2 font-medium">
                      {problem.title}
                      {problem.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                    </span>
                    <span className="order-3 col-span-2 text-sm text-muted-foreground sm:order-none sm:col-span-1">
                      {problem.topic}
                    </span>
                    <span className="justify-self-end">
                      <DifficultyBadge difficulty={problem.difficulty} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-muted-foreground">
            New problems are being added. Start with a course while you wait.
          </p>
        )}
        <Button asChild variant="outline" size="lg" className="mt-8 rounded-full">
          <Link href="/problems">See all problems</Link>
        </Button>
      </Section>

      <Section
        id="streak"
        title="A little every day adds up"
        lead="Pass a quiz or solve a new problem each day to grow your streak. Earn XP, level up, and use a streak freeze when life gets busy."
      >
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <ul className="flex flex-col gap-4 text-lg">
            {[
              "Your streak counts in your own time zone.",
              "XP is only given for work that passes, never for just clicking Run.",
              "Climb the weekly leaderboard, or keep your progress private.",
            ].map((line) => (
              <li key={line} className="flex gap-3">
                <Check aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          {/* Sample illustration of the streak card, labelled as such. */}
          <div
            role="img"
            aria-label="Sample streak card: a 6-day streak with one freeze saved"
            className="rounded-3xl border border-border bg-card p-6 shadow-[0_24px_48px_-28px_rgb(8_116_76/0.35)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Streak</p>
                <p className="font-display text-5xl font-bold tabular-nums">
                  6 <span className="text-xl font-normal text-muted-foreground">days</span>
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge variant="sample">Sample</Badge>
                <span className="flex size-12 items-center justify-center rounded-full bg-secondary">
                  <Flame className="size-6 text-leaf" />
                </span>
              </div>
            </div>
            <ol className="mt-8 grid grid-cols-7 gap-2">
              {week.map((d) => (
                <li key={d.day} className="flex flex-col items-center gap-2">
                  <span
                    className={
                      d.done
                        ? "flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground"
                        : "flex size-9 items-center justify-center rounded-full border-2 border-dashed border-input"
                    }
                  >
                    {d.done ? <Check className="size-4" /> : null}
                  </span>
                  <span className="text-xs text-muted-foreground">{d.day}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-sm">
              <span className="font-medium">+40 XP today</span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Snowflake className="size-4" /> 1 freeze saved
              </span>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="hire"
        tone="muted"
        title="Hiring? Find people who have done the work"
        lead="Search learners by skill and level. Every portfolio shows which projects a mentor has reviewed, so you know what is proven."
      >
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="flex flex-col gap-10">
            <ul className="grid gap-6">
              {[
                {
                  title: "Search by skill",
                  text: "Filter by skill, level and job status to find a good match.",
                },
                {
                  title: "Ask in the app",
                  text: "Send a hire request. Contact details are shared once it is accepted.",
                },
                {
                  title: "Adults only",
                  text: "Learners under 18 never appear in search or hiring.",
                },
              ].map((item) => (
                <li key={item.title} className="border-l-2 border-leaf pl-4">
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="mt-1 text-muted-foreground">{item.text}</p>
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="h-12 w-fit rounded-full px-7 text-base">
              <Link href="/talent">Find talent</Link>
            </Button>
          </div>
          <SitePhoto photo={photos.hiring} sizes="(min-width: 1024px) 560px, 100vw" />
        </div>
      </Section>

      <Section id="faq" title="Questions">
        <div className="max-w-3xl divide-y divide-border border-y border-border">
          {faq.map((item) => (
            <details key={item.q} className="group py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-md py-3 text-lg font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                {item.q}
                <span
                  aria-hidden="true"
                  className="text-2xl leading-none text-primary transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-5 text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section aria-labelledby="close-title" className="border-t border-border bg-secondary">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-20 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-24">
          <div className="max-w-xl">
            <h2 id="close-title" className="text-4xl font-bold text-balance sm:text-5xl">
              Start with one lesson today.
            </h2>
            <p className="mt-3 text-lg text-secondary-foreground">
              No card needed. Pick a course and begin.
            </p>
          </div>
          <Button asChild size="lg" className="h-12 w-fit rounded-full px-7 text-base">
            <Link href="/sign-up">Start learning free</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
````

## `src/app/premium/layout.tsx`

````tsx
// Plans show the visitor's own Premium state, so the page renders per request.
export const instant = false;

export default function PremiumLayout({ children }: LayoutProps<"/premium">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
````

## `src/app/premium/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Award, BadgeCheck, Check, FlaskConical, Sparkles } from "lucide-react";
import { ChoosePlanButton } from "@/components/premium/premium-forms";
import { CourseCover } from "@/components/learn/course-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/payments/webhook";
import { getSessionUser } from "@/server/auth";
import { getGameSettings, settingValue } from "@/server/game";
import { getMyPremium, getPrices, paymentsReady } from "@/server/premium";

export const metadata: Metadata = {
  title: "Premium",
  description: "AI Tutor Plus and verifiable certificates, on top of everything that stays free.",
};

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function PremiumPage() {
  const user = await getSessionUser();
  const [prices, premium, settings] = await Promise.all([
    getPrices(),
    user ? getMyPremium() : null,
    getGameSettings(),
  ]);
  const ready = paymentsReady();
  const daily = settingValue(settings, "ai.daily_messages", 30);
  const monthly = settingValue(settings, "ai.monthly_messages", 300);
  const yearlySaving = Math.max(0, prices.monthly * 12 - prices.yearly);

  const features = [
    {
      icon: Sparkles,
      title: "AI Tutor Plus",
      text: `Hints on any lesson or problem, then a full walkthrough. Up to ${daily} messages a day and ${monthly} a month. Off for hackathons.`,
    },
    {
      icon: Award,
      title: "Verifiable certificates",
      text: "Claim a certificate for each finished course or mentor-verified project. Anyone can check its code on a public page.",
    },
    {
      icon: BadgeCheck,
      title: "Everything free stays free",
      text: "Courses, problems, projects, teams, hackathons and your portfolio never need Premium.",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
      <header className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex max-w-2xl flex-col gap-4">
          <Badge variant="warning" className="w-fit">
            <FlaskConical className="size-3.5" aria-hidden="true" /> Test mode: no real payments
          </Badge>
          <h1 className="text-4xl font-bold text-balance sm:text-5xl">
            Premium for learners who want a tutor and proof of their work
          </h1>
          <p className="text-lg text-muted-foreground">
            {formatPrice(prices.monthly)} a month, or {formatPrice(prices.yearly)} a year. Cancel
            any time; you keep Premium until the end of the period you paid for.
          </p>
        </div>
        <div className="hidden aspect-[4/3] overflow-hidden rounded-3xl border border-border lg:block">
          <CourseCover slug="premium" />
        </div>
      </header>

      {premium?.isPremium ? (
        <section
          aria-labelledby="yours-title"
          className="flex flex-col gap-3 rounded-2xl border border-primary/40 bg-secondary p-6 text-secondary-foreground"
        >
          <h2 id="yours-title" className="text-lg font-semibold">
            You have Premium
          </h2>
          <p className="text-sm">
            {premium.plan === "yearly" ? "Yearly" : "Monthly"} plan ·{" "}
            {premium.cancelAtPeriodEnd ? "ends" : "renews"} on{" "}
            {dateFmt.format(new Date(premium.currentPeriodEnd!))}
          </p>
          <Button asChild variant="outline" size="sm" className="w-fit">
            <Link href="/settings/billing">Manage billing</Link>
          </Button>
        </section>
      ) : null}

      <section aria-labelledby="plans-title" className="flex flex-col gap-6">
        <h2 id="plans-title" className="text-3xl font-bold">
          Plans
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {(
            [
              {
                plan: "monthly",
                name: "Monthly",
                price: prices.monthly,
                per: "per month",
                note: "Billed every month.",
              },
              {
                plan: "yearly",
                name: "Yearly",
                price: prices.yearly,
                per: "per year",
                note: yearlySaving
                  ? `Billed once a year. Saves ${formatPrice(yearlySaving)} compared with monthly.`
                  : "Billed once a year.",
              },
            ] as const
          ).map((p) => (
            <li
              key={p.plan}
              className={
                p.plan === "yearly"
                  ? "flex flex-col gap-4 rounded-3xl border-2 border-primary bg-card p-7 shadow-[0_24px_48px_-28px_rgb(8_116_76/0.45)]"
                  : "flex flex-col gap-4 rounded-3xl border border-border bg-card p-7"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold">{p.name}</h3>
                {p.plan === "yearly" && yearlySaving ? (
                  <Badge variant="success">Best value</Badge>
                ) : null}
              </div>
              <p>
                <span className="font-display text-5xl font-bold tabular-nums">
                  {formatPrice(p.price)}
                </span>{" "}
                <span className="text-muted-foreground">{p.per}</span>
              </p>
              <p className="text-sm text-muted-foreground">{p.note}</p>
              <ul className="flex flex-col gap-1.5 text-sm">
                {["AI Tutor Plus", "Verifiable certificates", "Cancel any time"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="size-4 text-primary" aria-hidden="true" /> {f}
                  </li>
                ))}
              </ul>
              <div className="mt-auto">
                {premium?.isPremium ? null : !user ? (
                  <Button
                    asChild
                    className="w-full"
                    variant={p.plan === "yearly" ? "default" : "outline"}
                  >
                    <Link href={`/sign-in?next=${encodeURIComponent("/premium")}`}>
                      Sign in to choose {p.name.toLowerCase()}
                    </Link>
                  </Button>
                ) : ready ? (
                  <ChoosePlanButton
                    plan={p.plan}
                    label={`Choose ${p.name.toLowerCase()}`}
                    primary={p.plan === "yearly"}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Payments are not set up on this server yet.
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="features-title" className="flex flex-col gap-6">
        <h2 id="features-title" className="text-3xl font-bold">
          What Premium adds
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {features.map((f) => (
            <li
              key={f.title}
              className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-secondary">
                <f.icon className="size-5 text-primary" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-bold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
````

## `src/app/problems/[slug]/page.tsx`

````tsx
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
import { ExplanationPanel } from "@/components/problems/explanation-panel";
import {
  getCompareOptions,
  getExplanation,
  getOwnSubmissions,
  getProblem,
} from "@/server/problems";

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

  const [profile, submissions, compare, premium, explanation] = await Promise.all([
    user ? getOwnProfile() : Promise.resolve(null),
    user ? getOwnSubmissions(problem.id) : Promise.resolve([]),
    getCompareOptions(problem.id),
    user ? getMyPremium() : Promise.resolve(null),
    getExplanation(problem.id),
  ]);
  const here = `/problems/${problem.slug}`;
  const canSubmit = Boolean(user && profile?.onboarded_at);
  const signInHref = user
    ? `/onboarding?next=${encodeURIComponent(here)}`
    : `/sign-in?next=${encodeURIComponent(here)}`;

  const description = (
    <div className="flex flex-col gap-6">
      <Markdown source={problem.statement_md} />
      <div className="flex flex-col gap-4">
        {problem.samples.map((s, i) => (
          <div key={s.position} className="flex flex-col gap-2">
            <h2 className="text-sm font-bold">Example {i + 1}</h2>
            <div className="flex flex-col gap-1 border-l-2 border-border pl-4 font-mono text-sm">
              <p>
                <span className="font-sans font-semibold">Input: </span>
                {problem.function_name}({s.args.map((a) => formatValue(a, 200)).join(", ")})
              </p>
              <p className="whitespace-pre-wrap">
                <span className="font-sans font-semibold">Output: </span>
                {formatValue(s.expected, 300)}
              </p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Submit also runs hidden tests. Each test has a {problem.time_limit_ms / 1000}-second time
        limit and a memory limit, and your code has no internet access.
      </p>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/problems" className="m-link hover:text-foreground">
            Problems
          </Link>
          <span aria-hidden="true"> / </span>
          <span>{problem.topic}</span>
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-balance sm:text-3xl">{problem.title}</h1>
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
        explanation={<ExplanationPanel explanation={explanation} signedIn={Boolean(user)} />}
        explanationUnlocked={explanation.state === "unlocked"}
        tutor={
          canSubmit ? { problemId: problem.id, premium: Boolean(premium?.isPremium) } : undefined
        }
      />
    </div>
  );
}
````

## `src/app/problems/layout.tsx`

````tsx
// Problem pages show the visitor's own solved state and submissions, so they render per request.
export const instant = false;

export default function ProblemsLayout({ children }: LayoutProps<"/problems">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
````

## `src/app/problems/page.tsx`

````tsx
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
````

## `src/app/remove-my-data/page.tsx`

````tsx
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { RemovalForm } from "@/components/leads/lead-forms";

export const metadata: Metadata = {
  title: "Remove a business listing",
  description: "Ask us to remove your business from our leads. No account needed.",
};

export default function RemoveMyDataPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-16 sm:px-6">
      <ShieldCheck className="size-8 text-primary" aria-hidden="true" />
      <h1 className="text-4xl font-bold text-balance">Remove a business listing</h1>
      <p className="text-muted-foreground">
        If your business appears in our business leads and you want it removed, tell us here. You do
        not need an account. A listing that matches your email or website is hidden straight away,
        and a person confirms the removal within 7 days.
      </p>
      <RemovalForm />
    </div>
  );
}
````

## `src/app/styleguide/page.tsx`

````tsx
import type { Metadata } from "next";
import { LevelCard } from "@/components/game/level-card";
import { Medals } from "@/components/game/medals";
import { RecentXp } from "@/components/game/recent-xp";
import { SkillLevels } from "@/components/game/skill-levels";
import { StreakCard } from "@/components/game/streak-card";
import { EmptyState } from "@/components/states/empty-state";
import { DEFAULT_LEVEL_SETTINGS, addDays, levelProgress, streakWeek } from "@/lib/game";
import { ErrorState } from "@/components/states/error-state";
import { LoadingState } from "@/components/states/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "UI states" };

/** Internal reference page for the shared UI building blocks. */
export default function StyleguidePage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">UI states</h1>
        <p className="text-muted-foreground">
          Internal reference for buttons, badges and the loading, empty and error patterns.
        </p>
      </header>

      <section aria-labelledby="buttons" className="flex flex-col gap-4">
        <h2 id="buttons" className="text-lg font-semibold">
          Buttons
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <section aria-labelledby="badges" className="flex flex-col gap-4">
        <h2 id="badges" className="text-lg font-semibold">
          Badges
        </h2>
        <div className="flex flex-wrap gap-3">
          <Badge>Python</Badge>
          <Badge variant="secondary">Medium</Badge>
          <Badge variant="outline">Draft</Badge>
          <Badge variant="sample">Sample data</Badge>
        </div>
      </section>

      <section aria-labelledby="states" className="flex flex-col gap-4">
        <h2 id="states" className="text-lg font-semibold">
          States
        </h2>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Loading</CardTitle>
              <CardDescription>Skeletons with a screen-reader label.</CardDescription>
            </CardHeader>
            <CardContent>
              <LoadingState label="Loading example" />
            </CardContent>
          </Card>
          <EmptyState
            title="No problems solved yet"
            description="Solve your first problem to see it here."
            action={<Button size="sm">Browse problems</Button>}
          />
          <ErrorState
            action={
              <Button size="sm" variant="outline">
                Try again
              </Button>
            }
          />
        </div>
      </section>
      <section aria-labelledby="progress-widgets" className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <h2 id="progress-widgets" className="text-lg font-semibold">
            Progress widgets
          </h2>
          <Badge variant="sample">Sample</Badge>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <LevelCard progress={levelProgress(1240)} />
          <StreakCard
            state={{ kind: "frozen", streak: 9, freezesNeeded: 1 }}
            freezes={1}
            maxFreezes={2}
            longest={14}
            week={streakWeek(
              { currentStreak: 9, lastCountedLocalDate: "2026-06-13" },
              "2026-06-15",
              { kind: "frozen", streak: 9, freezesNeeded: 1 },
            )}
            activity={Array.from({ length: 35 }, (_, i) => ({
              date: addDays("2026-06-15", i - 34),
              xp: [0, 30, 10, 0, 60, 20, 0][i % 7]! * (i > 20 ? 1 : 0.5),
            }))}
          />
          <div className="md:col-span-2 xl:col-span-1">
            <Medals
              medals={[
                { medal: "bronze", earned: true, requirement: "Reach level 5." },
                {
                  medal: "silver",
                  earned: false,
                  requirement: "Level 12 and 1 verified project. Projects open later.",
                },
                {
                  medal: "gold",
                  earned: false,
                  requirement: "Level 25 and 3 verified projects. Projects open later.",
                },
              ]}
            />
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <SkillLevels
            settings={DEFAULT_LEVEL_SETTINGS}
            skills={[
              { slug: "python", name: "Python", xp: 860, level: 0 },
              { slug: "numpy", name: "NumPy", xp: 240, level: 0 },
              { slug: "pandas", name: "Pandas", xp: 140, level: 0 },
              { slug: "cpp", name: "C++", xp: 0, level: 0 },
            ]}
          />
          <RecentXp
            entries={[
              { id: 3, amount: 60, source_type: "problem", created_at: "2026-11-29T09:00:00Z" },
              {
                id: 2,
                amount: 20,
                source_type: "streak_bonus",
                created_at: "2026-11-28T09:00:00Z",
              },
              { id: 1, amount: 20, source_type: "quiz", created_at: "2026-11-28T08:00:00Z" },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
````

## `src/app/u/[username]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Briefcase,
  ExternalLink,
  FileText,
  GraduationCap,
  Lock,
  MapPin,
  Settings2,
} from "lucide-react";
import { MedalBadge } from "@/components/hackathons/hackathon-bits";
import { HireRequestForm, ReportButton } from "@/components/portfolio/portfolio-forms";
import { Stars } from "@/components/portfolio/stars";
import { ActionButton } from "@/components/teams/action-button";
import { CourseCover } from "@/components/learn/course-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { jobStatusLabel, ratingText } from "@/lib/validation/portfolio";
import { getSessionUser } from "@/server/auth";
import { blockAction } from "@/server/actions/portfolio";
import { getPublicPortfolio, type PortfolioFileRef } from "@/server/portfolio";

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  const p = await getPublicPortfolio(username);
  // Private portfolios have no title either, and are never indexed.
  return p
    ? { title: p.display_name, description: p.headline || undefined, robots: { index: false } }
    : { title: "Page not found", robots: { index: false } };
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });

function Files({ files }: { files: PortfolioFileRef[] }) {
  if (!files.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {files.map((f) => (
        <li key={f.id}>
          <a
            href={`/api/portfolio-files/${f.id}`}
            className="m-lift inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border px-3 text-sm hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <FileText className="size-4" aria-hidden="true" />
            {f.file_name}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function PortfolioPage({ params }: PageProps<"/u/[username]">) {
  const { username } = await params;
  const user = await getSessionUser();
  const p = await getPublicPortfolio(username);
  if (!p) notFound();
  const signedInOther = Boolean(user) && !p.is_owner;

  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      {p.is_owner && (!p.is_public || p.hidden_by_admin) ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-border bg-muted px-3.5 py-3 text-sm"
        >
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            {p.hidden_by_admin
              ? "A moderator hid this page. Only you can see it."
              : "Only you can see this page. Switch your portfolio on to show it to clients."}
          </p>
        </div>
      ) : null}

      <header className="flex flex-col gap-4 overflow-hidden rounded-3xl border border-border bg-card pb-6">
        <div className="h-28 sm:h-36">
          <CourseCover slug={`person:${p.username}`} />
        </div>
        <div className="flex flex-col gap-4 px-5 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            {p.job_status ? (
              <Badge variant={p.job_status === "unemployed_looking" ? "success" : "secondary"}>
                <Briefcase className="size-3.5" aria-hidden="true" /> {jobStatusLabel[p.job_status]}
              </Badge>
            ) : null}
            {p.location && (p.location.city || p.location.country) ? (
              <Badge variant="outline">
                <MapPin className="size-3.5" aria-hidden="true" />
                {[p.location.city, p.location.country].filter(Boolean).join(", ")}
              </Badge>
            ) : null}
          </div>
          <h1 className="text-4xl font-bold text-balance">{p.display_name}</h1>
          <p className="text-muted-foreground">@{p.username}</p>
          {p.headline ? <p className="text-xl">{p.headline}</p> : null}
          <p className="flex flex-wrap items-center gap-2 text-sm">
            {p.rating.count ? <Stars value={p.rating.average ?? 0} /> : null}
            <span className="text-muted-foreground">
              {ratingText(p.rating.average, p.rating.count)}
            </span>
          </p>
          {p.is_owner ? (
            <Button asChild variant="outline" size="sm" className="w-fit">
              <Link href="/settings/portfolio">
                <Settings2 className="size-4" aria-hidden="true" /> Edit portfolio
              </Link>
            </Button>
          ) : null}
          {p.about ? <p className="max-w-prose whitespace-pre-line">{p.about}</p> : null}
        </div>
      </header>

      {p.skills.length ? (
        <Section id="skills-title" title="Skills">
          <ul className="flex flex-wrap gap-2">
            {p.skills.map((s) => (
              <li
                key={s.name}
                className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm"
              >
                {s.name} <span className="font-mono text-muted-foreground">level {s.level}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Levels come from work checked on this site, not from self-assessment.
          </p>
        </Section>
      ) : null}

      {p.verified_projects.length || p.event_medals.length ? (
        <Section id="verified-title" title="Verified work">
          <ul className="grid gap-3 sm:grid-cols-2">
            {p.verified_projects.map((v) => (
              <li
                key={v.title}
                className="flex items-start gap-3 rounded-xl border border-success/30 bg-card p-4"
              >
                <BadgeCheck
                  className="mt-0.5 size-5 shrink-0 text-success-foreground"
                  aria-hidden="true"
                />
                <span>
                  <span className="block font-medium">{v.title}</span>
                  <span className="text-sm text-muted-foreground">
                    Passed mentor review · {dateFmt.format(new Date(v.verified_at))}
                  </span>
                </span>
              </li>
            ))}
            {p.event_medals.map((m) => (
              <li
                key={m.slug}
                className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <MedalBadge medal={m.medal} />
                <Link href={`/hackathons/${m.slug}#results`} className="m-link font-medium">
                  {m.hackathon}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section id="projects-title" title="Projects">
        {p.items.length ? (
          <ul className="flex flex-col gap-4">
            {p.items.map((i) => (
              <li
                key={i.id}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
              >
                <h3 className="font-semibold">{i.title}</h3>
                {i.description ? (
                  <p className="text-sm whitespace-pre-line text-muted-foreground">
                    {i.description}
                  </p>
                ) : null}
                {i.url ? (
                  <a
                    href={i.url}
                    className="m-link inline-flex w-fit items-center gap-1 text-sm text-primary"
                    rel="noopener noreferrer nofollow ugc"
                    target="_blank"
                  >
                    Open project <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
                <Files files={i.files} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No projects added yet.</p>
        )}
      </Section>

      <Section id="quals-title" title="Qualifications">
        {p.qualifications_hidden ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Lock className="size-4" aria-hidden="true" /> Shown to signed-in clients only.
          </p>
        ) : p.qualifications.length ? (
          <ul className="flex flex-col gap-3">
            {p.qualifications.map((q) => (
              <li key={q.id} className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                <div className="flex flex-col gap-2">
                  <p>
                    <span className="font-medium">{q.title}</span>
                    <span className="block text-sm text-muted-foreground">
                      {[q.institution, q.year].filter(Boolean).join(" · ")}
                    </span>
                  </p>
                  <Files files={q.files} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No qualifications added yet.</p>
        )}
      </Section>

      <Section id="reviews-title" title="Client reviews">
        {p.reviews.length ? (
          <ul className="flex flex-col gap-4">
            {p.reviews.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
              >
                <p className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{r.client}</span>
                  <Stars value={r.rating} />
                </p>
                {r.comment ? <p className="text-sm whitespace-pre-line">{r.comment}</p> : null}
                {r.reply ? (
                  <p className="border-l-2 border-primary/40 pl-3 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">
                      Reply from {p.display_name}:{" "}
                    </span>
                    {r.reply}
                  </p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  {dateFmt.format(new Date(r.created_at))}
                </p>
                {signedInOther ? (
                  <ReportButton kind="review" targetId={r.id} label="Report review" />
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">
            No reviews yet. Reviews come only from clients whose request was accepted and finished.
          </p>
        )}
      </Section>

      {!p.is_owner ? (
        <section
          aria-labelledby="hire-title"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
        >
          <h2 id="hire-title" className="text-xl font-semibold">
            Hire {p.display_name}
          </h2>
          {p.viewer_is_client ? (
            <HireRequestForm username={p.username} name={p.display_name} />
          ) : user ? (
            <p className="text-muted-foreground">
              Hire requests come from client accounts (adults who want to hire).
            </p>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <p className="text-muted-foreground">
                Sign in with a client account to send a hire request.
              </p>
              <Button asChild>
                <Link href={`/sign-in?next=${encodeURIComponent(`/u/${p.username}`)}`}>
                  Sign in to hire
                </Link>
              </Button>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Contact details are shared only after {p.display_name} accepts your request. No payments
            happen on this site.
          </p>
        </section>
      ) : null}

      {signedInOther ? (
        <div className="flex flex-wrap items-start gap-2 border-t border-border pt-4">
          <ReportButton kind="profile" targetId={p.user_id} label="Report profile" />
          <ActionButton
            action={blockAction}
            fields={{ username: p.username }}
            variant="ghost"
            confirm={`Block @${p.username}? Neither of you will see the other, and open requests end.`}
            pendingLabel="Blocking…"
          >
            Block @{p.username}
          </ActionButton>
        </div>
      ) : null}
    </article>
  );
}
````

## `src/app/u/layout.tsx`

````tsx
// Portfolio pages depend on who is looking (private, blocked, clients-only fields).
export const instant = false;

export default function PortfolioLayout({ children }: LayoutProps<"/u">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
````

## `src/app/verify/[code]/page.tsx`

````tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, ShieldAlert, ShieldCheck } from "lucide-react";
import { verifyCertificate } from "@/server/certificates";

export const metadata: Metadata = { title: "Certificate", robots: { index: false } };

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default async function CertificateVerificationPage({ params }: PageProps<"/verify/[code]">) {
  const { code } = await params;
  const c = await verifyCertificate(code);
  if (!c) notFound();
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-16 sm:px-6">
      {c.revoked ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 font-medium"
        >
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
          <span>
            Revoked{c.revoked_at ? ` on ${dateFmt.format(new Date(c.revoked_at))}` : ""}. This
            certificate is no longer valid
            {c.revoked_reason ? `: ${c.revoked_reason}` : "."}
          </span>
        </p>
      ) : (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/5 px-4 py-3 font-medium"
        >
          <ShieldCheck className="size-5 text-success-foreground" aria-hidden="true" /> Valid
          certificate
        </p>
      )}
      <article className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-8">
        <Award className="size-10 text-primary" aria-hidden="true" />
        <p className="text-sm font-medium text-muted-foreground">
          {c.kind === "course" ? "Course completed" : "Project verified by a mentor"}
        </p>
        <h1 className="text-3xl font-bold text-balance">{c.title}</h1>
        <p className="text-lg">
          Awarded to <span className="font-semibold">{c.holder_name}</span>
        </p>
        <dl className="grid grid-cols-2 gap-2 border-t border-border pt-4 text-sm">
          <dt className="text-muted-foreground">Issued</dt>
          <dd>{dateFmt.format(new Date(c.issued_at))}</dd>
          <dt className="text-muted-foreground">Code</dt>
          <dd className="font-mono tracking-wider">{c.code}</dd>
        </dl>
      </article>
      <Link href="/verify" className="m-link w-fit text-sm text-primary">
        Check another code
      </Link>
    </div>
  );
}
````

## `src/app/verify/layout.tsx`

````tsx
// Verification reads the certificate at request time (revocations show at once).
export const instant = false;

export default function VerifyLayout({ children }: LayoutProps<"/verify">) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}
````

## `src/app/verify/page.tsx`

````tsx
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description: "Check that a certificate is real.",
};

export default async function VerifyPage({ searchParams }: PageProps<"/verify">) {
  const { code } = await searchParams;
  const value = typeof code === "string" ? code.trim().toUpperCase() : "";
  if (/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(value)) redirect(`/verify/${value}`);
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-16 sm:px-6">
      <ShieldCheck className="size-8 text-primary" aria-hidden="true" />
      <h1 className="text-4xl font-bold">Verify a certificate</h1>
      <p className="text-muted-foreground">
        Enter the 12-character code printed on the certificate.
      </p>
      <form method="get" className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <Field
            id="verify-code"
            label="Certificate code"
            error={value ? "Codes look like ABCD-EFGH-JKLM." : undefined}
          >
            {(p) => (
              <Input
                {...p}
                name="code"
                placeholder="ABCD-EFGH-JKLM"
                autoCapitalize="characters"
                defaultValue={value}
                className="font-mono"
              />
            )}
          </Field>
        </div>
        <Button type="submit">Check code</Button>
      </form>
    </div>
  );
}
````

## `src/components/admin/bulk-status.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { setCourseLessonsStatusAction } from "@/server/actions/content-admin";

/** Publish or unpublish every lesson of one course at once. */
export function BulkLessonStatus({
  courseId,
  courseTitle,
}: {
  courseId: string;
  courseTitle: string;
}) {
  const [state, action] = useActionState(setCourseLessonsStatusAction, initialFormState);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {(["published", "draft"] as const).map((status) => (
          <form key={status} action={action}>
            <input type="hidden" name="courseId" value={courseId} />
            <input type="hidden" name="status" value={status} />
            <SubmitButton
              size="sm"
              variant="outline"
              pendingLabel="Saving…"
              aria-label={`${status === "published" ? "Publish" : "Unpublish"} all lessons in ${courseTitle}`}
            >
              {status === "published" ? "Publish all lessons" : "Unpublish all lessons"}
            </SubmitButton>
          </form>
        ))}
      </div>
      <FormMessage state={state} />
    </div>
  );
}
````

## `src/components/admin/create-forms.tsx`

````tsx
"use client";

import { useActionState, useId } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState, type FormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import {
  createCourseAction,
  createLessonAction,
  createModuleAction,
  createPathAction,
} from "@/server/actions/content-admin";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/** A small collapsible "add" form used throughout the content tree. */
function AddForm({
  summary,
  action,
  hidden,
  fields,
  submitLabel,
}: {
  summary: string;
  action: Action;
  hidden: Record<string, string>;
  fields: { name: string; label: string; hint?: string }[];
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialFormState);
  const idPrefix = useId();
  return (
    <details className="group rounded-lg border border-dashed border-border px-3 py-2 text-sm open:bg-muted/40">
      <summary className="cursor-pointer list-none font-medium text-primary [&::-webkit-details-marker]:hidden">
        + {summary}
      </summary>
      <form action={formAction} className="mt-3 flex flex-col gap-3 pb-2" noValidate>
        {Object.entries(hidden).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <FormMessage state={state} />
        {fields.map((f) => (
          <Field
            key={f.name}
            id={`${idPrefix}-${f.name}`}
            label={f.label}
            hint={f.hint}
            error={state.fields?.[f.name]}
          >
            {(p) => (
              <Input
                {...p}
                name={f.name}
                defaultValue={state.status === "error" ? state.values?.[f.name] : ""}
              />
            )}
          </Field>
        ))}
        <div>
          <SubmitButton size="sm">{submitLabel}</SubmitButton>
        </div>
      </form>
    </details>
  );
}

const slugHint = "Lowercase words joined by hyphens, e.g. python-basics. Used in the web address.";

export function NewPathForm() {
  return (
    <AddForm
      summary="Add a learning path"
      action={createPathAction}
      hidden={{}}
      submitLabel="Create path"
      fields={[
        { name: "title", label: "Title" },
        { name: "slug", label: "Web address", hint: slugHint },
        { name: "summary", label: "Summary" },
      ]}
    />
  );
}

export function NewCourseForm({ pathId }: { pathId: string }) {
  return (
    <AddForm
      summary="Add a course"
      action={createCourseAction}
      hidden={{ pathId }}
      submitLabel="Create course"
      fields={[
        { name: "title", label: "Title" },
        { name: "slug", label: "Web address", hint: slugHint },
        { name: "summary", label: "Summary" },
      ]}
    />
  );
}

export function NewModuleForm({ courseId }: { courseId: string }) {
  return (
    <AddForm
      summary="Add a module"
      action={createModuleAction}
      hidden={{ courseId }}
      submitLabel="Create module"
      fields={[{ name: "title", label: "Title" }]}
    />
  );
}

export function NewLessonForm({ moduleId }: { moduleId: string }) {
  return (
    <AddForm
      summary="Add a lesson"
      action={createLessonAction}
      hidden={{ moduleId }}
      submitLabel="Create and edit lesson"
      fields={[
        { name: "title", label: "Title" },
        { name: "slug", label: "Web address", hint: slugHint },
      ]}
    />
  );
}
````

## `src/components/admin/game-setting-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { updateGameSettingAction } from "@/server/actions/game-admin";

export function GameSettingForm({
  settingKey,
  value,
  description,
  min,
  max,
}: {
  settingKey: string;
  value: number;
  description: string;
  min: number;
  max: number;
}) {
  const [state, action] = useActionState(updateGameSettingAction, initialFormState);
  const id = `setting-${settingKey.replaceAll(".", "-")}`;
  return (
    <form
      action={action}
      className="flex flex-col gap-2 py-3 sm:flex-row sm:items-end sm:gap-4"
      noValidate
    >
      <input type="hidden" name="key" value={settingKey} />
      <div className="min-w-0 flex-1">
        <Field id={id} label={description} error={state.fields?.value}>
          {(p) => (
            <Input
              {...p}
              name="value"
              type="number"
              inputMode="numeric"
              min={min}
              max={max}
              step={1}
              defaultValue={value}
              className="w-32"
            />
          )}
        </Field>
        <p className="mt-1 font-mono text-xs text-muted-foreground">{settingKey}</p>
      </div>
      <div className="flex flex-col items-start gap-2">
        <SubmitButton size="sm" variant="outline" pendingLabel="Saving…">
          Save
        </SubmitButton>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
````

## `src/components/admin/import-tutorials.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { importTutorialsAction } from "@/server/actions/import-tutorials";

export function ImportTutorials() {
  const [state, action] = useActionState(importTutorialsAction, initialFormState);
  return (
    <form
      action={action}
      className="flex flex-col gap-3 rounded-xl border border-dashed border-border p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold">Courses from content files</h2>
        <p className="text-sm text-muted-foreground">
          Brings the Python, NumPy, Pandas and C++ courses up to date with the content files in the
          code: adds new chapters and pages, and updates pages that still have an earlier version
          from the code. Pages you edited here are never overwritten, and nothing is deleted.
        </p>
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton size="sm" variant="outline" pendingLabel="Updating…">
          Update courses from content files
        </SubmitButton>
      </div>
    </form>
  );
}
````

## `src/components/admin/lesson-editor.tsx`

````tsx
"use client";

import { useActionState, useState } from "react";
import { Markdown } from "@/components/content/markdown";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Textarea } from "@/components/ui/input";
import { updateLessonAction } from "@/server/actions/content-admin";
import { cn } from "@/lib/utils";

export function LessonEditor({
  lesson,
}: {
  lesson: {
    id: string;
    title: string;
    slug: string;
    summary: string;
    body_md: string;
    estimated_minutes: number;
  };
}) {
  const [state, action] = useActionState(updateLessonAction, initialFormState);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [body, setBody] = useState(lesson.body_md);
  const v = (key: string, fallback: string) => state.values?.[key] ?? fallback;

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="id" value={lesson.id} />
      <FormMessage state={state} />
      <div className="grid gap-5 sm:grid-cols-[1fr_14rem]">
        <Field id="title" label="Title" error={state.fields?.title}>
          {(p) => <Input {...p} name="title" defaultValue={v("title", lesson.title)} />}
        </Field>
        <Field
          id="estimatedMinutes"
          label="Minutes to complete"
          error={state.fields?.estimatedMinutes}
        >
          {(p) => (
            <Input
              {...p}
              name="estimatedMinutes"
              type="number"
              min={1}
              max={240}
              defaultValue={v("estimatedMinutes", String(lesson.estimated_minutes))}
            />
          )}
        </Field>
      </div>
      <Field
        id="slug"
        label="Web address"
        hint={`/learn/lesson/${lesson.slug}`}
        error={state.fields?.slug}
      >
        {(p) => <Input {...p} name="slug" defaultValue={v("slug", lesson.slug)} />}
      </Field>
      <Field id="summary" label="Summary" error={state.fields?.summary}>
        {(p) => <Input {...p} name="summary" defaultValue={v("summary", lesson.summary)} />}
      </Field>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="bodyMd" className="text-sm font-medium">
            Lesson text (Markdown)
          </label>
          <div
            role="tablist"
            aria-label="Editor view"
            className="inline-flex rounded-md border border-border p-0.5 text-sm"
          >
            {(["write", "preview"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn(
                  "min-h-8 rounded px-3 capitalize focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  tab === t
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-muted-foreground",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <Textarea
          id="bodyMd"
          name="bodyMd"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className={cn("min-h-[28rem] font-mono text-sm", tab !== "write" && "hidden")}
          aria-invalid={state.fields?.bodyMd ? true : undefined}
          spellCheck
        />
        {tab === "preview" ? (
          <div className="min-h-[28rem] rounded-md border border-border bg-background p-5">
            <Markdown source={body} />
          </div>
        ) : null}
        <p className="text-sm text-muted-foreground">
          Use ## for headings, `code` for inline code and ```python fences for code blocks. HTML is
          not rendered.
        </p>
        {state.fields?.bodyMd ? (
          <p className="text-sm text-destructive">{state.fields.bodyMd}</p>
        ) : null}
      </div>

      <div>
        <SubmitButton>Save lesson</SubmitButton>
      </div>
    </form>
  );
}
````

## `src/components/admin/question-editor.tsx`

````tsx
"use client";

import { useActionState, useId } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select, Textarea } from "@/components/ui/input";
import {
  deleteQuestionAction,
  saveQuestionAction,
  updatePassPercentAction,
} from "@/server/actions/content-admin";
import { OPTION_IDS } from "@/lib/validation/content";

export interface EditableQuestion {
  id: string;
  prompt: string;
  kind: "single" | "multiple";
  options: { id: string; text: string }[];
  correct_option_ids: string[];
  explanation: string;
}

export function QuestionEditor({
  lessonId,
  question,
  number,
}: {
  lessonId: string;
  question?: EditableQuestion;
  number?: number;
}) {
  const [state, action] = useActionState(saveQuestionAction, initialFormState);
  const [delState, deleteAction] = useActionState(deleteQuestionAction, initialFormState);
  const uid = useId();
  const optionText = (id: string) => question?.options.find((o) => o.id === id)?.text ?? "";

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
      <form action={action} className="flex flex-col gap-4" noValidate>
        <input type="hidden" name="lessonId" value={lessonId} />
        {question ? <input type="hidden" name="questionId" value={question.id} /> : null}
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">{question ? `Question ${number}` : "New question"}</h3>
        </div>
        <FormMessage state={state} />
        <Field id={`${uid}-prompt`} label="Question" error={state.fields?.prompt}>
          {(p) => (
            <Textarea
              {...p}
              name="prompt"
              className="min-h-20"
              defaultValue={question?.prompt ?? ""}
            />
          )}
        </Field>
        <Field id={`${uid}-kind`} label="Answer type">
          {(p) => (
            <Select {...p} name="kind" defaultValue={question?.kind ?? "single"}>
              <option value="single">One correct answer</option>
              <option value="multiple">Several correct answers</option>
            </Select>
          )}
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">
            Options (leave unused ones empty; tick the correct ones)
          </legend>
          {OPTION_IDS.map((id) => (
            <div key={id} className="flex items-center gap-3">
              <input
                type="checkbox"
                name="correct"
                value={id}
                id={`${uid}-correct-${id}`}
                defaultChecked={question?.correct_option_ids.includes(id)}
                className="size-4 accent-[var(--primary)]"
                aria-label={`Option ${id.toUpperCase()} is correct`}
              />
              <label
                htmlFor={`${uid}-opt-${id}`}
                className="w-5 font-mono text-sm text-muted-foreground"
              >
                {id.toUpperCase()}
              </label>
              <Input
                id={`${uid}-opt-${id}`}
                name={`option_${id}`}
                defaultValue={optionText(id)}
                className="h-10"
              />
            </div>
          ))}
          {state.fields?.options ? (
            <p className="text-sm text-destructive">{state.fields.options}</p>
          ) : null}
          {state.fields?.correct ? (
            <p className="text-sm text-destructive">{state.fields.correct}</p>
          ) : null}
        </fieldset>
        <Field
          id={`${uid}-explanation`}
          label="Explanation (shown only after a learner passes)"
          error={state.fields?.explanation}
        >
          {(p) => (
            <Textarea
              {...p}
              name="explanation"
              className="min-h-16"
              defaultValue={question?.explanation ?? ""}
            />
          )}
        </Field>
        <div>
          <SubmitButton size="sm">{question ? "Save question" : "Add question"}</SubmitButton>
        </div>
      </form>
      {question ? (
        <form action={deleteAction} className="border-t border-border pt-3">
          <input type="hidden" name="lessonId" value={lessonId} />
          <input type="hidden" name="questionId" value={question.id} />
          <FormMessage state={delState} />
          <SubmitButton
            size="sm"
            variant="ghost"
            className="text-destructive"
            pendingLabel="Removing…"
          >
            Remove question {number}
          </SubmitButton>
        </form>
      ) : null}
    </div>
  );
}

export function PassPercentForm({
  lessonId,
  passPercent,
}: {
  lessonId: string;
  passPercent: number;
}) {
  const [state, action] = useActionState(updatePassPercentAction, initialFormState);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3" noValidate>
      <input type="hidden" name="lessonId" value={lessonId} />
      <Field id="passPercent" label="Pass mark (%)" error={state.fields?.passPercent}>
        {(p) => (
          <Input
            {...p}
            name="passPercent"
            type="number"
            min={1}
            max={100}
            defaultValue={passPercent}
            className="w-28"
          />
        )}
      </Field>
      <SubmitButton size="sm" variant="outline">
        Save pass mark
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
````

## `src/components/admin/status-badge.tsx`

````tsx
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: "draft" | "published" }) {
  return status === "published" ? <Badge>Published</Badge> : <Badge variant="outline">Draft</Badge>;
}
````

## `src/components/admin/status-toggle.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { setStatusAction } from "@/server/actions/content-admin";

export function StatusToggle({
  kind,
  id,
  status,
  label,
}: {
  kind: "path" | "course" | "lesson";
  id: string;
  status: "draft" | "published";
  label: string;
}) {
  const [state, action] = useActionState(setStatusAction, initialFormState);
  const publish = status === "draft";
  return (
    <form action={action} className="flex flex-col items-end gap-1">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={publish ? "published" : "draft"} />
      <SubmitButton
        size="sm"
        variant={publish ? "default" : "outline"}
        aria-label={`${publish ? "Publish" : "Unpublish"} ${kind} ${label}`}
        pendingLabel={publish ? "Publishing…" : "Saving…"}
      >
        {publish ? "Publish" : "Unpublish"}
      </SubmitButton>
      {state.status === "error" ? (
        <p role="alert" className="max-w-56 text-right text-xs text-destructive">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
````

## `src/components/app/app-nav.tsx`

````tsx
"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BadgeCheck,
  BookOpenCheck,
  Briefcase,
  ChevronDown,
  ClipboardCheck,
  FileBadge,
  FolderKanban,
  Gavel,
  Inbox,
  LayoutDashboard,
  MessagesSquare,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  Trophy,
  UserSearch,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** Icons by name, so the server layout can pass plain data to this client component. */
const icons = {
  dashboard: LayoutDashboard,
  admin: ShieldCheck,
  leaderboard: Trophy,
  certificates: FileBadge,
  projects: FolderKanban,
  teams: UsersRound,
  review: ClipboardCheck,
  organise: Award,
  judging: Gavel,
  community: Users,
  messages: MessagesSquare,
  talent: UserSearch,
  requests: Inbox,
  leads: Store,
  premium: Sparkles,
  settings: Settings,
  content: BookOpenCheck,
  verified: BadgeCheck,
  hire: Briefcase,
} satisfies Record<string, LucideIcon>;

export type NavIcon = keyof typeof icons;

export interface NavItem {
  href: string;
  label: string;
  icon: NavIcon;
  /** Heading of the group the item sits under; items without one come first. */
  group?: string;
  exact?: boolean;
  /** The item is current anywhere under this path (e.g. all of /settings). */
  section?: string;
}

function isActive(item: NavItem, pathname: string) {
  return (
    pathname === item.href ||
    (!item.exact && pathname.startsWith(`${item.href}/`)) ||
    (item.section !== undefined &&
      (pathname === item.section || pathname.startsWith(`${item.section}/`)))
  );
}

function groupsOf(items: NavItem[]) {
  const groups: { title: string | null; items: NavItem[] }[] = [];
  for (const item of items) {
    const title = item.group ?? null;
    const last = groups.at(-1);
    if (last && last.title === title) last.items.push(item);
    else groups.push({ title, items: [item] });
  }
  return groups;
}

function NavList({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const prefix = useId();
  return (
    <div className="flex flex-col gap-5">
      {groupsOf(items).map((group, index) => {
        const headingId = group.title ? `${prefix}-group-${index}` : undefined;
        return (
          <div key={`${group.title ?? "top"}-${index}`} className="flex flex-col gap-1">
            {group.title ? (
              <p id={headingId} className="px-3 pb-1 text-xs font-semibold text-muted-foreground">
                {group.title}
              </p>
            ) : null}
            <ul aria-labelledby={headingId} className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isActive(item, pathname);
                const Icon = icons[item.icon];
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:min-h-9",
                        active && "bg-secondary font-semibold text-secondary-foreground",
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn("size-4 shrink-0", active && "text-primary")}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function AppNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const current = items.find((item) => isActive(item, pathname));
  // Admin tools never hide behind the phone menu.
  const pinned = items.filter((item) => item.group === "Admin");
  return (
    <>
      {pinned.length > 0 ? (
        <nav aria-label="Admin" className="md:hidden">
          <ul className="flex flex-wrap gap-2">
            {pinned.map((item) => {
              const active = isActive(item, pathname);
              const Icon = icons[item.icon];
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active && "border-primary bg-secondary text-secondary-foreground",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4 text-primary" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
      {/* Small screens: one tidy button that opens the whole menu. */}
      <details ref={menu} className="group rounded-2xl border border-border bg-card md:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
          <span>
            <span className="text-muted-foreground">Menu: </span>
            {current?.label ?? "Your account"}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-5 text-muted-foreground transition-transform group-open:rotate-180"
          />
        </summary>
        <nav aria-label="Account" className="border-t border-border p-2 pb-3">
          <NavList
            items={items.filter((item) => item.group !== "Admin")}
            pathname={pathname}
            onNavigate={() => {
              if (menu.current) menu.current.open = false;
            }}
          />
        </nav>
      </details>
      <nav aria-label="Account" className="hidden md:block">
        <NavList items={items} pathname={pathname} />
      </nav>
    </>
  );
}
````

## `src/components/app/page-header.tsx`

````tsx
import type { ReactNode } from "react";

export function PageHeader({ title, description }: { title: string; description?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-col gap-2">
      <h1 className="text-3xl font-bold text-balance sm:text-4xl">{title}</h1>
      {description ? <p className="max-w-2xl text-muted-foreground">{description}</p> : null}
    </header>
  );
}
````

## `src/components/app/privacy-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { updatePrivacyAction } from "@/server/actions/account";

export function PrivacyForm({ leaderboardVisible }: { leaderboardVisible: boolean }) {
  const [state, action] = useActionState(updatePrivacyAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
        <input
          type="checkbox"
          name="leaderboardVisible"
          defaultChecked={leaderboardVisible}
          className="mt-1 size-4 accent-[var(--primary)]"
        />
        <span>
          <span className="block font-medium">Show me on the leaderboard</span>
          <span className="block text-sm text-muted-foreground">
            Your username and points become visible to other users. Off by default.
          </span>
        </span>
      </label>
      <div>
        <SubmitButton>Save privacy settings</SubmitButton>
      </div>
    </form>
  );
}
````

## `src/components/app/profile-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Textarea } from "@/components/ui/input";
import { updateProfileAction } from "@/server/actions/account";

export function ProfileForm({ displayName, bio }: { displayName: string; bio: string }) {
  const [state, action] = useActionState(updateProfileAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <FormMessage state={state} />
      <Field id="displayName" label="Display name" error={state.fields?.displayName}>
        {(p) => (
          <Input
            {...p}
            name="displayName"
            autoComplete="name"
            defaultValue={state.values?.displayName ?? displayName}
          />
        )}
      </Field>
      <Field id="bio" label="About you" hint="Up to 500 characters." error={state.fields?.bio}>
        {(p) => (
          <Textarea {...p} name="bio" maxLength={500} defaultValue={state.values?.bio ?? bio} />
        )}
      </Field>
      <div>
        <SubmitButton>Save profile</SubmitButton>
      </div>
    </form>
  );
}
````

## `src/components/app/role-toggle.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { setRoleAction } from "@/server/actions/admin";
import { cn } from "@/lib/utils";

export function RoleToggle({
  userId,
  username,
  role,
  hasRole,
}: {
  userId: string;
  username: string;
  role: "mentor" | "judge" | "admin";
  hasRole: boolean;
}) {
  const [state, action] = useActionState(setRoleAction, initialFormState);
  return (
    <form action={action} className="flex flex-col items-start gap-1">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="role" value={role} />
      <input type="hidden" name="grant" value={hasRole ? "false" : "true"} />
      <SubmitButton
        size="sm"
        variant={hasRole ? "secondary" : "outline"}
        aria-label={`${hasRole ? "Remove" : "Grant"} ${role} role ${hasRole ? "from" : "to"} @${username}`}
        pendingLabel="…"
      >
        {hasRole ? `✓ ${role}` : `+ ${role}`}
      </SubmitButton>
      {state.status === "error" ? (
        <p role="alert" className={cn("text-xs text-destructive")}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
````

## `src/components/app/settings-nav.tsx`

````tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function SettingsNav({ tabs }: { tabs: { href: string; label: string }[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Settings" className="-mx-1 overflow-x-auto">
      <ul className="flex gap-1 border-b border-border px-1">
        {tabs.map((t) => {
          const active = pathname === t.href;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px flex min-h-11 items-center border-b-2 border-transparent px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  active && "border-primary font-medium text-foreground",
                )}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
````

## `src/components/app/timezone-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Select } from "@/components/ui/input";
import { changeTimezoneAction } from "@/server/actions/account";

export function TimezoneForm({
  current,
  timeZones,
  nextChange,
  cooldownDays = 30,
}: {
  current: string;
  timeZones: string[];
  nextChange: string | null;
  cooldownDays?: number;
}) {
  const [state, action] = useActionState(changeTimezoneAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-5">
      <FormMessage state={state} />
      <Field
        id="timezone"
        label="Time zone"
        hint={
          nextChange
            ? `You changed it recently. The next change is possible on ${nextChange}.`
            : `Your streak day starts at midnight here. You can change it once every ${cooldownDays} days.`
        }
        error={state.fields?.timezone}
      >
        {(p) => (
          <Select {...p} name="timezone" defaultValue={state.values?.timezone ?? current}>
            {timeZones.map((zone) => (
              <option key={zone} value={zone}>
                {zone.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <div>
        <SubmitButton>Save time zone</SubmitButton>
      </div>
    </form>
  );
}
````

## `src/components/auth/audience-switch.tsx`

````tsx
import Link from "next/link";
import { Briefcase, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export type Audience = "learn" | "hire";

export const audienceOf = (value: unknown): Audience => (value === "hire" ? "hire" : "learn");

/**
 * "I want to learn / I want to hire" at the top of sign-in and sign-up.
 * Hiring switches the window to the Hire portal look and sends people to /hire.
 */
export function AudienceSwitch({
  active,
  path,
}: {
  active: Audience;
  path: "/sign-in" | "/sign-up";
}) {
  const options = [
    { value: "learn" as const, label: "I want to learn", href: path, Icon: GraduationCap },
    { value: "hire" as const, label: "I want to hire", href: `${path}?as=hire`, Icon: Briefcase },
  ];
  return (
    <nav
      aria-label="Choose how you will use the site"
      className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted p-1"
    >
      {options.map(({ value, label, href, Icon }) => {
        const on = value === active;
        return (
          <Link
            key={value}
            href={href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              on
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-card hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
````

## `src/components/auth/auth-card.tsx`

````tsx
import type { ReactNode } from "react";

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">{title}</h1>
        {description ? <p className="text-muted-foreground">{description}</p> : null}
      </div>
      <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
        {children}
      </div>
      {footer ? <div className="text-center text-sm text-muted-foreground">{footer}</div> : null}
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden="true">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
````

## `src/components/auth/forgot-password-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { forgotPasswordAction } from "@/server/actions/auth";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <Field id="email" label="Email" error={state.fields?.email}>
        {(p) => (
          <Input
            {...p}
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.values?.email}
          />
        )}
      </Field>
      <SubmitButton size="lg" pendingLabel="Sending…">
        Send reset link
      </SubmitButton>
    </form>
  );
}
````

## `src/components/auth/google-button.tsx`

````tsx
import { signInWithGoogleAction } from "@/server/actions/auth";
import { SubmitButton } from "@/components/forms/submit-button";

/** Google's own multi-colour "G" mark, as Google's sign-in guidelines ask. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.82-.07-1.6-.2-2.36H12v4.47h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.73Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.59 1.8l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.28 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  );
}

export function GoogleButton({ next, label }: { next?: string; label: string }) {
  return (
    <form action={signInWithGoogleAction}>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <SubmitButton variant="outline" className="w-full" size="lg" pendingLabel="Opening Google…">
        <GoogleMark />
        {label}
      </SubmitButton>
    </form>
  );
}
````

## `src/components/auth/onboarding-form.tsx`

````tsx
"use client";

import { useActionState, useSyncExternalStore } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select } from "@/components/ui/input";
import { completeOnboardingAction } from "@/server/actions/account";

const noop = () => () => {};

export function OnboardingForm({
  timeZones,
  defaultAccountType = "learner",
}: {
  timeZones: string[];
  defaultAccountType?: "learner" | "client";
}) {
  const [state, action] = useActionState(completeOnboardingAction, initialFormState);
  // The browser's own time zone as the default (server renders UTC first).
  const browserZone = useSyncExternalStore(
    noop,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => "UTC",
  );
  const defaultZone =
    state.values?.timezone || (timeZones.includes(browserZone) ? browserZone : "UTC");
  const accountType = state.values?.accountType || defaultAccountType;

  return (
    <form action={action} className="group flex flex-col gap-6" noValidate>
      <FormMessage state={state} />
      <Field
        id="username"
        label="Username"
        hint="3–30 characters: lowercase letters, numbers and underscores. You cannot change it later."
        error={state.fields?.username}
      >
        {(p) => (
          <Input
            {...p}
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            defaultValue={state.values?.username}
          />
        )}
      </Field>
      <Field id="displayName" label="Display name (optional)" error={state.fields?.displayName}>
        {(p) => (
          <Input
            {...p}
            name="displayName"
            autoComplete="name"
            defaultValue={state.values?.displayName}
          />
        )}
      </Field>
      <Field
        id="dateOfBirth"
        label="Date of birth"
        hint="Kept private. You must be 13 or older. Hiring features are for adults only."
        error={state.fields?.dateOfBirth}
      >
        {(p) => (
          <Input
            {...p}
            name="dateOfBirth"
            type="date"
            autoComplete="bday"
            required
            defaultValue={state.values?.dateOfBirth}
          />
        )}
      </Field>
      <Field
        id="timezone"
        label="Time zone"
        hint="Used for your daily streak. You can change it once every 30 days."
        error={state.fields?.timezone}
      >
        {(p) => (
          <Select {...p} name="timezone" key={defaultZone} defaultValue={defaultZone} required>
            {timeZones.map((zone) => (
              <option key={zone} value={zone}>
                {zone.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <fieldset
        className="flex flex-col gap-3"
        aria-describedby={state.fields?.accountType ? "accountType-error" : undefined}
      >
        <legend className="mb-1 text-sm font-medium">How will you use the site?</legend>
        {[
          {
            value: "learner",
            title: "To learn and practise",
            text: "Lessons, problems, projects and teams.",
          },
          {
            value: "client",
            title: "To hire people",
            text: "Find and contact learners. Adults only.",
          },
        ].map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer gap-3 rounded-lg border border-border p-4 has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
          >
            <input
              type="radio"
              name="accountType"
              value={option.value}
              defaultChecked={accountType === option.value}
              className="mt-1 size-4 accent-[var(--primary)]"
            />
            <span>
              <span className="block font-medium">{option.title}</span>
              <span className="block text-sm text-muted-foreground">{option.text}</span>
            </span>
          </label>
        ))}
        {state.fields?.accountType ? (
          <p id="accountType-error" className="text-sm font-medium text-destructive">
            {state.fields.accountType}
          </p>
        ) : null}
      </fieldset>
      {/* Learners only (hidden while "To hire people" is chosen). Adults only: the server and database refuse it for under-18s. */}
      <label className="hidden cursor-pointer gap-3 rounded-lg border border-border p-4 group-has-[input[name=accountType][value=learner]:checked]:flex has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
        <input
          type="checkbox"
          name="findable"
          defaultChecked={state.values?.findable === "on"}
          className="mt-1 size-4 accent-[var(--primary)]"
        />
        <span>
          <span className="block font-medium">Let people who hire find me</span>
          <span className="block text-sm text-muted-foreground">
            Hirers can see your skills and send you a hire request. 18 or older only. You can switch
            it off any time on the Get hired page.
          </span>
        </span>
      </label>
      <SubmitButton size="lg" pendingLabel="Saving…">
        Finish setting up
      </SubmitButton>
    </form>
  );
}
````

## `src/components/auth/reset-password-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { resetPasswordAction } from "@/server/actions/auth";

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPasswordAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <Field
        id="password"
        label="New password"
        hint="At least 8 characters, with a letter and a number."
        error={state.fields?.password}
      >
        {(p) => (
          <Input {...p} name="password" type="password" autoComplete="new-password" required />
        )}
      </Field>
      <Field id="confirm" label="Repeat the new password" error={state.fields?.confirm}>
        {(p) => (
          <Input {...p} name="confirm" type="password" autoComplete="new-password" required />
        )}
      </Field>
      <SubmitButton size="lg" pendingLabel="Saving…">
        Save new password
      </SubmitButton>
    </form>
  );
}
````

## `src/components/auth/sign-in-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { resendConfirmationAction, signInAction } from "@/server/actions/auth";

/** Shown after a sign-in with an unconfirmed email: sends the link again. */
function ResendConfirmation({ email }: { email: string }) {
  const [state, action] = useActionState(resendConfirmationAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3 rounded-md border p-4">
      <input type="hidden" name="email" value={email} />
      <FormMessage state={state} />
      <SubmitButton variant="outline" pendingLabel="Sending…">
        Send the confirmation link again
      </SubmitButton>
    </form>
  );
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signInAction, initialFormState);
  return (
    <>
      <form action={action} className="flex flex-col gap-5" noValidate>
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <FormMessage state={state} />
        <Field id="email" label="Email" error={state.fields?.email}>
          {(p) => (
            <Input
              {...p}
              name="email"
              type="email"
              autoComplete="email"
              required
              defaultValue={state.values?.email}
            />
          )}
        </Field>
        <Field id="password" label="Password" error={state.fields?.password}>
          {(p) => (
            <Input
              {...p}
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          )}
        </Field>
        <div className="-mt-2 text-sm">
          <Link href="/forgot-password" className="m-link text-primary">
            Forgot your password?
          </Link>
        </div>
        <SubmitButton size="lg" pendingLabel="Signing in…">
          Sign in
        </SubmitButton>
      </form>
      {state.values?.unconfirmed && state.values.email ? (
        <ResendConfirmation email={state.values.email} />
      ) : null}
    </>
  );
}
````

## `src/components/auth/sign-up-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { signUpAction } from "@/server/actions/auth";

export function SignUpForm({ audience = "learn" }: { audience?: "learn" | "hire" }) {
  const [state, action] = useActionState(signUpAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      {audience === "hire" ? <input type="hidden" name="as" value="hire" /> : null}
      <Field id="email" label="Email" error={state.fields?.email}>
        {(p) => (
          <Input
            {...p}
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={state.values?.email}
          />
        )}
      </Field>
      <Field
        id="password"
        label="Password"
        hint="At least 8 characters, with a letter and a number."
        error={state.fields?.password}
      >
        {(p) => (
          <Input {...p} name="password" type="password" autoComplete="new-password" required />
        )}
      </Field>
      <SubmitButton size="lg" pendingLabel="Creating account…">
        {audience === "hire" ? "Create hiring account" : "Create account"}
      </SubmitButton>
    </form>
  );
}
````

## `src/components/calls/call-button.tsx`

````tsx
"use client";

import { Video } from "lucide-react";
import { useCalls } from "@/components/calls/call-provider";
import { Button } from "@/components/ui/button";
import type { CallPeer } from "@/server/actions/hire-chat";

/** Starts a video call with the other side of an accepted hire request. */
export function CallButton({
  requestId,
  peer,
  variant = "default",
  size = "default",
}: {
  requestId: string;
  peer: CallPeer;
  variant?: "default" | "outline";
  size?: "default" | "sm";
}) {
  const { available, busy, startCall } = useCalls();
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={!available || busy}
      title={available ? undefined : "Video calls need a recent browser with a camera."}
      onClick={() => startCall(requestId, peer)}
    >
      <Video aria-hidden="true" /> Video call
    </Button>
  );
}
````

## `src/components/calls/call-provider.tsx`

````tsx
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  CallEndedToast,
  CallMini,
  CallScreen,
  IncomingCallCard,
} from "@/components/calls/call-screen";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { joinLiveKitCall, type LiveKitCall } from "@/lib/livekit-call";
import {
  LIVEKIT_SIGNAL,
  RING_SECONDS,
  type EndCallReason,
  type IceServer,
} from "@/lib/validation/hire-chat";
import {
  callEndMessage,
  getCallMedia,
  mediaErrorMessage,
  stopStream,
  waitForIceGathering,
  type CallEndStatus,
} from "@/lib/webrtc";
import {
  answerHireCallAction,
  callIceServersAction,
  endHireCallAction,
  incomingHireCallAction,
  liveKitJoinAction,
  startHireCallAction,
  type CallPeer,
} from "@/server/actions/hire-chat";

export type CallPhase = "starting" | "ringing" | "connecting" | "live" | "reconnecting";

export type CallView =
  | { kind: "idle" }
  | { kind: "incoming"; callId: string; requestId: string; title: string; peer: CallPeer }
  | {
      kind: "call";
      callId: string | null;
      requestId: string;
      peer: CallPeer;
      iCalled: boolean;
      phase: CallPhase;
      startedAt: number | null;
    }
  | { kind: "ended"; message: string };

type CallRow = { id: string; status: string; answer?: string | null };

interface CallContextValue {
  /** False when Supabase is not configured or the browser cannot call. */
  available: boolean;
  busy: boolean;
  startCall: (requestId: string, peer: CallPeer) => void;
}

const idle: CallContextValue = { available: false, busy: false, startCall: () => {} };

/**
 * What call buttons read, kept in a small store rather than as the context
 * value. The context value then never changes, so the call system starting
 * up (or a call starting) never makes React redraw parts of a page that are
 * still streaming in; only the buttons that read it update.
 */
type CallStore = {
  get: () => CallContextValue;
  set: (value: CallContextValue) => void;
  subscribe: (listener: () => void) => () => void;
};

function createCallStore(): CallStore {
  let value = idle;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next) => {
      value = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

const CallContext = createContext<CallStore>(createCallStore());

export function useCalls(): CallContextValue {
  const store = useContext(CallContext);
  return useSyncExternalStore(store.subscribe, store.get, () => idle);
}

/** Whether this browser can make calls (checked on the client only). */
const canCall = () =>
  readPublicEnv().ok &&
  "RTCPeerConnection" in window &&
  Boolean(navigator.mediaDevices?.getUserMedia);
const noopSubscribe = () => () => {};

const DISCONNECT_GRACE_MS = 12000;
/** After the answer, how long the video may take to connect before we give up. */
export const CONNECT_TIMEOUT_MS = 25000;
export const CONNECT_FAILED_MESSAGE =
  "The video could not connect. One of you may be on a network that blocks direct calls (often mobile data or office Wi-Fi). Try another network, or try again later.";
export const LIVEKIT_FAILED_MESSAGE =
  "The video could not connect. Check your internet connection and try again.";
const POLL_MS = 3000;

/** How a call's audio and video travel: through LiveKit, or straight between the browsers. */
export type CallTransport = "livekit" | "p2p";

/** Soft two-tone ring through Web Audio while a call is incoming. */
function useRingtone(active: boolean) {
  useEffect(() => {
    if (!active || typeof window === "undefined" || !("AudioContext" in window)) return;
    let ctx: AudioContext | null = null;
    try {
      ctx = new AudioContext();
    } catch {
      return;
    }
    const beep = () => {
      if (!ctx || ctx.state === "closed") return;
      const now = ctx.currentTime;
      for (const [offset, freq] of [
        [0, 523.25],
        [0.25, 659.25],
      ] as const) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.08, now + offset + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.25);
      }
    };
    beep();
    const timer = window.setInterval(beep, 2200);
    return () => {
      window.clearInterval(timer);
      void ctx?.close();
    };
  }, [active]);
}

/**
 * One-to-one video calls between a client and a learner on an accepted hire
 * request. Mounted once for the whole site (see CallRoot), so a call rings on
 * any page and survives moving between pages. `meId` is null while nobody
 * (or someone not onboarded yet) is signed in: then calls are off.
 */
export function CallProvider({
  meId,
  iceServers,
  transport = "p2p",
  children,
}: {
  meId: string | null;
  iceServers: IceServer[];
  /** For calls this person starts; an incoming call follows the caller's choice. */
  transport?: CallTransport;
  children: React.ReactNode;
}) {
  const [view, setView] = useState<CallView>({ kind: "idle" });
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  /** Shrunk to a corner so the person can use the site during the call. */
  const [minimised, setMinimised] = useState(false);
  /** The video of this call goes through LiveKit. */
  const [relayed, setRelayed] = useState(false);
  const available = useSyncExternalStore(noopSubscribe, canCall, () => false);

  const viewRef = useRef<CallView>(view);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const roomRef = useRef<LiveKitCall | null>(null);
  const localRef = useRef<MediaStream | null>(null);
  const callIdRef = useRef<string | null>(null);
  const attemptRef = useRef(0);
  const unwatchRef = useRef<(() => void) | null>(null);
  const unwatchIncomingRef = useRef<(() => void) | null>(null);
  const ringTimerRef = useRef<number | null>(null);
  const disconnectTimerRef = useRef<number | null>(null);
  const endedTimerRef = useRef<number | null>(null);

  const show = useCallback((next: CallView) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const clearTimer = (ref: React.RefObject<number | null>) => {
    if (ref.current !== null) window.clearTimeout(ref.current);
    ref.current = null;
  };

  /** Closes everything on this side and shows `message` (or nothing). */
  const teardown = useCallback(
    (message?: string) => {
      attemptRef.current += 1;
      unwatchRef.current?.();
      unwatchRef.current = null;
      clearTimer(ringTimerRef);
      clearTimer(disconnectTimerRef);
      pcRef.current?.close();
      pcRef.current = null;
      roomRef.current?.leave();
      roomRef.current = null;
      stopStream(localRef.current);
      localRef.current = null;
      callIdRef.current = null;
      setLocalStream(null);
      setRemoteStream(null);
      setMicOn(true);
      setCamOn(true);
      setMinimised(false);
      setRelayed(false);
      clearTimer(endedTimerRef);
      if (message) {
        show({ kind: "ended", message });
        endedTimerRef.current = window.setTimeout(() => {
          if (viewRef.current.kind === "ended") show({ kind: "idle" });
        }, 3500);
      } else {
        show({ kind: "idle" });
      }
    },
    [show],
  );

  /**
   * Ends the call on both sides with a message for this side. `reason` tells
   * the other side why a ringing call stopped when it was not a refusal.
   */
  const fail = useCallback(
    (message: string, reason?: EndCallReason) => {
      const id = callIdRef.current;
      teardown(message);
      if (id) void endHireCallAction(id, reason);
    },
    [teardown],
  );

  /** The servers for this call (adds a TURN relay when one is set up). */
  const callServers = useCallback(
    () => callIceServersAction().catch(() => iceServers),
    [iceServers],
  );

  const setPhase = useCallback(
    (phase: CallPhase) => {
      const v = viewRef.current;
      if (v.kind !== "call") return;
      show({
        ...v,
        phase,
        startedAt: phase === "live" ? (v.startedAt ?? Date.now()) : v.startedAt,
      });
    },
    [show],
  );

  const createPeer = useCallback(
    (servers: IceServer[]) => {
      const pc = new RTCPeerConnection({ iceServers: servers });
      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (stream) setRemoteStream(stream);
      };
      pc.onconnectionstatechange = () => {
        if (pcRef.current !== pc) return;
        if (pc.connectionState === "connected") {
          clearTimer(disconnectTimerRef);
          clearTimer(ringTimerRef);
          setPhase("live");
        } else if (pc.connectionState === "disconnected") {
          setPhase("reconnecting");
          clearTimer(disconnectTimerRef);
          disconnectTimerRef.current = window.setTimeout(
            () => fail("The connection was lost."),
            DISCONNECT_GRACE_MS,
          );
        } else if (pc.connectionState === "failed") {
          fail(CONNECT_FAILED_MESSAGE);
        }
      };
      pcRef.current = pc;
      return pc;
    },
    [fail, setPhase],
  );

  /** Starts the "Connecting" deadline (cleared once the other person's media arrives). */
  const startConnectTimer = useCallback(
    (message: string) => {
      clearTimer(ringTimerRef);
      ringTimerRef.current = window.setTimeout(() => fail(message), CONNECT_TIMEOUT_MS);
    },
    [fail],
  );

  /** Joins the LiveKit room of a live call with this side's camera and microphone. */
  const joinRoom = useCallback(
    async (callId: string) => {
      const attempt = attemptRef.current;
      const stale = () => attempt !== attemptRef.current || callIdRef.current !== callId;
      const media = localRef.current;
      if (!media) return;
      const pass = await liveKitJoinAction(callId).catch(() => null);
      if (stale()) return;
      if (!pass?.ok) return fail(pass?.error ?? LIVEKIT_FAILED_MESSAGE);
      try {
        const call = await joinLiveKitCall({
          url: pass.url,
          token: pass.token,
          media,
          onRemoteStream: (stream) => {
            if (!stale()) setRemoteStream(stream);
          },
          onState: (state) => {
            if (stale()) return;
            if (state === "live") {
              clearTimer(disconnectTimerRef);
              clearTimer(ringTimerRef);
              setPhase("live");
            } else if (state === "lost") {
              fail("The connection was lost.");
            } else {
              setPhase("reconnecting");
              clearTimer(disconnectTimerRef);
              disconnectTimerRef.current = window.setTimeout(
                () => fail("The connection was lost."),
                DISCONNECT_GRACE_MS,
              );
            }
          },
        });
        if (stale()) return call.leave();
        roomRef.current = call;
        setRelayed(true);
      } catch {
        if (!stale()) fail(LIVEKIT_FAILED_MESSAGE);
      }
    },
    [fail, setPhase],
  );

  /** Follows one call row: the answer arriving, or the other side hanging up. */
  const watchCall = useCallback(
    (callId: string, iCalled: boolean) => {
      const supabase = createSupabaseBrowserClient();
      let channel: ReturnType<typeof supabase.channel> | null = null;
      let stopped = false;
      let answered = false;

      const handle = async (row: CallRow) => {
        if (stopped || callIdRef.current !== callId) return;
        if (
          row.status === "ended" ||
          row.status === "declined" ||
          row.status === "missed" ||
          row.status === "failed"
        ) {
          teardown(callEndMessage(row.status as CallEndStatus, iCalled));
          return;
        }
        const pc = pcRef.current;
        if (iCalled && row.status === "active" && row.answer === LIVEKIT_SIGNAL && !answered) {
          answered = true;
          setPhase("connecting");
          startConnectTimer(LIVEKIT_FAILED_MESSAGE);
          await joinRoom(callId);
          return;
        }
        if (iCalled && row.status === "active" && row.answer && pc && !answered) {
          answered = true;
          setPhase("connecting");
          // Cleared when the connection comes up ("connected" clears this timer).
          startConnectTimer(CONNECT_FAILED_MESSAGE);
          try {
            await pc.setRemoteDescription({ type: "answer", sdp: row.answer });
          } catch {
            fail("The call could not connect.");
          }
        }
      };

      const poll = async () => {
        if (stopped || document.visibilityState === "hidden") return;
        const { data } = await supabase
          .from("hire_calls")
          .select("id, status, answer")
          .eq("id", callId)
          .maybeSingle();
        if (data) await handle(data as CallRow);
      };
      const timer = window.setInterval(() => void poll(), POLL_MS);

      void (async () => {
        const { data } = await supabase.auth.getSession();
        if (stopped) return;
        if (data.session) await supabase.realtime.setAuth(data.session.access_token);
        if (stopped) return;
        channel = supabase
          .channel(`hire_call:${callId}`)
          .on(
            "postgres_changes",
            { event: "UPDATE", schema: "public", table: "hire_calls", filter: `id=eq.${callId}` },
            (payload) => void handle(payload.new as CallRow),
          )
          .subscribe((status) => {
            if (status === "SUBSCRIBED") void poll();
          });
      })();

      return () => {
        stopped = true;
        window.clearInterval(timer);
        if (channel) void supabase.removeChannel(channel);
      };
    },
    [teardown, fail, setPhase, joinRoom, startConnectTimer],
  );

  const attachMedia = (pc: RTCPeerConnection, media: MediaStream) => {
    media.getTracks().forEach((track) => pc.addTrack(track, media));
  };

  const startCall = useCallback(
    (requestId: string, peer: CallPeer) => {
      const current = viewRef.current.kind;
      if (current === "call" || current === "incoming") return;
      clearTimer(endedTimerRef);
      const attempt = ++attemptRef.current;
      const stale = () => attempt !== attemptRef.current;
      show({
        kind: "call",
        callId: null,
        requestId,
        peer,
        iCalled: true,
        phase: "starting",
        startedAt: null,
      });
      void (async () => {
        const servers = transport === "p2p" ? callServers() : null;
        let media: MediaStream;
        try {
          media = await getCallMedia();
        } catch (error) {
          if (!stale()) teardown(mediaErrorMessage(error));
          return;
        }
        if (stale()) return stopStream(media);
        localRef.current = media;
        setLocalStream(media);
        setCamOn(media.getVideoTracks().length > 0);
        // LiveKit: no connection details to swap; the room is joined once answered.
        let offer = LIVEKIT_SIGNAL;
        if (servers) {
          const list = await servers;
          if (stale()) return;
          const pc = createPeer(list);
          attachMedia(pc, media);
          // Without a camera we still want to see theirs.
          if (!media.getVideoTracks().length) pc.addTransceiver("video", { direction: "recvonly" });
          try {
            await pc.setLocalDescription(await pc.createOffer());
            await waitForIceGathering(pc);
          } catch {
            if (!stale()) teardown("The call could not be set up.");
            return;
          }
          if (stale()) return;
          offer = pc.localDescription?.sdp ?? "";
        }
        const result = await startHireCallAction(requestId, offer);
        if (stale()) {
          if (result.ok) void endHireCallAction(result.callId);
          return;
        }
        if (!result.ok) return teardown(result.error);
        callIdRef.current = result.callId;
        const v = viewRef.current;
        if (v.kind === "call") show({ ...v, callId: result.callId, phase: "ringing" });
        unwatchRef.current = watchCall(result.callId, true);
        ringTimerRef.current = window.setTimeout(
          () => fail("No answer.", "timeout"),
          RING_SECONDS * 1000,
        );
      })();
    },
    [show, teardown, createPeer, watchCall, fail, callServers, transport],
  );

  const stopWatchingIncoming = () => {
    unwatchIncomingRef.current?.();
    unwatchIncomingRef.current = null;
  };

  const accept = useCallback(() => {
    const v = viewRef.current;
    if (v.kind !== "incoming") return;
    stopWatchingIncoming();
    const attempt = ++attemptRef.current;
    const stale = () => attempt !== attemptRef.current;
    callIdRef.current = v.callId;
    show({
      kind: "call",
      callId: v.callId,
      requestId: v.requestId,
      peer: v.peer,
      iCalled: false,
      phase: "connecting",
      startedAt: null,
    });
    void (async () => {
      const supabase = createSupabaseBrowserClient();
      const { data: row } = await supabase
        .from("hire_calls")
        .select("status, offer")
        .eq("id", v.callId)
        .maybeSingle();
      if (stale()) return;
      if (!row || row.status !== "ringing" || !row.offer)
        return teardown("This call has already ended.");
      const viaLiveKit = row.offer === LIVEKIT_SIGNAL;
      const servers = viaLiveKit ? null : callServers();
      let media: MediaStream;
      try {
        media = await getCallMedia();
      } catch (error) {
        // Tell the caller it failed on this side; it was not a refusal.
        if (!stale()) fail(mediaErrorMessage(error), "media");
        return;
      }
      if (stale()) return stopStream(media);
      localRef.current = media;
      setLocalStream(media);
      setCamOn(media.getVideoTracks().length > 0);
      if (!servers) {
        unwatchRef.current = watchCall(v.callId, false);
        const answered = await answerHireCallAction(v.callId, LIVEKIT_SIGNAL);
        if (stale()) return;
        if (!answered.ok) return teardown(answered.error);
        startConnectTimer(LIVEKIT_FAILED_MESSAGE);
        await joinRoom(v.callId);
        return;
      }
      const list = await servers;
      if (stale()) return;
      const pc = createPeer(list);
      try {
        await pc.setRemoteDescription({ type: "offer", sdp: row.offer as string });
        attachMedia(pc, media);
        await pc.setLocalDescription(await pc.createAnswer());
        await waitForIceGathering(pc);
      } catch {
        if (!stale()) fail("The call could not be set up.");
        return;
      }
      if (stale()) return;
      unwatchRef.current = watchCall(v.callId, false);
      const result = await answerHireCallAction(v.callId, pc.localDescription?.sdp ?? "");
      if (stale()) return;
      if (!result.ok) return teardown(result.error);
      if (pc.connectionState !== "connected") startConnectTimer(CONNECT_FAILED_MESSAGE);
    })();
  }, [show, teardown, fail, createPeer, watchCall, callServers, joinRoom, startConnectTimer]);

  const decline = useCallback(() => {
    const v = viewRef.current;
    if (v.kind !== "incoming") return;
    stopWatchingIncoming();
    show({ kind: "idle" });
    void endHireCallAction(v.callId);
  }, [show]);

  const hangUp = useCallback(() => {
    const v = viewRef.current;
    if (v.kind !== "call") return;
    fail(v.phase === "live" || v.phase === "reconnecting" ? "Call ended." : "Call cancelled.");
  }, [fail]);

  /** Shows an incoming call, unless this person is already busy. */
  const onIncoming = useCallback(
    async (row: { id: string; status: string; created_at: string }) => {
      if (row.status !== "ringing") return;
      // Generous: tolerates clock differences; the server refuses late answers anyway.
      if (Date.now() - Date.parse(row.created_at) > 5 * 60 * 1000) return;
      const v = viewRef.current;
      // Already showing this call, or already accepting it (a catch-up can
      // still see it ringing for a moment after Accept): never decline it.
      if ((v.kind === "incoming" || v.kind === "call") && v.callId === row.id) return;
      if (v.kind === "call" || v.kind === "incoming") {
        void endHireCallAction(row.id);
        return;
      }
      const info = await incomingHireCallAction(row.id);
      if (!info.ok) return;
      const now = viewRef.current.kind;
      if (now === "call" || now === "incoming") return;
      clearTimer(endedTimerRef);
      show({
        kind: "incoming",
        callId: row.id,
        requestId: info.requestId,
        title: info.title,
        peer: info.caller,
      });
      // Hide the card when the caller gives up, or after the ring time.
      const supabase = createSupabaseBrowserClient();
      const stillRinging = async () => {
        const { data } = await supabase
          .from("hire_calls")
          .select("status")
          .eq("id", row.id)
          .maybeSingle();
        const cur = viewRef.current;
        if (cur.kind === "incoming" && cur.callId === row.id && data?.status !== "ringing") {
          stopWatchingIncoming();
          show({ kind: "ended", message: "Missed call." });
          endedTimerRef.current = window.setTimeout(() => {
            if (viewRef.current.kind === "ended") show({ kind: "idle" });
          }, 3500);
        }
      };
      stopWatchingIncoming();
      const poll = window.setInterval(() => void stillRinging(), POLL_MS);
      const expire = window.setTimeout(
        () => {
          const cur = viewRef.current;
          if (cur.kind === "incoming" && cur.callId === row.id) {
            stopWatchingIncoming();
            // Close it in the database too, in case the caller's tab is gone.
            void endHireCallAction(row.id, "timeout");
            show({ kind: "ended", message: "Missed call." });
            endedTimerRef.current = window.setTimeout(() => {
              if (viewRef.current.kind === "ended") show({ kind: "idle" });
            }, 3500);
          }
        },
        (RING_SECONDS + 5) * 1000,
      );
      unwatchIncomingRef.current = () => {
        window.clearInterval(poll);
        window.clearTimeout(expire);
      };
    },
    [show],
  );

  // Listen for calls to me on every signed-in page.
  useEffect(() => {
    if (!available || !meId) return;
    const supabase = createSupabaseBrowserClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;
    const catchUp = async () => {
      if (cancelled || document.visibilityState === "hidden") return;
      const { data } = await supabase
        .from("hire_calls")
        .select("id, status, created_at")
        .eq("callee_id", meId)
        .eq("status", "ringing")
        .order("created_at", { ascending: false })
        .limit(1);
      const row = data?.[0];
      if (!cancelled && row) await onIncoming(row);
    };
    const onVisible = () => void catchUp();
    document.addEventListener("visibilitychange", onVisible);
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      if (cancelled) return;
      channel = supabase
        .channel(`hire_calls_in:${meId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "hire_calls",
            filter: `callee_id=eq.${meId}`,
          },
          (payload) =>
            void onIncoming(payload.new as { id: string; status: string; created_at: string }),
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") void catchUp();
        });
    })();
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [available, meId, onIncoming]);

  // Closing or leaving the tab ends a call in progress. A server action would
  // be cancelled as the page goes away; a beacon is delivered anyway.
  useEffect(() => {
    const onPageHide = () => {
      const id = callIdRef.current;
      if (!id) return;
      const body = new Blob([JSON.stringify({ callId: id })], { type: "application/json" });
      if (!navigator.sendBeacon?.("/api/hire-calls/end", body)) void endHireCallAction(id);
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, []);

  // Signing out, or another person signing in on this browser, ends any call
  // and closes an incoming call card.
  const meRef = useRef(meId);
  useEffect(() => {
    const before = meRef.current;
    meRef.current = meId;
    // Nobody was signed in before, so there is no call to end (and no state to
    // reset, which would redraw parts of the page still streaming in).
    if (before === meId || before === null) return;
    const id = callIdRef.current;
    unwatchIncomingRef.current?.();
    unwatchIncomingRef.current = null;
    teardown();
    if (id) void endHireCallAction(id);
  }, [meId, teardown]);

  // The page itself going away (the provider unmounting) ends any call too.
  useEffect(
    () => () => {
      unwatchIncomingRef.current?.();
      const id = callIdRef.current;
      unwatchRef.current?.();
      pcRef.current?.close();
      roomRef.current?.leave();
      stopStream(localRef.current);
      if (id) void endHireCallAction(id);
    },
    [],
  );

  useRingtone(view.kind === "incoming");

  const toggleMic = () => {
    const next = !micOn;
    localRef.current?.getAudioTracks().forEach((t) => (t.enabled = next));
    setMicOn(next);
  };
  const toggleCam = () => {
    const next = !camOn;
    localRef.current?.getVideoTracks().forEach((t) => (t.enabled = next));
    setCamOn(next);
  };

  // Call buttons read this through the store (see createCallStore).
  const canStart = available && meId !== null;
  const busy = view.kind === "call" || view.kind === "incoming";
  const [store] = useState(createCallStore);
  useEffect(() => {
    store.set({ available: canStart, busy, startCall });
  }, [store, canStart, busy, startCall]);

  return (
    <CallContext.Provider value={store}>
      {children}
      {view.kind === "incoming" ? (
        <IncomingCallCard
          peer={view.peer}
          title={view.title}
          onAccept={accept}
          onDecline={decline}
        />
      ) : null}
      {view.kind === "call" && minimised ? (
        <CallMini
          view={view}
          localStream={localStream}
          remoteStream={remoteStream}
          micOn={micOn}
          onToggleMic={toggleMic}
          onHangUp={hangUp}
          onExpand={() => setMinimised(false)}
        />
      ) : null}
      {view.kind === "call" && !minimised ? (
        <CallScreen
          view={view}
          localStream={localStream}
          remoteStream={remoteStream}
          micOn={micOn}
          camOn={camOn}
          hasCamera={Boolean(localStream?.getVideoTracks().length)}
          relayed={relayed}
          onToggleMic={toggleMic}
          onToggleCam={toggleCam}
          onHangUp={hangUp}
          onMinimise={() => setMinimised(true)}
        />
      ) : null}
      {view.kind === "ended" ? <CallEndedToast message={view.message} /> : null}
    </CallContext.Provider>
  );
}
````

## `src/components/calls/call-root.tsx`

````tsx
"use client";

import {
  Suspense,
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { CallProvider } from "@/components/calls/call-provider";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { type CallSession, type IceServer } from "@/lib/validation/hire-chat";
import { callSessionAction } from "@/server/actions/hire-chat";

/** One shared empty list, so signed-out renders pass the same value each time. */
const noServers: IceServer[] = [];

/** Lets a signed-in layout hand over what it already knows, with no request. */
const SeedContext = createContext<(session: NonNullable<CallSession>) => void>(() => {});

/**
 * Put in a layout that has already checked who is signed in (the signed-in
 * area and the Hire portal), so calls are ready straight away there.
 */
export function CallSessionSeed({ session }: { session: NonNullable<CallSession> }) {
  const seed = useContext(SeedContext);
  useEffect(() => {
    seed(session);
  }, [seed, session]);
  return null;
}

const same = (a: CallSession, b: CallSession) =>
  a === b ||
  (a !== null &&
    b !== null &&
    a.meId === b.meId &&
    a.transport === b.transport &&
    JSON.stringify(a.iceServers) === JSON.stringify(b.iceServers));

/**
 * The one call system for the whole site, mounted in the root layout. The
 * root layout stays in place on every page change, so a call keeps going when
 * someone moves between the Hire portal, the signed-in area and public pages
 * (each of those used to mount its own call system, and leaving one ended the
 * call). Incoming calls also ring on every page.
 *
 * The server says who may call (callSessionAction); this asks again only when
 * the person signed in this browser changes, which is read from the local
 * session cookie without a network request.
 */
export function CallRoot({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<CallSession>(null);
  const sessionRef = useRef<CallSession>(null);
  const checkingRef = useRef(false);
  const againRef = useRef(false);
  const retryRef = useRef<number | null>(null);
  const failuresRef = useRef(0);

  const apply = useCallback((next: CallSession) => {
    if (same(sessionRef.current, next)) return;
    sessionRef.current = next;
    // A transition, so parts of the page still streaming in finish
    // hydrating first. An urgent update here makes React throw away the
    // streamed HTML of those parts and draw them again in the browser.
    startTransition(() => setSession(next));
  }, []);

  const check = useCallback(async (): Promise<void> => {
    if (!readPublicEnv().ok) return;
    // A page change during a check: check once more when this one is done.
    if (checkingRef.current) {
      againRef.current = true;
      return;
    }
    checkingRef.current = true;
    try {
      do {
        againRef.current = false;
        const { data } = await createSupabaseBrowserClient().auth.getSession();
        const userId = data.session?.user.id ?? null;
        const current = sessionRef.current;
        // Same person (or still nobody): nothing to ask.
        if ((current?.meId ?? null) === userId) continue;
        let next: CallSession = null;
        if (userId) {
          try {
            next = await callSessionAction();
            failuresRef.current = 0;
          } catch {
            // A busy server or a dropped connection: try again a few times.
            failuresRef.current += 1;
            if (failuresRef.current <= 4 && retryRef.current === null) {
              retryRef.current = window.setTimeout(() => {
                retryRef.current = null;
                void checkRef.current();
              }, 2000 * failuresRef.current);
            }
            continue;
          }
        }
        // A layout may have handed over the same person meanwhile.
        if (next === null && sessionRef.current?.meId === userId) continue;
        // Signed in but not onboarded yet stays null, so the next page asks again.
        apply(next);
      } while (againRef.current);
    } finally {
      checkingRef.current = false;
    }
  }, [apply]);
  const checkRef = useRef(check);
  useEffect(() => {
    checkRef.current = check;
  }, [check]);

  useEffect(() => {
    void check();
    return () => {
      if (retryRef.current !== null) window.clearTimeout(retryRef.current);
    };
  }, [check]);

  return (
    <>
      {/* Reading the path needs its own Suspense boundary under Cache Components. */}
      <Suspense fallback={null}>
        <RouteChange onChange={check} />
      </Suspense>
      <SeedContext value={apply}>
        <CallProvider
          meId={session?.meId ?? null}
          iceServers={session?.iceServers ?? noServers}
          transport={session?.transport ?? "p2p"}
        >
          {children}
        </CallProvider>
      </SeedContext>
    </>
  );
}

/** Calls `onChange` after each page change (sign-in and sign-out end on a new page). */
function RouteChange({ onChange }: { onChange: () => Promise<void> }) {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    void onChange();
  }, [pathname, onChange]);
  return null;
}
````

## `src/components/calls/call-screen.tsx`

````tsx
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  PhoneOff,
  ShieldCheck,
  Video,
  VideoOff,
} from "lucide-react";
import { Avatar } from "@/components/community/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatCallDuration } from "@/lib/webrtc";
import type { CallView } from "@/components/calls/call-provider";
import type { CallPeer } from "@/server/actions/hire-chat";

function StreamVideo({
  stream,
  muted,
  mirrored,
  className,
  label,
}: {
  stream: MediaStream | null;
  muted?: boolean;
  mirrored?: boolean;
  className?: string;
  label: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.srcObject !== stream) el.srcObject = stream;
    if (stream) void el.play().catch(() => {});
  }, [stream]);
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted={muted}
      aria-label={label}
      className={cn("size-full object-cover", mirrored && "-scale-x-100", className)}
    />
  );
}

function CallTimer({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return <span className="font-mono tabular-nums">{formatCallDuration((now - since) / 1000)}</span>;
}

const phaseText = {
  starting: "Starting your camera…",
  ringing: "Ringing…",
  connecting: "Connecting…",
  live: "",
  reconnecting: "Reconnecting…",
} as const;

function RoundControl({
  label,
  pressed,
  onClick,
  children,
  danger,
  disabled,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex size-12 cursor-pointer items-center justify-center rounded-full transition-[background-color,transform] duration-150 outline-none hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 focus-visible:ring-offset-stage active:scale-95 disabled:pointer-events-none disabled:opacity-40 motion-reduce:transform-none sm:size-14 [&_svg]:size-5",
        danger
          ? "w-16 bg-destructive text-destructive-foreground hover:bg-destructive/90 sm:w-20"
          : pressed
            ? "bg-stage-foreground text-stage hover:bg-stage-foreground/90"
            : "bg-stage-foreground/12 text-stage-foreground hover:bg-stage-foreground/20",
      )}
    >
      {children}
    </button>
  );
}

type CallScreenProps = {
  view: Extract<CallView, { kind: "call" }>;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  micOn: boolean;
  camOn: boolean;
  hasCamera: boolean;
  /** True when the video travels through LiveKit rather than straight between the devices. */
  relayed: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onHangUp: () => void;
};

/** What the call says about where the video goes. */
export function privacyNote(relayed: boolean) {
  return relayed
    ? "Video goes through an encrypted connection and is never recorded."
    : "Video goes straight between your two devices and is never recorded.";
}

/** Full-screen call: their video large, yours small, controls at the bottom. */
export function CallScreen({
  view,
  localStream,
  remoteStream,
  micOn,
  camOn,
  hasCamera,
  relayed,
  onToggleMic,
  onToggleCam,
  onHangUp,
  onMinimise,
}: CallScreenProps & { onMinimise: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const live = view.phase === "live" || view.phase === "reconnecting";
  const showRemote = live && remoteStream;

  useEffect(() => {
    dialogRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const status = phaseText[view.phase];

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="call-title"
      aria-describedby="call-status"
      tabIndex={-1}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-stage text-stage-foreground outline-none"
    >
      {/* Their video, or their picture while the call connects. */}
      <div className="absolute inset-0">
        {showRemote ? (
          <StreamVideo stream={remoteStream} label={`Video from ${view.peer.name}`} />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-6 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklch,var(--leaf)_14%,transparent),transparent_60%)] px-6 text-center">
            <div
              className={cn(
                "m-enter rounded-full",
                (view.phase === "ringing" || view.phase === "connecting") && "m-ring",
              )}
            >
              <Avatar
                username={view.peer.username}
                name={view.peer.name}
                hasAvatar={view.peer.hasAvatar}
                size="xl"
                className="border-stage-foreground/20"
              />
            </div>
          </div>
        )}
        {view.phase === "reconnecting" ? (
          <div className="absolute inset-0 bg-stage/60" aria-hidden="true" />
        ) : null}
      </div>

      {/* Shrink the call to a corner, to use the site while talking. */}
      <button
        type="button"
        onClick={onMinimise}
        aria-label="Minimise call"
        title="Minimise call"
        className="absolute top-4 left-4 z-20 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-stage-foreground/12 text-stage-foreground transition-colors outline-none hover:bg-stage-foreground/20 focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 focus-visible:ring-offset-stage [&_svg]:size-5"
      >
        <Minimize2 aria-hidden="true" />
      </button>

      {/* Name and state */}
      <header className="relative z-10 flex flex-col items-center gap-1 bg-gradient-to-b from-stage/80 to-transparent px-4 pt-8 pb-12 text-center">
        <h2 id="call-title" className="m-enter text-2xl font-semibold sm:text-3xl">
          {view.peer.name}
        </h2>
        <p
          id="call-status"
          aria-live="polite"
          className="m-enter text-sm text-stage-foreground/80"
          style={{ "--d": 1 } as React.CSSProperties}
        >
          {view.phase === "live" && view.startedAt ? <CallTimer since={view.startedAt} /> : status}
        </p>
      </header>

      <div className="flex-1" />

      {/* Your own video */}
      <div className="absolute right-4 bottom-28 z-10 aspect-[3/4] w-28 overflow-hidden rounded-2xl border border-stage-foreground/20 bg-stage shadow-2xl sm:right-6 sm:bottom-32 sm:aspect-video sm:w-56">
        {localStream && hasCamera && camOn ? (
          <StreamVideo stream={localStream} muted mirrored label="Your video" />
        ) : (
          <div className="flex size-full items-center justify-center text-stage-foreground/70">
            <VideoOff className="size-6" aria-hidden="true" />
            <span className="sr-only">Your camera is off</span>
          </div>
        )}
        {!micOn ? (
          <span className="absolute top-2 left-2 rounded-full bg-stage/80 p-1">
            <MicOff className="size-3.5" aria-hidden="true" />
            <span className="sr-only">Your microphone is muted</span>
          </span>
        ) : null}
      </div>

      {/* Controls */}
      <footer className="relative z-10 flex flex-col items-center gap-3 bg-gradient-to-t from-stage/90 to-transparent px-4 pt-10 pb-6">
        <div
          className="m-enter flex items-center gap-3 rounded-full border border-stage-foreground/10 bg-stage/70 p-2 backdrop-blur-md sm:gap-4"
          style={{ "--d": 2 } as React.CSSProperties}
        >
          <RoundControl
            label={micOn ? "Mute microphone" : "Unmute microphone"}
            pressed={!micOn}
            onClick={onToggleMic}
            disabled={!localStream}
          >
            {micOn ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
          </RoundControl>
          <RoundControl
            label={camOn ? "Turn camera off" : "Turn camera on"}
            pressed={!camOn}
            onClick={onToggleCam}
            disabled={!localStream || !hasCamera}
          >
            {camOn && hasCamera ? <Video aria-hidden="true" /> : <VideoOff aria-hidden="true" />}
          </RoundControl>
          <RoundControl label="Hang up" onClick={onHangUp} danger>
            <PhoneOff aria-hidden="true" />
          </RoundControl>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-stage-foreground/70">
          <ShieldCheck className="size-3.5" aria-hidden="true" />
          {privacyNote(relayed)}
        </p>
      </footer>
    </div>
  );
}

/**
 * The call shrunk to a corner: their video small, with mute, hang up and a
 * button back to full screen. Not modal, so the rest of the site stays usable
 * and the call keeps going on every page.
 */
export function CallMini({
  view,
  localStream,
  remoteStream,
  micOn,
  onToggleMic,
  onHangUp,
  onExpand,
}: Pick<
  CallScreenProps,
  "view" | "localStream" | "remoteStream" | "micOn" | "onToggleMic" | "onHangUp"
> & { onExpand: () => void }) {
  const expandRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    expandRef.current?.focus();
  }, []);
  const live = view.phase === "live" || view.phase === "reconnecting";
  const showRemote = live && remoteStream;
  return (
    <section
      aria-label={`Video call with ${view.peer.name}`}
      className="m-enter fixed right-4 bottom-4 z-50 w-64 overflow-hidden rounded-2xl border border-stage-foreground/15 bg-stage text-stage-foreground shadow-2xl sm:right-6 sm:bottom-6 sm:w-72"
    >
      <div className="relative aspect-video bg-stage">
        {showRemote ? (
          <StreamVideo stream={remoteStream} label={`Video from ${view.peer.name}`} />
        ) : (
          <div className="flex size-full items-center justify-center">
            <Avatar
              username={view.peer.username}
              name={view.peer.name}
              hasAvatar={view.peer.hasAvatar}
              size="md"
              className="border-stage-foreground/20"
            />
          </div>
        )}
        {view.phase === "reconnecting" ? (
          <div className="absolute inset-0 bg-stage/60" aria-hidden="true" />
        ) : null}
      </div>
      <div className="flex items-center gap-2 p-2.5">
        <div className="min-w-0 flex-1 px-1">
          <p className="truncate text-sm font-semibold">{view.peer.name}</p>
          <p aria-live="polite" className="truncate text-xs text-stage-foreground/80">
            {view.phase === "live" && view.startedAt ? (
              <CallTimer since={view.startedAt} />
            ) : (
              phaseText[view.phase]
            )}
          </p>
        </div>
        <MiniControl
          label={micOn ? "Mute microphone" : "Unmute microphone"}
          pressed={!micOn}
          onClick={onToggleMic}
          disabled={!localStream}
        >
          {micOn ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
        </MiniControl>
        <MiniControl ref={expandRef} label="Back to full screen" onClick={onExpand}>
          <Maximize2 aria-hidden="true" />
        </MiniControl>
        <MiniControl label="Hang up" onClick={onHangUp} danger>
          <PhoneOff aria-hidden="true" />
        </MiniControl>
      </div>
    </section>
  );
}

function MiniControl({
  label,
  pressed,
  onClick,
  children,
  danger,
  disabled,
  ref,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-leaf focus-visible:ring-offset-2 focus-visible:ring-offset-stage disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4",
        danger
          ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
          : pressed
            ? "bg-stage-foreground text-stage hover:bg-stage-foreground/90"
            : "bg-stage-foreground/12 text-stage-foreground hover:bg-stage-foreground/20",
      )}
    >
      {children}
    </button>
  );
}

/** The card that rings when someone calls you. */
export function IncomingCallCard({
  peer,
  title,
  onAccept,
  onDecline,
}: {
  peer: CallPeer;
  title: string;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const acceptRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    acceptRef.current?.focus();
  }, []);
  return (
    <div
      role="alertdialog"
      aria-labelledby="incoming-call-title"
      aria-describedby="incoming-call-desc"
      className="m-enter fixed inset-x-4 bottom-4 z-50 rounded-2xl border border-border bg-card p-4 shadow-[0_24px_48px_-16px_color-mix(in_oklch,var(--foreground)_35%,transparent)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-96"
    >
      <div className="flex items-center gap-4">
        <div className="m-ring rounded-full">
          <Avatar username={peer.username} name={peer.name} hasAvatar={peer.hasAvatar} size="md" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-primary">Incoming video call</p>
          <p id="incoming-call-title" className="truncate font-display text-lg font-semibold">
            {peer.name}
          </p>
          <p id="incoming-call-desc" className="truncate text-sm text-muted-foreground">
            About: {title}
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={onDecline} className="text-destructive">
          <PhoneOff aria-hidden="true" /> Decline
        </Button>
        <Button ref={acceptRef} onClick={onAccept}>
          <Video aria-hidden="true" /> Accept
        </Button>
      </div>
    </div>
  );
}

export function CallEndedToast({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="m-enter fixed inset-x-4 bottom-4 z-50 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm shadow-lg sm:bottom-6"
    >
      <PhoneOff className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      {message}
    </div>
  );
}
````

## `src/components/calls/hire-chat.tsx`

````tsx
"use client";

import { ChatThread, type Message } from "@/components/chat/chat-thread";
import { sendHireMessageAction } from "@/server/actions/hire-chat";

/** The conversation between a client and a learner on one hire request. */
export function HireChat({
  requestId,
  meId,
  otherName,
  initial,
  disabled,
}: {
  requestId: string;
  meId: string;
  otherName: string;
  initial: Message[];
  disabled?: string;
}) {
  return (
    <ChatThread
      table="hire_messages"
      scopeColumn="request_id"
      scopeId={requestId}
      send={(body) => sendHireMessageAction(requestId, body)}
      meId={meId}
      otherName={otherName}
      initial={initial}
      disabled={disabled}
    />
  );
}
````

## `src/components/calls/hire-conversation.tsx`

````tsx
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { CallButton } from "@/components/calls/call-button";
import { HireChat } from "@/components/calls/hire-chat";
import { Avatar } from "@/components/community/avatar";
import { Badge } from "@/components/ui/badge";
import type { HireConversation } from "@/server/hire-chat";

/**
 * One client-learner conversation: who, the request, a Video call button and
 * live messages. Used on the main site and in the Hire portal.
 */
export function HireConversationView({
  convo,
  backHref,
  backLabel,
  portfolioHref,
}: {
  convo: HireConversation;
  backHref: string;
  backLabel: string;
  portfolioHref?: string;
}) {
  const { request, other } = convo;
  const open = request.status === "accepted" && !convo.blocked;
  const peer = { name: other.name, username: other.username ?? "", hasAvatar: other.hasAvatar };

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href={backHref} className="m-link hover:text-foreground">
          {backLabel}
        </Link>
      </nav>

      <header className="m-enter flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-5">
        <Avatar username={peer.username} name={other.name} hasAvatar={other.hasAvatar} size="md" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight break-words">{other.name}</h1>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="break-words">{request.title}</span>
            <Badge variant={request.status === "accepted" ? "success" : "secondary"}>
              {request.status === "accepted" ? "Accepted" : "Finished"}
            </Badge>
          </p>
          {request.role === "client" && other.username ? (
            <Link
              href={portfolioHref ?? `/u/${other.username}`}
              className="m-link text-sm text-primary"
            >
              View portfolio
            </Link>
          ) : null}
        </div>
        {open ? <CallButton requestId={request.id} peer={peer} /> : null}
      </header>

      <HireChat
        requestId={request.id}
        meId={convo.meId}
        otherName={other.name}
        initial={convo.messages}
        disabled={
          convo.blocked
            ? "One of you has blocked the other, so messages and calls are off."
            : request.status !== "accepted"
              ? "This job is finished. The conversation stays here to read, but new messages and calls are off."
              : undefined
        }
      />

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Only you and {other.name} can read this conversation. Video calls connect your two devices
          directly and are never recorded, so each device learns the other&apos;s network address.
          Never share passwords or payment details here.
        </span>
      </p>
    </div>
  );
}
````

## `src/components/chat/chat-thread.tsx`

````tsx
"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export interface Message {
  id: number;
  sender_id: string | null;
  body: string;
  created_at: string;
}

const time = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export type SendResult =
  | { ok: true; message: { id: number; sender_id: string; body: string; created_at: string } }
  | { ok: false; error: string };

/**
 * A one-to-one conversation. Live through Supabase Realtime (RLS: the two
 * people only), plus a catch-up every few seconds in case Realtime drops one.
 * Used by community connections and by client-learner hire requests.
 */
export function ChatThread({
  table,
  scopeColumn,
  scopeId,
  send: sendMessage,
  meId,
  otherName,
  initial,
  disabled,
}: {
  /** The messages table (read through RLS). */
  table: "direct_messages" | "hire_messages";
  /** Column that ties a message to this conversation. */
  scopeColumn: "connection_id" | "request_id";
  scopeId: string;
  send: (body: string) => Promise<SendResult>;
  meId: string;
  otherName: string;
  initial: Message[];
  disabled?: string;
}) {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLOListElement>(null);
  const lastId = useRef(initial.reduce((m, x) => Math.max(m, x.id), 0));

  const add = (...incoming: Message[]) =>
    setMessages((prev) => {
      const fresh = incoming.filter((m) => !prev.some((x) => x.id === m.id));
      if (!fresh.length) return prev;
      return [...prev, ...fresh].sort((a, b) => a.id - b.id).slice(-300);
    });

  useEffect(() => {
    lastId.current = messages.reduce((m, x) => Math.max(m, x.id), lastId.current);
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!readPublicEnv().ok) return;
    const supabase = createSupabaseBrowserClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;
    const catchUp = async () => {
      if (cancelled || document.visibilityState === "hidden") return;
      const { data } = await supabase
        .from(table)
        .select("id, sender_id, body, created_at")
        .eq(scopeColumn, scopeId)
        .gt("id", lastId.current)
        .order("id")
        .limit(50);
      if (!cancelled && data?.length) add(...(data as Message[]));
    };
    const timer = window.setInterval(() => void catchUp(), 5000);
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      if (cancelled) return;
      channel = supabase
        .channel(`${table}:${scopeId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table,
            filter: `${scopeColumn}=eq.${scopeId}`,
          },
          (payload) => add(payload.new as Message),
        )
        .subscribe((status) => {
          if (status === "SUBSCRIBED") void catchUp();
        });
    })();
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [table, scopeColumn, scopeId]);

  const send = () => {
    const body = draft.trim();
    if (!body || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await sendMessage(body);
      if (result.ok) {
        add(result.message);
        setDraft("");
      } else {
        setError(result.error);
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <ol
        ref={listRef}
        aria-label={`Messages with ${otherName}`}
        tabIndex={0}
        className="flex max-h-[32rem] min-h-64 flex-col gap-3 overflow-y-auto rounded-xl border border-border bg-background p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {messages.length === 0 ? (
          <li className="m-auto text-sm text-muted-foreground">No messages yet. Say hello.</li>
        ) : (
          messages.map((m, i) => {
            const mine = m.sender_id === meId;
            const d = new Date(m.created_at);
            const newDay =
              i === 0 || new Date(messages[i - 1]!.created_at).toDateString() !== d.toDateString();
            return (
              <li key={m.id} className="flex flex-col gap-1">
                {newDay ? (
                  <span className="mx-auto text-xs text-muted-foreground">{day.format(d)}</span>
                ) : null}
                <div
                  className={
                    mine
                      ? "ml-auto max-w-[85%] rounded-lg bg-accent px-3 py-2 text-accent-foreground"
                      : "mr-auto max-w-[85%] rounded-lg bg-muted px-3 py-2"
                  }
                >
                  <p className="text-xs font-medium">
                    {mine ? "You" : otherName}{" "}
                    <time dateTime={m.created_at} className="font-normal">
                      {time.format(d)}
                    </time>
                  </p>
                  <p className="text-sm break-words whitespace-pre-wrap">{m.body}</p>
                </div>
              </li>
            );
          })
        )}
      </ol>
      {disabled ? (
        <p className="text-sm text-muted-foreground">{disabled}</p>
      ) : (
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <Textarea
            aria-label="Message"
            value={draft}
            maxLength={2000}
            rows={2}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            className="min-w-0 flex-1 resize-none"
          />
          <Button type="submit" disabled={pending || !draft.trim()}>
            <Send className="size-4" aria-hidden="true" /> Send
          </Button>
        </form>
      )}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
````

## `src/components/community/avatar.tsx`

````tsx
import Image from "next/image";
import { initials } from "@/lib/validation/community";
import { cn } from "@/lib/utils";

const sizes = { sm: 32, md: 48, lg: 96, xl: 128 } as const;

/**
 * A profile picture, or initials when there is none. The picture comes from
 * /api/avatars/<username>, which checks that the viewer may see it.
 */
export function Avatar({
  username,
  name,
  hasAvatar,
  size = "md",
  version,
  className,
}: {
  username: string;
  name: string;
  hasAvatar: boolean;
  size?: keyof typeof sizes;
  /** Changes when the picture changes, so browsers fetch the new one. */
  version?: string;
  className?: string;
}) {
  const px = sizes[size];
  const box = cn(
    "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-accent text-accent-foreground",
    className,
  );
  if (!hasAvatar) {
    return (
      <span className={box} style={{ width: px, height: px }} aria-hidden="true">
        <span className="font-semibold" style={{ fontSize: Math.round(px * 0.36) }}>
          {initials(name)}
        </span>
      </span>
    );
  }
  return (
    <span className={box} style={{ width: px, height: px }}>
      <Image
        src={`/api/avatars/${username}${version ? `?v=${encodeURIComponent(version)}` : ""}`}
        alt=""
        width={px}
        height={px}
        unoptimized
        className="size-full object-cover"
      />
    </span>
  );
}
````

## `src/components/community/community-forms.tsx`

````tsx
"use client";

import { useActionState, useState, useTransition } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { ChatThread, type Message } from "@/components/chat/chat-thread";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  connectAction,
  removeAvatarAction,
  saveCommunityAction,
  sendDirectMessageAction,
  uploadAvatarAction,
} from "@/server/actions/community";

export function CommunitySettingsForm({
  initial,
  canList,
}: {
  initial: {
    isListed: boolean;
    headline: string;
    openToCollaborate: boolean;
    collaborateNote: string;
  };
  canList: boolean;
}) {
  const [state, action] = useActionState(saveCommunityAction, initialFormState);
  const v = state.values;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <label
        className={cn(
          "flex items-start gap-3 rounded-xl border p-4",
          canList ? "border-border" : "border-dashed border-border opacity-70",
        )}
      >
        <input
          type="checkbox"
          name="isListed"
          defaultChecked={v ? v.isListed === "on" : initial.isListed}
          disabled={!canList}
          className="mt-1 size-4 accent-primary"
        />
        <span className="flex flex-col gap-1">
          <span className="font-medium">Show me in Community</span>
          <span className="text-sm text-muted-foreground">
            {canList
              ? "Signed-in adult members can find you, see your stats and skills, and send you a connection request. Your email is never shown."
              : "Community is for adult learner accounts."}
          </span>
        </span>
      </label>
      <Field
        id="cm-headline"
        label="Headline"
        hint="For example: Python learner, into data visualisation"
        error={state.fields?.headline}
      >
        {(p) => (
          <Input
            {...p}
            name="headline"
            maxLength={120}
            defaultValue={v?.headline ?? initial.headline}
          />
        )}
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="openToCollaborate"
          defaultChecked={v ? v.openToCollaborate === "on" : initial.openToCollaborate}
          className="size-4 accent-primary"
        />
        I am open to collaborate on projects
      </label>
      <Field
        id="cm-note"
        label="What would you like to work on? (optional)"
        error={state.fields?.collaborateNote}
      >
        {(p) => (
          <Textarea
            {...p}
            name="collaborateNote"
            rows={2}
            maxLength={300}
            defaultValue={v?.collaborateNote ?? initial.collaborateNote}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save community settings
      </SubmitButton>
    </form>
  );
}

export function AvatarForm({ hasAvatar }: { hasAvatar: boolean }) {
  const [state, action] = useActionState(uploadAvatarAction, initialFormState);
  const [removing, startRemove] = useTransition();
  const [removed, setRemoved] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <FormMessage state={removed ? { status: "success", message: removed } : state} />
      <form action={action} className="flex flex-wrap items-end gap-3" noValidate>
        <div className="min-w-0 flex-1">
          <Field
            id="avatar"
            label="Profile picture"
            hint="PNG, JPG or WebP, up to 2 MB."
            error={state.fields?.avatar}
          >
            {(p) => (
              <Input
                {...p}
                name="avatar"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="h-auto py-2 file:mr-3 file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1 file:text-sm"
              />
            )}
          </Field>
        </div>
        <SubmitButton pendingLabel="Uploading…">Upload picture</SubmitButton>
      </form>
      {hasAvatar ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="w-fit"
          disabled={removing}
          onClick={() =>
            startRemove(async () => {
              const r = await removeAvatarAction();
              setRemoved(r.message ?? null);
            })
          }
        >
          <Trash2 className="size-4" aria-hidden="true" /> Remove picture
        </Button>
      ) : null}
    </div>
  );
}

export function ConnectForm({ username, name }: { username: string; name: string }) {
  const [state, action] = useActionState(connectAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="username" value={username} />
      <FormMessage state={state} />
      <Field id="connect-note" label={`Note to ${name} (optional)`} error={state.fields?.note}>
        {(p) => (
          <Textarea
            {...p}
            name="note"
            rows={2}
            maxLength={300}
            placeholder="Say why you would like to connect"
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Sending…">
        <UserPlus className="size-4" aria-hidden="true" /> Send connection request
      </SubmitButton>
    </form>
  );
}

/** A conversation with an accepted connection. */
export function DirectChat({
  connectionId,
  meId,
  otherName,
  initial,
  disabled,
}: {
  connectionId: string;
  meId: string;
  otherName: string;
  initial: Message[];
  disabled?: string;
}) {
  return (
    <ChatThread
      table="direct_messages"
      scopeColumn="connection_id"
      scopeId={connectionId}
      send={(body) => sendDirectMessageAction(connectionId, body)}
      meId={meId}
      otherName={otherName}
      initial={initial}
      disabled={disabled}
    />
  );
}
````

## `src/components/community/team-invite-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Select } from "@/components/ui/input";
import { inviteByUsernameAction } from "@/server/actions/teams";

/** Invite someone from their profile to a team you own or maintain. */
export function TeamInviteForm({
  username,
  teams,
}: {
  username: string;
  teams: { id: string; name: string }[];
}) {
  const [state, action] = useActionState(inviteByUsernameAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="username" value={username} />
      <FormMessage state={{ ...state, message: state.message ?? state.fields?.username }} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field id="invite-team" label="Team">
            {(p) => (
              <Select {...p} name="teamId" defaultValue={teams[0]?.id}>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <SubmitButton variant="outline" pendingLabel="Inviting…">
          Invite to team
        </SubmitButton>
      </div>
    </form>
  );
}
````

## `src/components/content/code-block.tsx`

````tsx
"use client";

import { useRef, useState, type ReactNode } from "react";
import { Check, Copy, Play } from "lucide-react";
import { TryIt } from "@/components/content/try-it";

const LABELS: Record<string, string> = {
  python: "Python",
  "python-error": "Python",
  cpp: "C++",
  "cpp-error": "C++",
  bash: "Terminal",
  cmake: "CMake",
  csv: "CSV",
  text: "Output",
};

/** Blocks that show what a program printed rather than code to copy. */
const OUTPUT_LABELS: Record<string, string> = {
  text: "Output",
  console: "Example run (you type the input)",
};

/** A labelled code box with a Copy button. */
export function CodeBlock({
  language,
  children,
  tryIt = false,
}: {
  language: string | null;
  children: ReactNode;
  tryIt?: boolean;
}) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const [tryCode, setTryCode] = useState<string | null>(null);
  const canTry = tryIt && (language === "python" || language === "python-error");
  const label = (language && LABELS[language]) ?? (language ? language : "Code");
  const outputLabel = language ? OUTPUT_LABELS[language] : undefined;
  const isOutput = outputLabel !== undefined;

  async function copy() {
    const text = ref.current?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; selecting the text is the fallback.
      const range = document.createRange();
      if (ref.current) {
        range.selectNodeContents(ref.current);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
    }
  }

  return (
    <div className="code-box">
      <div className="code-box-head">
        <span className="font-medium">{outputLabel ?? `${label} example`}</span>
        {isOutput ? null : (
          <span className="flex items-center gap-1">
          {canTry ? (
            <button
              type="button"
              onClick={() =>
                setTryCode((open) => (open === null ? (ref.current?.innerText ?? "").trimEnd() : null))
              }
              aria-expanded={tryCode !== null}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-primary hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Play className="size-3.5" aria-hidden="true" />
              Try it yourself
            </button>
          ) : null}
          <button
            type="button"
            onClick={copy}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            aria-label={copied ? "Copied" : `Copy ${label} example`}
          >
            {copied ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
          </span>
        )}
      </div>
      {/* While trying, the editor takes the example's place. */}
      {/* Focusable so keyboard users can scroll long lines sideways. */}
      <pre
        ref={ref}
        hidden={tryCode !== null}
        tabIndex={0}
        aria-label={outputLabel ?? `${label} example code`}
        className="focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
      >
        {children}
      </pre>
      {tryCode !== null ? <TryIt initialCode={tryCode} /> : null}
    </div>
  );
}
````

## `src/components/content/inline-code.tsx`

````tsx
/** Renders `backtick` spans as <code>, everything else as plain text. */
export function InlineCode({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}
````

## `src/components/content/markdown.tsx`

````tsx
import { isValidElement } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/content/code-block";
import { cn } from "@/lib/utils";

/**
 * Renders lesson Markdown safely: raw HTML in the source is NOT rendered
 * (react-markdown escapes it), and unsafe link schemes such as javascript:
 * are removed by react-markdown's default URL transform.
 */
export function Markdown({
  source,
  className,
  tryIt = false,
}: {
  source: string;
  className?: string;
  /** Show "Try it yourself" on Python examples (lessons only). */
  tryIt?: boolean;
}) {
  return (
    <div className={cn("md", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} rel="noopener noreferrer nofollow" target="_blank">
              {children}
            </a>
          ),
          pre: ({ children }) => {
            const className = isValidElement<{ className?: string }>(children)
              ? (children.props.className ?? "")
              : "";
            const language = /language-([\w+-]+)/.exec(className)?.[1] ?? null;
            return (
              <CodeBlock language={language} tryIt={tryIt}>
                {children}
              </CodeBlock>
            );
          },
          table: ({ children }) => (
            <div className="md-table">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
````

## `src/components/content/try-it.tsx`

````tsx
"use client";

import { useId, useState } from "react";
import { LoaderCircle, Play, RotateCcw, Square } from "lucide-react";
import { usePythonRunner, type RunOutcome } from "@/components/problems/use-python-runner";
import { Button } from "@/components/ui/button";

/** Runs the example as a script: the code executes, then an empty helper is called. */
export const TRY_IT_FUNCTION = "__try_it__";
export function asScript(code: string) {
  return `${code}\n\ndef ${TRY_IT_FUNCTION}():\n    return None\n`;
}

type Output =
  | { kind: "none" }
  | { kind: "ok"; text: string }
  | { kind: "error"; text: string; stdout: string };

export function describeOutcome(outcome: RunOutcome): Output {
  if (outcome.kind === "stopped") return { kind: "error", text: "Stopped.", stdout: "" };
  if (outcome.kind === "timeout")
    return {
      kind: "error",
      text: `Your code ran for more than ${outcome.seconds} seconds, so it was stopped.`,
      stdout: "",
    };
  if (outcome.kind === "error") return { kind: "error", text: outcome.message, stdout: "" };
  const r = outcome.results[0];
  if (!r) return { kind: "error", text: "Nothing ran.", stdout: "" };
  if (!r.ok)
    return {
      kind: "error",
      text: `${r.error ?? "Error"}: ${r.message ?? "Something went wrong."}`,
      stdout: r.stdout,
    };
  return { kind: "ok", text: r.stdout };
}

/**
 * "Try it yourself": edit a Python example and run it in the browser.
 * Practice only: it runs locally in Pyodide and awards nothing.
 */
export function TryIt({ initialCode }: { initialCode: string }) {
  const id = useId();
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<Output>({ kind: "none" });
  const runner = usePythonRunner();
  const busy = runner.phase !== "idle";

  const run = async () => {
    setOutput({ kind: "none" });
    const outcome = await runner.run(asScript(code), TRY_IT_FUNCTION, [{ args: [] }]);
    setOutput(describeOutcome(outcome));
  };

  return (
    <div className="border-t border-border bg-card">
      <label htmlFor={`${id}-code`} className="sr-only">
        Your code
      </label>
      <textarea
        id={`${id}-code`}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            if (!busy) void run();
          }
        }}
        spellCheck={false}
        rows={Math.min(18, Math.max(4, code.split("\n").length + 1))}
        className="block w-full resize-y bg-card px-4 py-3 font-mono text-sm leading-relaxed text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
      />
      <div className="flex flex-wrap items-center gap-2 border-t border-border px-3 py-2">
        {busy ? (
          <Button type="button" size="sm" variant="secondary" onClick={runner.stop}>
            <Square aria-hidden="true" /> Stop
          </Button>
        ) : (
          <Button type="button" size="sm" onClick={run}>
            <Play aria-hidden="true" /> Run code
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => {
            setCode(initialCode);
            setOutput({ kind: "none" });
          }}
          disabled={busy || code === initialCode}
        >
          <RotateCcw aria-hidden="true" /> Reset
        </Button>
        <p aria-live="polite" className="ml-auto text-xs text-muted-foreground">
          {runner.phase === "loading" ? (
            <span className="inline-flex items-center gap-1.5">
              <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> Loading Python…
            </span>
          ) : runner.phase === "running" ? (
            "Running…"
          ) : (
            "Runs in your browser. Practice only, no XP."
          )}
        </p>
      </div>
      {output.kind !== "none" ? (
        <div className="border-t border-border bg-muted px-4 py-3" aria-live="polite">
          <p className="pb-1 text-xs font-semibold text-muted-foreground">Result</p>
          {output.kind === "error" && output.stdout ? (
            <div className="font-mono text-sm whitespace-pre-wrap">{output.stdout}</div>
          ) : null}
          {output.kind === "ok" ? (
            <div className="font-mono text-sm whitespace-pre-wrap">
              {output.text || "(no output: add print() to see values)"}
            </div>
          ) : (
            <p role="alert" className="font-mono text-sm whitespace-pre-wrap text-destructive">
              {output.text}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
````

## `src/components/courses/course-sidebar.tsx`

````tsx
import Link from "next/link";
import { Check } from "lucide-react";
import type { Tutorial } from "@/server/tutorials";
import { cn } from "@/lib/utils";

/** Left-hand table of contents. On phones it collapses into a "Course menu". */
export function CourseSidebar({
  tutorial,
  activeSlug,
  completed,
}: {
  tutorial: Tutorial;
  activeSlug: string;
  completed: Set<string>;
}) {
  const list = (
    <div className="flex flex-col gap-5">
      {tutorial.chapters.map((chapter) => (
        <div key={chapter.id} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-sm font-bold text-foreground">{chapter.title}</p>
          <ul className="flex flex-col">
            {chapter.pages.map((page) => {
              const active = page.slug === activeSlug;
              const done = completed.has(page.id);
              return (
                <li key={page.id}>
                  <Link
                    href={`/courses/${tutorial.slug}/${page.slug}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active &&
                        "bg-primary font-semibold text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                    )}
                  >
                    <span className="flex-1">{page.title}</span>
                    {done ? (
                      <Check
                        className={cn(
                          "size-3.5 shrink-0",
                          active ? "text-primary-foreground" : "text-primary",
                        )}
                        aria-label="completed"
                        role="img"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <details className="rounded-2xl border border-border bg-card lg:hidden">
        <summary className="flex min-h-12 cursor-pointer items-center px-4 font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          {tutorial.title}: course menu
        </summary>
        <div className="border-t border-border p-2 py-3">{list}</div>
      </details>
      <nav
        aria-label={`${tutorial.title} pages`}
        className="sticky top-20 hidden max-h-[calc(100svh-6rem)] overflow-y-auto pr-2 pb-8 lg:block"
      >
        {list}
      </nav>
    </>
  );
}
````

## `src/components/courses/course-tabs.tsx`

````tsx
import Link from "next/link";
import { tutorialCourses } from "@/config/courses";
import { cn } from "@/lib/utils";

/** The green course bar across the top of the Courses section. */
export function CourseTabs({ active }: { active?: string }) {
  const tab = (isActive: boolean) =>
    cn(
      "flex min-h-12 items-center px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground/90 transition-colors hover:bg-black/15 hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:outline-none focus-visible:ring-inset",
      isActive &&
        "bg-secondary text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground",
    );
  return (
    <nav aria-label="Courses" className="bg-primary">
      <ul className="mx-auto flex w-full max-w-7xl overflow-x-auto px-4 sm:px-6">
        <li>
          <Link
            href="/courses"
            aria-current={active === undefined ? "page" : undefined}
            className={tab(active === undefined)}
          >
            All courses
          </Link>
        </li>
        {tutorialCourses.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/courses/${c.slug}`}
              aria-current={active === c.slug ? "page" : undefined}
              className={tab(active === c.slug)}
            >
              {c.short}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
````

## `src/components/courses/prev-next.tsx`

````tsx
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Big Previous and Next buttons, at the top and bottom of every course page. */
export function PrevNext({
  courseSlug,
  prev,
  next,
}: {
  courseSlug: string;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      {prev ? (
        <Link
          href={`/courses/${courseSlug}/${prev.slug}`}
          className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full pr-5 pl-3")}
          aria-label={`Previous: ${prev.title}`}
        >
          <ChevronLeft aria-hidden="true" className="size-5" /> Previous
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={`/courses/${courseSlug}/${next.slug}`}
          className={cn(buttonVariants(), "h-11 rounded-full pr-3 pl-5")}
          aria-label={`Next: ${next.title}`}
        >
          Next <ChevronRight aria-hidden="true" className="size-5" />
        </Link>
      ) : null}
    </div>
  );
}
````

## `src/components/forms/field.tsx`

````tsx
import type { ReactNode } from "react";

/** Label + control + hint + error, wired with ids for screen readers. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  children: (props: {
    id: string;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children({
        id,
        ...(error ? { "aria-invalid": true as const } : {}),
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
      })}
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
````

## `src/components/forms/form-message.tsx`

````tsx
import { CircleCheck, TriangleAlert } from "lucide-react";
import type { FormState } from "@/components/forms/form-state";
import { cn } from "@/lib/utils";

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  const ok = state.status === "success";
  return (
    <div
      role={ok ? "status" : "alert"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm",
        ok
          ? "border-primary/30 bg-accent text-accent-foreground"
          : "border-destructive/30 bg-destructive/5 text-foreground",
      )}
    >
      {ok ? (
        <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      ) : (
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
      )}
      <p>{state.message}</p>
    </div>
  );
}
````

## `src/components/forms/form-state.ts`

````ts
export interface FormState {
  status: "idle" | "error" | "success";
  message?: string;
  fields?: Record<string, string>;
  values?: Record<string, string>;
}

export const initialFormState: FormState = { status: "idle" };
````

## `src/components/forms/submit-button.tsx`

````tsx
"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SubmitButton({
  children,
  pendingLabel,
  ...props
}: ComponentProps<typeof Button> & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || props.disabled} aria-disabled={pending} {...props}>
      {pending ? (
        <>
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          {pendingLabel ?? "Saving…"}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
````

## `src/components/game/level-card.tsx`

````tsx
import { Sparkles } from "lucide-react";
import { Meter } from "@/components/game/meter";
import type { LevelProgress } from "@/lib/game";

const fmt = new Intl.NumberFormat("en");

export function LevelCard({ progress }: { progress: LevelProgress }) {
  const toGo = progress.nextLevelAt - progress.points;
  return (
    <section
      aria-labelledby="level-title"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="level-title" className="text-sm font-medium text-muted-foreground">
            Level
          </h2>
          <p className="font-display text-5xl font-bold tabular-nums">{progress.level}</p>
        </div>
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          <Sparkles className="size-6" aria-hidden="true" />
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <Meter
          value={progress.points - progress.levelStart}
          max={progress.nextLevelAt - progress.levelStart}
          label={`Progress to level ${progress.level + 1}`}
          valueText={`${fmt.format(toGo)} points to level ${progress.level + 1}`}
        />
        <p className="text-sm text-muted-foreground">
          {fmt.format(toGo)} {toGo === 1 ? "point" : "points"} to level {progress.level + 1}
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
        <div>
          <dt className="text-muted-foreground">XP</dt>
          <dd className="font-display text-xl font-bold tabular-nums">{fmt.format(progress.xp)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Points</dt>
          <dd className="font-display text-xl font-bold tabular-nums">
            {fmt.format(progress.points)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
````

## `src/components/game/medals.tsx`

````tsx
import { Lock, Medal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MedalView {
  medal: "bronze" | "silver" | "gold";
  earned: boolean;
  requirement: string;
}

const tone: Record<MedalView["medal"], string> = {
  bronze: "bg-bronze/15 text-bronze",
  silver: "bg-silver/15 text-silver",
  gold: "bg-gold/15 text-gold",
};
const names = { bronze: "Bronze", silver: "Silver", gold: "Gold" } as const;

export function Medals({ medals }: { medals: MedalView[] }) {
  return (
    <section
      aria-labelledby="medals-title"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <h2 id="medals-title" className="text-sm font-medium text-muted-foreground">
        Medals
      </h2>
      <ul className="flex flex-col gap-3">
        {medals.map((m) => (
          <li key={m.medal} className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full",
                m.earned ? tone[m.medal] : "bg-muted text-muted-foreground",
              )}
            >
              {m.earned ? (
                <Medal className="size-5" aria-hidden="true" />
              ) : (
                <Lock className="size-4" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="font-medium">
                {names[m.medal]}
                <span className="sr-only">{m.earned ? ": earned" : ": not earned yet"}</span>
              </p>
              <p className="text-sm text-muted-foreground">{m.requirement}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
````

## `src/components/game/meter.tsx`

````tsx
import { cn } from "@/lib/utils";

/** A labelled bar for "how far to the next level". */
export function Meter({
  value,
  max,
  label,
  valueText,
  className,
}: {
  value: number;
  max: number;
  label: string;
  valueText: string;
  className?: string;
}) {
  const percent = max <= 0 ? 0 : Math.max(0, Math.min(100, Math.floor((100 * value) / max)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={valueText}
      className={cn("h-2 overflow-hidden rounded-full bg-border/70", className)}
    >
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
````

## `src/components/game/recent-xp.tsx`

````tsx
import { EmptyState } from "@/components/states/empty-state";
import type { LedgerEntry } from "@/server/game";

const labels: Record<LedgerEntry["source_type"], string> = {
  lesson: "Lesson completed",
  quiz: "Quiz passed",
  problem: "Problem solved",
  streak_bonus: "Streak bonus",
  guided_project: "Guided project",
  real_project: "Real-world project",
};
const when = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export function RecentXp({ entries }: { entries: LedgerEntry[] }) {
  return (
    <section
      aria-labelledby="recent-title"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <h2 id="recent-title" className="font-semibold">
        Recent XP
      </h2>
      {entries.length === 0 ? (
        <EmptyState
          title="No XP yet"
          description="Complete a lesson, pass a quiz or solve a problem to earn your first XP."
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-border">
          {entries.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span>{labels[e.source_type]}</span>
              <span className="flex items-center gap-3">
                <time dateTime={e.created_at} className="text-xs text-muted-foreground">
                  {when.format(new Date(e.created_at))}
                </time>
                <span className="font-semibold text-primary tabular-nums">+{e.amount}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
````

## `src/components/game/skill-levels.tsx`

````tsx
import { Meter } from "@/components/game/meter";
import { levelProgress, type LevelSettings } from "@/lib/game";
import type { SkillStat } from "@/server/game";

export function SkillLevels({
  skills,
  settings,
}: {
  skills: SkillStat[];
  settings: LevelSettings;
}) {
  return (
    <section
      aria-labelledby="skills-title"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-col gap-1">
        <h2 id="skills-title" className="font-semibold">
          Skill levels
        </h2>
        <p className="text-sm text-muted-foreground">
          Each lesson, quiz and problem adds its XP to one main skill.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {skills.map((s) => {
          const p = levelProgress(s.xp, settings);
          return (
            <li key={s.slug} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-medium">{s.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  Level {p.level} · {s.xp} XP
                </span>
              </div>
              <Meter
                value={p.points - p.levelStart}
                max={p.nextLevelAt - p.levelStart}
                label={`${s.name} progress to level ${p.level + 1}`}
                valueText={`${p.nextLevelAt - p.points} points to ${s.name} level ${p.level + 1}`}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
````

## `src/components/game/streak-card.tsx`

````tsx
import { Check, Flame, Snowflake } from "lucide-react";
import type { StreakDay, StreakState } from "@/lib/game";
import { cn } from "@/lib/utils";

function message(state: StreakState): string {
  switch (state.kind) {
    case "none":
      return "Pass a quiz or solve a new problem to start a streak.";
    case "done-today":
      return "Today counts. Come back tomorrow to keep it going.";
    case "keep-going":
      return "Pass a new quiz or solve a new problem today to keep it going.";
    case "frozen":
      return state.freezesNeeded === 1
        ? "You missed a day. A freeze will cover it when you next pass something."
        : `You missed ${state.freezesNeeded} days. Freezes will cover them when you next pass something.`;
    case "broken":
      return "Your streak ended. Pass a new quiz or problem to start again.";
  }
}

const dayFormat = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});
const longDate = (date: string) => dayFormat.format(new Date(`${date}T00:00:00Z`));

/** Four shades of green for the activity map: none, a little, more, a lot. */
function shade(xp: number, max: number) {
  if (xp <= 0) return "bg-muted border border-border";
  const k = xp / Math.max(1, max);
  if (k > 0.66) return "bg-primary";
  if (k > 0.33) return "bg-leaf";
  return "bg-lime/70";
}

export function StreakCard({
  state,
  freezes,
  maxFreezes,
  longest,
  week,
  activity,
}: {
  state: StreakState;
  freezes: number;
  maxFreezes: number;
  longest: number;
  /** The last seven days, oldest first. */
  week?: StreakDay[];
  /** XP per day, oldest first, ending today (a multiple of 7 reads best). */
  activity?: { date: string; xp: number }[];
}) {
  const days =
    state.kind === "done-today" || state.kind === "keep-going" || state.kind === "frozen"
      ? state.streak
      : 0;
  const alive = days > 0;
  const activeDays = activity?.filter((d) => d.xp > 0).length ?? 0;
  const max = Math.max(0, ...(activity ?? []).map((d) => d.xp));
  return (
    <section
      aria-labelledby="streak-title"
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="streak-title" className="text-sm font-medium text-muted-foreground">
            Streak
          </h2>
          <p className="font-display text-5xl font-bold tabular-nums">
            {days}{" "}
            <span className="font-sans text-base font-normal text-muted-foreground">
              {days === 1 ? "day" : "days"}
            </span>
          </p>
        </div>
        <span
          className={cn(
            "flex size-12 items-center justify-center rounded-full",
            alive ? "bg-secondary" : "bg-muted text-muted-foreground",
          )}
        >
          <Flame className={cn("size-6", alive && "fill-leaf/30 text-leaf")} aria-hidden="true" />
        </span>
      </div>

      {week ? (
        <ol aria-label="The last seven days" className="grid grid-cols-7 gap-1.5">
          {week.map((d) => (
            <li key={d.date} className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full",
                  d.done
                    ? "bg-primary text-primary-foreground"
                    : "border-2 border-dashed border-input",
                  d.isToday && !d.done && "border-primary",
                )}
              >
                {d.done ? <Check aria-hidden="true" className="size-4" /> : null}
                <span className="sr-only">
                  {longDate(d.date)}
                  {d.isToday ? " (today)" : ""}: {d.done ? "in your streak" : "not counted"}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "text-xs",
                  d.isToday ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {d.label}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      <p className="text-sm text-muted-foreground">{message(state)}</p>

      {activity && activity.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">
            Activity, last {activity.length} days:{" "}
            <span className="font-normal text-muted-foreground">
              {activeDays} active {activeDays === 1 ? "day" : "days"}
            </span>
          </p>
          <ol
            aria-label="XP earned each day"
            className="grid grid-flow-col grid-rows-7 justify-start gap-1"
          >
            {activity.map((d) => (
              <li
                key={d.date}
                title={`${longDate(d.date)}: ${d.xp} XP`}
                className={cn("size-3.5 rounded-[4px]", shade(d.xp, max))}
              >
                <span className="sr-only">
                  {longDate(d.date)}: {d.xp} XP
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Freezes</dt>
          <dd className="flex items-center gap-1 pt-1">
            <span className="sr-only">
              {freezes} of {maxFreezes}
            </span>
            {Array.from({ length: maxFreezes }, (_, i) => (
              <Snowflake
                key={i}
                aria-hidden="true"
                className={cn("size-4", i < freezes ? "text-primary" : "text-muted-foreground/40")}
              />
            ))}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Longest</dt>
          <dd className="font-display text-xl font-bold tabular-nums">{longest} days</dd>
        </div>
      </dl>
    </section>
  );
}
````

## `src/components/hackathons/hackathon-bits.tsx`

````tsx
import { CalendarClock, Medal, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { HackathonPhase } from "@/lib/validation/hackathons";

const phaseLabel: Record<HackathonPhase, string> = {
  upcoming: "Opens soon",
  registration: "Registration open",
  building: "Building",
  judging: "Judging",
  results: "Results out",
  cancelled: "Cancelled",
  unpublished: "Not public yet",
};

const phaseVariant: Record<
  HackathonPhase,
  "default" | "secondary" | "outline" | "success" | "danger" | "warning"
> = {
  upcoming: "outline",
  registration: "success",
  building: "default",
  judging: "warning",
  results: "secondary",
  cancelled: "danger",
  unpublished: "outline",
};

export function PhaseBadge({ phase }: { phase: HackathonPhase }) {
  return <Badge variant={phaseVariant[phase]}>{phaseLabel[phase]}</Badge>;
}

const statusLabel = {
  draft: "Draft",
  pending_review: "Waiting for admin approval",
  published: "Published",
  results_published: "Results published",
  cancelled: "Cancelled",
} as const;

export function StatusBadge({ status }: { status: keyof typeof statusLabel }) {
  const variant =
    status === "published" || status === "results_published"
      ? "success"
      : status === "pending_review"
        ? "warning"
        : status === "cancelled"
          ? "danger"
          : "outline";
  return <Badge variant={variant}>{statusLabel[status]}</Badge>;
}

export function formatWhen(at: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
    timeZoneName: "short",
  }).format(new Date(at));
}

/** The three dates that the database enforces, with the current step marked. */
export function Timeline({
  opens,
  closes,
  deadline,
  phase,
  timeZone,
}: {
  opens: string;
  closes: string;
  deadline: string;
  phase: HackathonPhase;
  timeZone: string;
}) {
  const steps = [
    { label: "Registration opens", at: opens, active: phase === "upcoming" },
    { label: "Registration closes", at: closes, active: phase === "registration" },
    { label: "Submission deadline", at: deadline, active: phase === "building" },
  ];
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {steps.map((s) => (
        <li
          key={s.label}
          className={cn(
            "flex flex-col gap-1 rounded-xl border bg-card p-4",
            s.active ? "border-primary/50 ring-1 ring-primary/30" : "border-border",
          )}
          aria-current={s.active ? "step" : undefined}
        >
          <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <CalendarClock className="size-3.5" aria-hidden="true" />
            {s.label}
          </span>
          <time dateTime={s.at} className="font-medium tabular-nums">
            {formatWhen(s.at, timeZone)}
          </time>
        </li>
      ))}
    </ol>
  );
}

const medalStyle = {
  gold: "bg-warning/20 text-warning-foreground border-warning/40",
  silver: "bg-secondary text-secondary-foreground border-border",
  bronze: "bg-accent text-accent-foreground border-primary/30",
} as const;

export function MedalBadge({ medal }: { medal: "gold" | "silver" | "bronze" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
        medalStyle[medal],
      )}
    >
      {medal === "gold" ? (
        <Trophy className="size-3.5" aria-hidden="true" />
      ) : (
        <Medal className="size-3.5" aria-hidden="true" />
      )}
      {medal}
    </span>
  );
}
````

## `src/components/hackathons/hackathon-forms.tsx`

````tsx
"use client";

import { useActionState, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import {
  assignJudgeAction,
  createHackathonAction,
  postAnnouncementAction,
  registerAction,
  saveScoresAction,
  setCriteriaAction,
  submitEntryAction,
  updateHackathonAction,
} from "@/server/actions/hackathons";

export interface EventFormValues {
  title: string;
  slug: string;
  organizerName: string;
  summary: string;
  briefMd: string;
  prizesMd: string;
  registrationOpens: string;
  registrationCloses: string;
  submissionDeadline: string;
  allowSolo: boolean;
  minTeamSize: number;
  maxTeamSize: number;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Create (no hackathonId) or edit an event. Times are in the organizer's own time zone. */
export function HackathonForm({
  hackathonId,
  initial,
  timeZone,
}: {
  hackathonId?: string;
  initial: EventFormValues;
  timeZone: string;
}) {
  const [state, action] = useActionState(
    hackathonId ? updateHackathonAction : createHackathonAction,
    initialFormState,
  );
  const v = state.values;
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(hackathonId));
  const str = (k: keyof EventFormValues) => v?.[k] ?? String(initial[k]);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {hackathonId ? <input type="hidden" name="hackathonId" value={hackathonId} /> : null}
      <FormMessage state={state} />
      <Field id="h-title" label="Title" error={state.fields?.title}>
        {(p) => (
          <Input
            {...p}
            name="title"
            maxLength={120}
            defaultValue={str("title")}
            required
            onChange={(e) => {
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
          />
        )}
      </Field>
      <Field
        id="h-slug"
        label="Web address"
        hint={
          hackathonId
            ? "The address stays fixed once the event exists."
            : `/hackathons/${slug || "your-event"}`
        }
        error={state.fields?.slug}
      >
        {(p) => (
          <Input
            {...p}
            name="slug"
            maxLength={80}
            value={slug}
            readOnly={Boolean(hackathonId)}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            autoCapitalize="none"
            className="font-mono"
          />
        )}
      </Field>
      <Field
        id="h-org"
        label="Organised by"
        hint="Your company or community name, shown on the event."
        error={state.fields?.organizerName}
      >
        {(p) => (
          <Input
            {...p}
            name="organizerName"
            maxLength={80}
            defaultValue={str("organizerName")}
            required
          />
        )}
      </Field>
      <Field id="h-summary" label="One-line summary" error={state.fields?.summary}>
        {(p) => <Input {...p} name="summary" maxLength={300} defaultValue={str("summary")} />}
      </Field>
      <Field
        id="h-brief"
        label="Brief"
        hint="What to build, the data, the rules. Markdown works."
        error={state.fields?.briefMd}
      >
        {(p) => (
          <Textarea
            {...p}
            name="briefMd"
            rows={8}
            maxLength={30000}
            defaultValue={str("briefMd")}
          />
        )}
      </Field>
      <Field id="h-prizes" label="Prizes (optional)" error={state.fields?.prizesMd}>
        {(p) => (
          <Textarea
            {...p}
            name="prizesMd"
            rows={3}
            maxLength={5000}
            defaultValue={str("prizesMd")}
          />
        )}
      </Field>

      <fieldset className="flex flex-col gap-4 rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-medium">Dates ({timeZone})</legend>
        <p className="text-sm text-muted-foreground">
          The server enforces these: nobody can register or submit outside them.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="h-opens" label="Registration opens" error={state.fields?.registrationOpens}>
            {(p) => (
              <Input
                {...p}
                type="datetime-local"
                name="registrationOpens"
                defaultValue={str("registrationOpens")}
                required
              />
            )}
          </Field>
          <Field id="h-closes" label="Registration closes" error={state.fields?.registrationCloses}>
            {(p) => (
              <Input
                {...p}
                type="datetime-local"
                name="registrationCloses"
                defaultValue={str("registrationCloses")}
                required
              />
            )}
          </Field>
          <Field
            id="h-deadline"
            label="Submission deadline"
            error={state.fields?.submissionDeadline}
          >
            {(p) => (
              <Input
                {...p}
                type="datetime-local"
                name="submissionDeadline"
                defaultValue={str("submissionDeadline")}
                required
              />
            )}
          </Field>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4 rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-medium">Who can enter</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="allowSolo"
            defaultChecked={v ? v.allowSolo === "on" : initial.allowSolo}
            className="size-4 accent-primary"
          />
          Allow people to enter alone
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="h-min" label="Smallest team" error={state.fields?.minTeamSize}>
            {(p) => (
              <Input
                {...p}
                type="number"
                min={1}
                max={10}
                name="minTeamSize"
                defaultValue={str("minTeamSize")}
              />
            )}
          </Field>
          <Field id="h-max" label="Largest team" error={state.fields?.maxTeamSize}>
            {(p) => (
              <Input
                {...p}
                type="number"
                min={1}
                max={10}
                name="maxTeamSize"
                defaultValue={str("maxTeamSize")}
              />
            )}
          </Field>
        </div>
      </fieldset>

      <SubmitButton className="w-fit" pendingLabel="Saving…">
        {hackathonId ? "Save changes" : "Create draft"}
      </SubmitButton>
    </form>
  );
}

interface CriterionRow {
  key: number;
  title: string;
  description: string;
  weight: number;
}

export function CriteriaForm({
  hackathonId,
  initial,
  locked,
}: {
  hackathonId: string;
  initial: { title: string; description: string; weight: number }[];
  locked: boolean;
}) {
  const [state, action] = useActionState(setCriteriaAction, initialFormState);
  const [rows, setRows] = useState<CriterionRow[]>(() =>
    (initial.length ? initial : [{ title: "", description: "", weight: 1 }]).map((r, i) => ({
      ...r,
      key: i,
    })),
  );
  const [next, setNext] = useState(rows.length);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <FormMessage state={state} />
      <ol className="flex flex-col gap-3">
        {rows.map((r, i) => (
          <li
            key={r.key}
            className="grid gap-3 rounded-xl border border-border p-4 sm:grid-cols-[1fr_6rem_auto] sm:items-end"
          >
            <div className="flex flex-col gap-3">
              <Field id={`c-title-${r.key}`} label={`Criterion ${i + 1}`}>
                {(p) => (
                  <Input
                    {...p}
                    name={`title:${i}`}
                    defaultValue={r.title}
                    maxLength={120}
                    disabled={locked}
                  />
                )}
              </Field>
              <Field id={`c-desc-${r.key}`} label="What judges look for">
                {(p) => (
                  <Input
                    {...p}
                    name={`description:${i}`}
                    defaultValue={r.description}
                    maxLength={1000}
                    disabled={locked}
                  />
                )}
              </Field>
            </div>
            <Field id={`c-weight-${r.key}`} label="Weight">
              {(p) => (
                <Select
                  {...p}
                  name={`weight:${i}`}
                  defaultValue={String(r.weight)}
                  disabled={locked}
                >
                  {[1, 2, 3, 4, 5].map((w) => (
                    <option key={w} value={w}>
                      ×{w}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={locked || rows.length === 1}
              onClick={() => setRows(rows.filter((x) => x.key !== r.key))}
              aria-label={`Remove criterion ${i + 1}`}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ol>
      {locked ? (
        <p className="text-sm text-muted-foreground">
          Judges have started scoring, so the rubric is locked.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={rows.length >= 10}
            onClick={() => {
              setRows([...rows, { key: next, title: "", description: "", weight: 1 }]);
              setNext(next + 1);
            }}
          >
            <Plus className="size-4" aria-hidden="true" /> Add criterion
          </Button>
          <SubmitButton size="sm" pendingLabel="Saving…">
            Save rubric
          </SubmitButton>
        </div>
      )}
    </form>
  );
}

export function AnnouncementForm({ hackathonId }: { hackathonId: string }) {
  const [state, action] = useActionState(postAnnouncementAction, initialFormState);
  return (
    <form
      action={action}
      className="flex flex-col gap-4"
      noValidate
      key={state.status === "success" ? state.message : "form"}
    >
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <FormMessage state={state} />
      <Field id="a-title" label="Announcement title" error={state.fields?.title}>
        {(p) => (
          <Input {...p} name="title" maxLength={140} defaultValue={state.values?.title ?? ""} />
        )}
      </Field>
      <Field
        id="a-body"
        label="Message"
        hint="Markdown works. Everyone can read announcements."
        error={state.fields?.body}
      >
        {(p) => (
          <Textarea
            {...p}
            name="body"
            rows={3}
            maxLength={5000}
            defaultValue={state.values?.body ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" size="sm" pendingLabel="Posting…">
        Post announcement
      </SubmitButton>
    </form>
  );
}

export function AssignJudgeForm({ hackathonId }: { hackathonId: string }) {
  const [state, action] = useActionState(assignJudgeAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-2" noValidate>
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field
            id="judge-username"
            label="Add a judge by username"
            hint="They need the judge role (an admin gives it). People taking part cannot judge."
            error={state.fields?.username}
          >
            {(p) => (
              <Input
                {...p}
                name="username"
                placeholder="username"
                autoCapitalize="none"
                autoComplete="off"
              />
            )}
          </Field>
        </div>
        <SubmitButton variant="outline" pendingLabel="Adding…">
          Add judge
        </SubmitButton>
      </div>
      {state.status === "success" ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function RegisterForm({
  hackathonId,
  slug,
  allowSolo,
  teams,
}: {
  hackathonId: string;
  slug: string;
  allowSolo: boolean;
  teams: { id: string; name: string; memberCount: number }[];
}) {
  const [state, action] = useActionState(registerAction, initialFormState);
  const options = [
    ...(allowSolo ? [{ value: "", label: "Just me" }] : []),
    ...teams.map((t) => ({
      value: t.id,
      label: `${t.name} (${t.memberCount} ${t.memberCount === 1 ? "member" : "members"})`,
    })),
  ];
  if (options.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        This hackathon is for teams. Ask a team owner or maintainer to register, or create a team
        first.
      </p>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <input type="hidden" name="slug" value={slug} />
      <FormMessage state={state} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field
            id="reg-as"
            label="Take part as"
            hint={teams.length ? "Only teams you own or maintain are listed." : undefined}
          >
            {(p) => (
              <Select {...p} name="teamId" defaultValue={options[0]!.value}>
                {options.map((o) => (
                  <option key={o.value || "solo"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <SubmitButton pendingLabel="Registering…">Register</SubmitButton>
      </div>
    </form>
  );
}

export function EntryForm({
  registrationId,
  slug,
  initial,
}: {
  registrationId: string;
  slug: string;
  initial: { repoUrl: string; demoUrl: string; description: string } | null;
}) {
  const [state, action] = useActionState(submitEntryAction, initialFormState);
  const v = state.values ?? initial ?? { repoUrl: "", demoUrl: "", description: "" };
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="registrationId" value={registrationId} />
      <input type="hidden" name="slug" value={slug} />
      <FormMessage state={state} />
      <Field id="e-repo" label="GitHub repository" error={state.fields?.repoUrl}>
        {(p) => (
          <Input
            {...p}
            name="repoUrl"
            type="url"
            placeholder="https://github.com/you/project"
            defaultValue={v.repoUrl}
          />
        )}
      </Field>
      <Field id="e-demo" label="Demo link (optional)" error={state.fields?.demoUrl}>
        {(p) => (
          <Input
            {...p}
            name="demoUrl"
            type="url"
            placeholder="https://…"
            defaultValue={v.demoUrl}
          />
        )}
      </Field>
      <Field id="e-desc" label="What you built" error={state.fields?.description}>
        {(p) => (
          <Textarea
            {...p}
            name="description"
            rows={4}
            maxLength={4000}
            defaultValue={v.description}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        {initial ? "Update entry" : "Submit entry"}
      </SubmitButton>
    </form>
  );
}

export function ScoreForm({
  hackathonId,
  entryId,
  criteria,
  saved,
}: {
  hackathonId: string;
  entryId: string;
  criteria: { id: string; title: string; description: string; weight: number }[];
  saved: { scores: Record<string, number>; comments: string };
}) {
  const [state, action] = useActionState(saveScoresAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <input type="hidden" name="hackathonId" value={hackathonId} />
      <input type="hidden" name="entryId" value={entryId} />
      <FormMessage state={state} />
      {criteria.map((c) => (
        <fieldset key={c.id} className="flex flex-col gap-2 rounded-xl border border-border p-4">
          <legend className="px-1 font-medium">
            {c.title} <span className="text-sm font-normal text-muted-foreground">×{c.weight}</span>
          </legend>
          {c.description ? <p className="text-sm text-muted-foreground">{c.description}</p> : null}
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4].map((s) => (
              <label
                key={s}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm has-checked:border-primary has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
              >
                <input
                  type="radio"
                  name={`score:${c.id}`}
                  value={s}
                  defaultChecked={saved.scores[c.id] === s}
                  required
                  className="sr-only"
                />
                {s}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <Field
        id="s-comments"
        label="Feedback for the entrants"
        hint="They see it without your name once results are out."
      >
        {(p) => (
          <Textarea
            {...p}
            name="comments"
            rows={4}
            maxLength={4000}
            defaultValue={saved.comments}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save scores
      </SubmitButton>
    </form>
  );
}
````

## `src/components/hire/hiring-needs-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select, Textarea } from "@/components/ui/input";
import type { HiringNeeds } from "@/lib/validation/hire-portal";
import { JOB_STATUSES, jobStatusLabel } from "@/lib/validation/portfolio";
import { saveHiringNeedsAction } from "@/server/actions/hire-portal";

/** "What kind of talent are you looking for?" Saved privately for this client. */
export function HiringNeedsForm({
  skills,
  initial,
}: {
  skills: { slug: string; name: string }[];
  initial: HiringNeeds | null;
}) {
  const [state, action] = useActionState(saveHiringNeedsAction, initialFormState);
  const v = state.values;
  const chosen = new Set(initial?.skills ?? []);

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <FormMessage state={state} />
      <fieldset
        className="flex flex-col gap-3"
        aria-describedby={state.fields?.skills ? "skills-error" : "skills-hint"}
      >
        <legend className="mb-1 font-medium">Skills you need</legend>
        <p id="skills-hint" className="-mt-2 text-sm text-muted-foreground">
          Choose up to 8. People with any of them show first in Discover.
        </p>
        <div className="flex flex-wrap gap-2">
          {skills.map((s) => (
            <label
              key={s.slug}
              className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
            >
              <input
                type="checkbox"
                name="skills"
                value={s.slug}
                defaultChecked={chosen.has(s.slug)}
                className="sr-only"
              />
              <Check className="hidden size-4 group-has-[:checked]:block" aria-hidden="true" />
              {s.name}
            </label>
          ))}
        </div>
        {state.fields?.skills ? (
          <p id="skills-error" className="text-sm font-medium text-destructive">
            {state.fields.skills}
          </p>
        ) : null}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field id="n-level" label="Minimum skill level" error={state.fields?.minLevel}>
          {(p) => (
            <Select
              {...p}
              name="minLevel"
              defaultValue={v?.minLevel ?? (initial?.minLevel ? String(initial.minLevel) : "")}
            >
              <option value="">Any level</option>
              {[2, 3, 5, 8, 10].map((l) => (
                <option key={l} value={l}>
                  Level {l}+
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="n-status" label="Job status" error={state.fields?.jobStatus}>
          {(p) => (
            <Select {...p} name="jobStatus" defaultValue={v?.jobStatus ?? initial?.jobStatus ?? ""}>
              <option value="">Any status</option>
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {jobStatusLabel[s]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="n-country" label="Country (optional)" error={state.fields?.country}>
          {(p) => (
            <Input
              {...p}
              name="country"
              maxLength={60}
              defaultValue={v?.country ?? initial?.country ?? ""}
            />
          )}
        </Field>
      </div>

      <Field
        id="n-note"
        label="About the role (optional, only you see this)"
        hint="A note for yourself, for example the project or team the person would join."
        error={state.fields?.roleNote}
      >
        {(p) => (
          <Textarea
            {...p}
            name="roleNote"
            rows={3}
            maxLength={500}
            defaultValue={v?.roleNote ?? initial?.roleNote ?? ""}
          />
        )}
      </Field>

      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save hiring needs
      </SubmitButton>
    </form>
  );
}
````

## `src/components/hire/portal-nav.tsx`

````tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Compass, MessagesSquare, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/hire", label: "Discover talent", Icon: Compass, exact: true },
  { href: "/hire/needs", label: "Hiring needs", Icon: SlidersHorizontal },
  { href: "/hire/requests", label: "Invitations & chats", Icon: MessagesSquare },
  { href: "/settings/company", label: "Company profile", Icon: Building2 },
];

/** The Hire portal menu: a row of tabs that scrolls sideways on phones. */
export function PortalNav() {
  const path = usePathname();
  return (
    <nav aria-label="Hire portal" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1">
        {items.map(({ href, label, Icon, exact }) => {
          // Profiles opened from Discover keep "Discover talent" highlighted.
          const current = exact
            ? path === href || path.startsWith("/hire/talent/")
            : path === href || path.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 items-center gap-2 rounded-t-lg px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-portal-highlight focus-visible:outline-none",
                  current
                    ? "text-portal-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-portal-highlight"
                    : "text-portal-muted hover:text-portal-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
````

## `src/components/hire/talent-card.tsx`

````tsx
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Briefcase, MapPin } from "lucide-react";
import { CourseCover } from "@/components/learn/course-cover";
import { Stars } from "@/components/portfolio/stars";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/validation/community";
import { jobStatusLabel } from "@/lib/validation/portfolio";
import type { TalentResult } from "@/server/portfolio";

/** Skill levels are drawn against level 10, a strong level on this site. */
const LEVEL_SCALE = 10;

/** One person in Discover: picture strip, who they are, and checked skill levels. */
export function TalentCard({ person, index = 0 }: { person: TalentResult; index?: number }) {
  const place = [person.city, person.country].filter(Boolean).join(", ");
  return (
    <Link
      href={`/hire/talent/${person.username}`}
      className="m-lift m-enter group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      style={{ "--d": Math.min(index, 6) } as React.CSSProperties}
    >
      <span className="relative block h-16">
        <CourseCover slug={`person:${person.username}`} />
        <span
          aria-hidden="true"
          className="absolute -bottom-6 left-5 flex size-12 items-center justify-center rounded-full border-2 border-card bg-primary font-display text-base font-semibold text-primary-foreground"
        >
          {initials(person.display_name)}
        </span>
      </span>
      <span className="flex flex-1 flex-col gap-3 px-5 pt-8 pb-5">
        <span className="flex items-start justify-between gap-3">
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-lg font-semibold">{person.display_name}</span>
            <span className="truncate text-sm text-muted-foreground">@{person.username}</span>
          </span>
          {person.review_count ? (
            <span className="flex shrink-0 flex-col items-end gap-0.5 text-xs text-muted-foreground">
              <Stars value={person.rating ?? 0} />
              {person.review_count} {person.review_count === 1 ? "review" : "reviews"}
            </span>
          ) : null}
        </span>
        {person.headline ? <span className="text-sm">{person.headline}</span> : null}
        <span className="flex flex-wrap gap-2">
          {person.job_status ? (
            <Badge variant={person.job_status === "unemployed_looking" ? "success" : "secondary"}>
              <Briefcase className="size-3.5" aria-hidden="true" />
              {jobStatusLabel[person.job_status]}
            </Badge>
          ) : null}
          {place ? (
            <Badge variant="outline">
              <MapPin className="size-3.5" aria-hidden="true" />
              {place}
            </Badge>
          ) : null}
          {person.verified_count ? (
            <Badge variant="success">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              {person.verified_count} verified
            </Badge>
          ) : null}
        </span>
        {person.top_skills.length ? (
          <span className="mt-auto flex flex-col gap-2 pt-1">
            {person.top_skills.slice(0, 3).map((s) => (
              <span key={s.slug} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-2">
                <span className="truncate text-xs font-medium">{s.name}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(100, (s.level / LEVEL_SCALE) * 100)}%` }}
                  />
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  Lv {s.level}
                </span>
              </span>
            ))}
          </span>
        ) : (
          <span className="mt-auto text-xs text-muted-foreground">No checked skills yet</span>
        )}
        <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
          View profile and invite
          <ArrowUpRight
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
            aria-hidden="true"
          />
        </span>
      </span>
    </Link>
  );
}
````

## `src/components/layout/header-account.tsx`

````tsx
import Link from "next/link";
import { Bell, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { localDate, streakState } from "@/lib/game";
import { cn } from "@/lib/utils";
import { getOwnProfile, getSessionUser } from "@/server/auth";
import { getOwnStats } from "@/server/game";
import { unreadNotificationCount } from "@/server/portfolio";

/** Streak and level at a glance. Never breaks the header: on any error it is left out. */
async function readProgress(): Promise<{ days: number; level: number } | null> {
  try {
    const [profile, stats] = await Promise.all([getOwnProfile(), getOwnStats()]);
    if (!profile?.timezone) return null;
    const state = streakState(stats, localDate(new Date(), profile.timezone));
    const days =
      state.kind === "done-today" || state.kind === "keep-going" || state.kind === "frozen"
        ? state.streak
        : 0;
    return { days, level: stats.level };
  } catch {
    return null;
  }
}

async function ProgressChip() {
  const progress = await readProgress();
  if (!progress) return null;
  const { days, level } = progress;
  const label = `${days}-day streak, level ${level}`;
  return (
    <Link
      href="/dashboard"
      title={label}
      className="hidden h-9 items-center gap-2 rounded-full border border-border bg-muted px-3 text-sm font-semibold tabular-nums transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:inline-flex"
    >
      <span className="flex items-center gap-1">
        <span className="sr-only">Streak</span>
        <Flame
          aria-hidden="true"
          className={cn("size-4", days > 0 ? "fill-leaf/30 text-leaf" : "text-muted-foreground")}
        />
        {days}
        <span className="sr-only">{days === 1 ? " day," : " days,"}</span>
      </span>
      <span aria-hidden="true" className="h-4 w-px bg-border" />
      <span>Lv {level}</span>
    </Link>
  );
}

/** Reads the session, so it streams in behind a Suspense boundary. */
export async function HeaderAccount() {
  const user = await getSessionUser();
  if (user) {
    const unread = await unreadNotificationCount();
    return (
      <div className="flex items-center gap-1">
        <ProgressChip />
        <Link
          href="/notifications"
          className="relative inline-flex size-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:size-9"
          aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        >
          <Bell className="size-4" aria-hidden="true" />
          {unread ? (
            <span className="absolute top-1 right-1 min-w-4 rounded-full bg-primary px-1 text-center text-[0.625rem] leading-4 font-semibold text-primary-foreground">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </Link>
        <Button asChild size="sm">
          <Link href="/dashboard">Dashboard</Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Button asChild size="sm" variant="ghost" className="min-h-11 sm:min-h-8">
        <Link href="/sign-in">Sign in</Link>
      </Button>
      <Button asChild size="sm" className="hidden sm:inline-flex">
        <Link href="/sign-up">Create account</Link>
      </Button>
    </div>
  );
}
````

## `src/components/layout/logo.tsx`

````tsx
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import mark from "../../../public/brand/skilio-mark.png";

/** The brand mark: the green S ribbon with a graduation cap and a rising arrow. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src={mark}
      alt=""
      aria-hidden="true"
      sizes="40px"
      priority
      className={cn("size-8 shrink-0 object-contain", className)}
    />
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight",
        className,
      )}
    >
      <LogoMark />
      <span>{siteConfig.name}</span>
    </span>
  );
}
````

## `src/components/layout/mobile-menu.tsx`

````tsx
"use client";

import { useRef } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme/theme-toggle";

/** The main links on small screens: a simple disclosure that closes after a tap. */
export function MobileMenu({ items }: { items: readonly { href: string; label: string }[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => {
    if (ref.current) ref.current.open = false;
  };
  return (
    <details ref={ref} className="group md:hidden">
      <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full text-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <Menu aria-hidden="true" className="size-5 group-open:hidden" />
        <X aria-hidden="true" className="hidden size-5 group-open:block" />
        <span className="sr-only">Menu</span>
      </summary>
      <nav
        aria-label="Main"
        className="absolute inset-x-0 top-16 border-b border-border bg-background px-4 pt-2 pb-6 shadow-[0_16px_32px_-24px_rgb(15_46_36/0.4)]"
      >
        <ul className="flex flex-col">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={close}
                className="flex min-h-12 items-center rounded-lg px-2 text-lg font-medium hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <ThemeToggle className="mt-4" />
      </nav>
    </details>
  );
}
````

## `src/components/layout/site-footer.tsx`

````tsx
import Link from "next/link";
import { LogoMark } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-center gap-2">
          <LogoMark className="size-6" />
          <span>{siteConfig.name} · early preview. Sample content is labelled as sample.</span>
        </p>
        <ThemeToggle className="w-fit md:hidden" />
        <Link
          href="/remove-my-data"
          className="m-link w-fit py-2 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
        >
          Remove a business listing
        </Link>
        <Link
          href="/credits"
          className="m-link w-fit py-2 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
        >
          Picture credits
        </Link>
        <Link
          href="/styleguide"
          className="m-link w-fit py-2 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
        >
          UI states
        </Link>
      </div>
    </footer>
  );
}
````

## `src/components/layout/site-header.tsx`

````tsx
import { Suspense } from "react";
import Link from "next/link";
import { HeaderAccount } from "@/components/layout/header-account";
import { Logo } from "@/components/layout/logo";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { siteConfig } from "@/config/site";

const nav = [
  { href: "/courses", label: "Courses" },
  { href: "/learn", label: "Learning paths" },
  { href: "/problems", label: "Problems" },
  { href: "/hackathons", label: "Hackathons" },
  { href: "/premium", label: "Premium" },
  { href: "/talent", label: "Hire talent" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link
          href="/"
          className="rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          aria-label={`${siteConfig.name} home`}
        >
          <Logo />
        </Link>
        <nav aria-label="Main" className="mr-auto hidden md:block">
          <ul className="flex items-center gap-6 text-sm text-muted-foreground">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="m-link rounded-sm py-1 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden md:inline-flex" />
          <Suspense fallback={<div className="h-8 w-20" aria-hidden="true" />}>
            <HeaderAccount />
          </Suspense>
          <MobileMenu items={nav} />
        </div>
      </div>
    </header>
  );
}
````

## `src/components/layout/skip-link.tsx`

````tsx
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      Skip to content
    </a>
  );
}
````

## `src/components/leads/lead-forms.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Globe, Mail, Phone } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { LEAD_BASES, leadBasisLabel, type LeadBasis } from "@/lib/validation/leads";
import { openLeadAction, requestRemovalAction, saveLeadAction } from "@/server/actions/leads";

export function OpenLead({
  leadId,
  name,
  opened,
}: {
  leadId: string;
  name: string;
  opened: boolean;
}) {
  const [state, action] = useActionState(openLeadAction, initialFormState);
  const v = state.status === "success" ? state.values : undefined;
  if (v) {
    return (
      <div className="flex flex-col gap-2 rounded-lg border border-success/30 bg-success/5 p-3 text-sm">
        {v.contactName ? <p className="font-medium">{v.contactName}</p> : null}
        {v.contactEmail ? (
          <a
            href={`mailto:${v.contactEmail}`}
            className="m-link inline-flex items-center gap-1.5 break-all text-primary"
          >
            <Mail className="size-4 shrink-0" aria-hidden="true" /> {v.contactEmail}
          </a>
        ) : null}
        {v.contactPhone ? (
          <span className="inline-flex items-center gap-1.5">
            <Phone className="size-4" aria-hidden="true" /> {v.contactPhone}
          </span>
        ) : null}
        {v.website ? (
          <a
            href={v.website}
            className="m-link inline-flex items-center gap-1.5 break-all text-primary"
            rel="noopener noreferrer nofollow"
            target="_blank"
          >
            <Globe className="size-4 shrink-0" aria-hidden="true" /> {v.website}
          </a>
        ) : null}
        <p className="text-xs text-muted-foreground">
          Source: {v.source} · {leadBasisLabel[v.lawfulBasis as LeadBasis]} · checked {v.checkedOn},
          valid until {v.expiresOn}
        </p>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="leadId" value={leadId} />
      <SubmitButton
        size="sm"
        variant="outline"
        className="w-fit"
        aria-label={`Open contact details for ${name}`}
        pendingLabel="Opening…"
      >
        {opened ? "Show contact details again" : "Open contact details"}
      </SubmitButton>
      {state.status === "error" ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function RemovalForm() {
  const [state, action] = useActionState(requestRemovalAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  const v = state.values;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="rm-name" label="Your name" error={state.fields?.name}>
          {(p) => (
            <Input
              {...p}
              name="name"
              autoComplete="name"
              maxLength={100}
              defaultValue={v?.name ?? ""}
            />
          )}
        </Field>
        <Field
          id="rm-email"
          label="Your email"
          hint="We match it against listed contact emails."
          error={state.fields?.email}
        >
          {(p) => (
            <Input
              {...p}
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={v?.email ?? ""}
            />
          )}
        </Field>
        <Field id="rm-business" label="Business name" error={state.fields?.businessName}>
          {(p) => (
            <Input
              {...p}
              name="businessName"
              maxLength={120}
              defaultValue={v?.businessName ?? ""}
            />
          )}
        </Field>
        <Field
          id="rm-website"
          label="Business website"
          hint="We match it against listed websites."
          error={state.fields?.website}
        >
          {(p) => (
            <Input
              {...p}
              name="website"
              maxLength={200}
              placeholder="https://"
              defaultValue={v?.website ?? ""}
            />
          )}
        </Field>
      </div>
      <Field id="rm-details" label="Anything else (optional)" error={state.fields?.details}>
        {(p) => (
          <Textarea
            {...p}
            name="details"
            rows={3}
            maxLength={2000}
            defaultValue={v?.details ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Sending…">
        Ask for removal
      </SubmitButton>
    </form>
  );
}

const fields = [
  ["businessName", "Business name", 120],
  ["industry", "Industry", 60],
  ["city", "City", 60],
  ["country", "Country", 60],
  ["website", "Website (https://)", 200],
  ["contactName", "Contact person (optional)", 100],
  ["contactEmail", "Contact email", 254],
  ["contactPhone", "Contact phone", 24],
] as const;

export function LeadForm() {
  const [state, action] = useActionState(saveLeadAction, initialFormState);
  const v = state.status === "error" ? state.values : undefined;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([name, label, max]) => (
          <Field key={name} id={`ld-${name}`} label={label} error={state.fields?.[name]}>
            {(p) => <Input {...p} name={name} maxLength={max} defaultValue={v?.[name] ?? ""} />}
          </Field>
        ))}
      </div>
      <Field id="ld-summary" label="What they need (shown in search)" error={state.fields?.summary}>
        {(p) => (
          <Textarea
            {...p}
            name="summary"
            rows={2}
            maxLength={1000}
            defaultValue={v?.summary ?? ""}
          />
        )}
      </Field>
      <fieldset className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Permission to share (required)</legend>
        <Field
          id="ld-source"
          label="Source"
          hint="Where this lead comes from."
          error={state.fields?.source}
        >
          {(p) => <Input {...p} name="source" maxLength={300} defaultValue={v?.source ?? ""} />}
        </Field>
        <Field id="ld-basis" label="Lawful basis" error={state.fields?.lawfulBasis}>
          {(p) => (
            <Select {...p} name="lawfulBasis" defaultValue={v?.lawfulBasis ?? "consent"}>
              {LEAD_BASES.map((b) => (
                <option key={b} value={b}>
                  {leadBasisLabel[b]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="sm:col-span-2">
          <Field
            id="ld-proof"
            label="Proof"
            hint="For example: the consent form and date, or the licence and its clause."
            error={state.fields?.basisDetails}
          >
            {(p) => (
              <Textarea
                {...p}
                name="basisDetails"
                rows={2}
                maxLength={1000}
                defaultValue={v?.basisDetails ?? ""}
              />
            )}
          </Field>
        </div>
        <Field id="ld-checked" label="Date checked" error={state.fields?.checkedOn}>
          {(p) => <Input {...p} type="date" name="checkedOn" defaultValue={v?.checkedOn ?? ""} />}
        </Field>
        <Field
          id="ld-expires"
          label="Valid until"
          hint="Hidden automatically after this date."
          error={state.fields?.expiresOn}
        >
          {(p) => <Input {...p} type="date" name="expiresOn" defaultValue={v?.expiresOn ?? ""} />}
        </Field>
      </fieldset>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save lead for review
      </SubmitButton>
    </form>
  );
}
````

## `src/components/learn/complete-lesson.tsx`

````tsx
"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { SubmitButton } from "@/components/forms/submit-button";
import { completeLessonAction, type CompleteState } from "@/server/actions/learn";

const initial: CompleteState = { status: "idle" };

export function CompleteLesson({
  lessonId,
  lessonSlug,
  completed,
  nextHref,
  pathHref,
}: {
  lessonId: string;
  lessonSlug: string;
  completed: boolean;
  nextHref: string | null;
  pathHref: string;
}) {
  const [state, action] = useActionState(completeLessonAction, initial);
  const done = completed || state.status === "done";

  if (done) {
    return (
      <div
        role="status"
        className="flex flex-col gap-4 rounded-xl border border-primary/40 bg-accent p-5 text-accent-foreground sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="flex items-center gap-2 font-medium">
          <CheckCircle2 className="size-5" aria-hidden="true" /> Lesson complete
        </p>
        <Link href={nextHref ?? pathHref} className="m-link text-sm font-medium">
          {nextHref ? "Go to the next lesson" : "Back to the path"}
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="lessonSlug" value={lessonSlug} />
      {state.status === "error" ? (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      ) : null}
      <div>
        <SubmitButton size="lg" variant="outline" pendingLabel="Saving…">
          Mark lesson as complete
        </SubmitButton>
      </div>
    </form>
  );
}
````

## `src/components/learn/course-cover.tsx`

````tsx
import { cn } from "@/lib/utils";

/**
 * A generated cover for a course or path, drawn from its slug (same slug, same
 * picture). The same idea as the home page particle field, held still: S-shaped
 * ribbons rising left to right, with beads of light along them. Pure SVG, so it
 * renders on the server, costs nothing to load, and needs no stock photos.
 */

const PALETTES = [
  // [background, far ribbons, near ribbons, beads]
  ["#e4f6ea", "#8ef07e", "#08744c", "#1fdb78"],
  ["#0f2e24", "#1f6b4e", "#3ddc8e", "#9af58c"],
  ["#08744c", "#1fdb78", "#e4f6ea", "#ffffff"],
  ["#f3fbf5", "#c2dfcc", "#0b5e3e", "#1fdb78"],
] as const;

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 320;
const H = 180;
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Points of one ribbon: a rising line bent by one sine period. */
function ribbon(rand: () => number, offset: number) {
  const amp = 0.12 + rand() * 0.14;
  const tilt = 0.55 + rand() * 0.5;
  const phase = rand() * 0.6 - 0.3;
  const points: [number, number][] = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const x = W * (-0.08 + 1.16 * t);
    const y = H * (0.5 + offset + tilt * (0.5 - t) + amp * Math.sin(2 * Math.PI * (t + phase)));
    points.push([x, y]);
  }
  return points;
}

function smoothPath(points: [number, number][]) {
  let d = `M${r1(points[0]![0])} ${r1(points[0]![1])}`;
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    d += ` Q${r1(x0)} ${r1(y0)} ${r1((x0 + x1) / 2)} ${r1((y0 + y1) / 2)}`;
  }
  const last = points.at(-1)!;
  return `${d} L${r1(last[0])} ${r1(last[1])}`;
}

export function coverSeed(slug: string) {
  return hash(slug);
}

export function CourseCover({ slug, className }: { slug: string; className?: string }) {
  const seed = coverSeed(slug);
  const rand = mulberry32(seed);
  const [bg, far, near, bead] = PALETTES[seed % PALETTES.length]!;
  const count = 5 + Math.floor(rand() * 4);
  const ribbons = Array.from({ length: count }, (_, i) => {
    const offset = (i - (count - 1) / 2) * (0.07 + rand() * 0.03);
    const points = ribbon(rand, offset);
    const isNear = i % 3 === 1;
    return {
      d: smoothPath(points),
      points,
      colour: isNear ? near : far,
      width: isNear ? 5 + rand() * 7 : 1.5 + rand() * 3,
      opacity: isNear ? 0.85 : 0.35 + rand() * 0.35,
    };
  });
  const beads = ribbons.flatMap((r) =>
    r.points
      .filter(() => rand() < 0.22)
      .map(([x, y]) => ({ x: r1(x), y: r1(y + (rand() - 0.5) * 10), size: r1(1 + rand() * 2.4) })),
  );

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn("block h-full w-full", className)}
    >
      <rect width={W} height={H} fill={bg} />
      {ribbons.map((r, i) => (
        <path
          key={i}
          d={r.d}
          fill="none"
          stroke={r.colour}
          strokeWidth={r1(r.width)}
          strokeOpacity={r1(r.opacity * 100) / 100}
          strokeLinecap="round"
        />
      ))}
      {beads.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.size} fill={bead} fillOpacity={0.9} />
      ))}
    </svg>
  );
}
````

## `src/components/learn/progress-bar.tsx`

````tsx
import { cn } from "@/lib/utils";

export function ProgressBar({
  done,
  total,
  label,
  className,
}: {
  done: number;
  total: number;
  label: string;
  className?: string;
}) {
  const percent = total === 0 ? 0 : Math.round((100 * done) / total);
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {done}/{total} lessons
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${done} of ${total} lessons complete`}
        className="h-2 overflow-hidden rounded-full bg-border/70"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
````

## `src/components/learn/quiz-form.tsx`

````tsx
"use client";

import { startTransition, useActionState, useState } from "react";
import { CheckCircle2, LoaderCircle, XCircle } from "lucide-react";
import { InlineCode } from "@/components/content/inline-code";
import { Button } from "@/components/ui/button";
import { submitQuizAction, type QuizResult } from "@/server/actions/learn";
import type { QuizQuestion } from "@/server/content";
import { cn } from "@/lib/utils";

const initial: QuizResult = { status: "idle" };

/** Renders the questions only. Correct answers are never sent to this component before grading. */
export function QuizForm({
  quizId,
  lessonSlug,
  passPercent,
  questions,
  alreadyPassed,
}: {
  quizId: string;
  lessonSlug: string;
  passPercent: number;
  questions: QuizQuestion[];
  alreadyPassed: boolean;
}) {
  const [state, dispatch, pending] = useActionState(submitQuizAction, initial);
  // Controlled inputs: React resets uncontrolled form fields after an action,
  // which would wipe the learner's answers between attempts.
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const toggle = (questionId: string, optionId: string, multiple: boolean) =>
    setSelected((prev) => {
      const current = prev[questionId] ?? [];
      if (!multiple) return { ...prev, [questionId]: [optionId] };
      return {
        ...prev,
        [questionId]: current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId],
      };
    });
  const byQuestion = new Map(state.results?.map((r) => [r.questionId, r]) ?? []);

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        // Submit manually: a form `action` makes React reset the answers afterwards.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      <input type="hidden" name="quizId" value={quizId} />
      <input type="hidden" name="lessonSlug" value={lessonSlug} />

      {state.status === "graded" ? (
        <div
          role="status"
          className={cn(
            "flex flex-col gap-1 rounded-xl border p-4",
            state.passed
              ? "border-primary/40 bg-accent text-accent-foreground"
              : "border-destructive/30 bg-destructive/5",
          )}
        >
          <p className="font-semibold">
            {state.passed ? "Passed" : "Not passed yet"}: {state.correctCount} of {state.totalCount}{" "}
            correct ({state.scorePercent}%)
            {state.xpAwarded ? (
              <span className="ml-2 font-mono text-primary">+{state.xpAwarded} XP</span>
            ) : null}
          </p>
          <p className="text-sm">
            {state.passed
              ? "Correct answers and explanations are shown below. You can now mark the lesson as complete."
              : `You need ${state.passPercent}% to pass. Questions marked wrong are shown below. Try again.`}
          </p>
        </div>
      ) : state.status === "error" ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
        >
          {state.message}
        </p>
      ) : alreadyPassed ? (
        <p className="rounded-xl border border-primary/30 bg-accent p-4 text-sm text-accent-foreground">
          You have already passed this quiz. You can take it again for practice.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          Answer every question. You need {passPercent}% to pass.
        </p>
      )}

      <ol className="flex flex-col gap-5">
        {questions.map((q, index) => {
          const r = byQuestion.get(q.id);
          const inputType = q.kind === "multiple" ? "checkbox" : "radio";
          return (
            <li key={q.id}>
              <fieldset
                className={cn(
                  "flex flex-col gap-3 rounded-2xl border border-border bg-card p-5",
                  r && (r.correct ? "border-primary/50" : "border-destructive/50"),
                )}
              >
                <legend className="sr-only">Question {index + 1}</legend>
                <div className="flex items-start gap-3">
                  <span className="font-mono text-sm text-muted-foreground">{index + 1}.</span>
                  <p className="flex-1 font-medium">
                    <InlineCode text={q.prompt} />
                  </p>
                  {r ? (
                    r.correct ? (
                      <span className="inline-flex items-center gap-1 text-sm text-primary">
                        <CheckCircle2 className="size-4" aria-hidden="true" /> Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-sm text-destructive">
                        <XCircle className="size-4" aria-hidden="true" /> Wrong
                      </span>
                    )
                  ) : null}
                </div>
                {q.kind === "multiple" ? (
                  <p className="text-xs text-muted-foreground">Choose all that apply.</p>
                ) : null}
                <div className="flex flex-col gap-2">
                  {q.options.map((o) => {
                    const isCorrectOption = r?.correctOptionIds?.includes(o.id);
                    return (
                      <label
                        key={o.id}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border px-3.5 py-2.5 text-sm transition-colors hover:bg-accent has-[:checked]:border-primary has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                          isCorrectOption && "border-primary",
                        )}
                      >
                        <input
                          type={inputType}
                          name={`q:${q.id}`}
                          value={o.id}
                          checked={(selected[q.id] ?? []).includes(o.id)}
                          onChange={() => toggle(q.id, o.id, q.kind === "multiple")}
                          className="size-4 accent-[var(--primary)]"
                        />
                        <span className="font-mono">{o.text}</span>
                        {isCorrectOption ? (
                          <span className="ml-auto text-xs font-medium text-primary">
                            Correct answer
                          </span>
                        ) : null}
                      </label>
                    );
                  })}
                </div>
                {r?.explanation ? (
                  <p className="text-sm text-muted-foreground">{r.explanation}</p>
                ) : null}
              </fieldset>
            </li>
          );
        })}
      </ol>

      <div>
        <Button type="submit" size="lg" disabled={pending} aria-disabled={pending}>
          {pending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Checking…
            </>
          ) : state.status === "graded" ? (
            "Submit again"
          ) : (
            "Check my answers"
          )}
        </Button>
      </div>
    </form>
  );
}
````

## `src/components/marketing/growth-field.tsx`

````tsx
"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * "Path of growth": the home page particle field (see docs/design/path-of-growth.md).
 * Particles travel along an S-shaped ribbon that rises bottom-left to top-right,
 * like the arrow in the brand mark. Brightness fades like the forgetting curve
 * and is renewed at checkpoints spaced further apart as a particle climbs.
 * Plain canvas, no library. Pauses off screen; a still frame under reduced motion.
 */

type Rgb = [number, number, number];

const PALETTES: Record<"light" | "dark", Rgb[]> = {
  // lime -> Leaf -> Forest, the gradient that runs through the logo
  light: [
    [111, 224, 122],
    [31, 219, 120],
    [8, 116, 76],
  ],
  dark: [
    [154, 245, 140],
    [47, 229, 138],
    [31, 184, 116],
  ],
};
const GLYPHS = ["{ }", "</>", "x²", "Σ", "✓", "π", "fn", "[ ]", "≥", "%", "√", "Δ"];
// Spaced-repetition checkpoints: each gap is wider than the one before.
const CHECKPOINTS = [0.06, 0.16, 0.3, 0.48, 0.7, 0.96];
const TRAIL = 9;
const SEED = 20261201;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Particle {
  t: number;
  speed: number;
  size: number;
  p1: number;
  p2: number;
  f1: number;
  f2: number;
  mem: number;
  tau: number;
  next: number; // index of the next checkpoint
  dx: number;
  dy: number;
  xs: Float32Array;
  ys: Float32Array;
  head: number;
  filled: number;
  glyph: string | null;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function spine(box: Box, t: number): [number, number] {
  return [
    box.x + box.w * (-0.05 + 1.1 * t),
    box.y + box.h * (1.02 - 1.04 * t + 0.21 * Math.sin(2 * Math.PI * t)),
  ];
}

function makeParticle(rand: () => number, t: number, glyph: string | null): Particle {
  const p: Particle = {
    t,
    speed: (glyph ? 0.45 : 1) * (0.032 + rand() * 0.04),
    size: glyph ? 15 + rand() * 9 : 0.9 + rand() * 1.6,
    p1: rand() * Math.PI * 2,
    p2: rand() * Math.PI * 2,
    f1: 0.15 + rand() * 0.35,
    f2: 0.4 + rand() * 0.7,
    mem: 0.4 + rand() * 0.6,
    tau: 0.9,
    next: 0,
    dx: 0,
    dy: 0,
    xs: new Float32Array(TRAIL),
    ys: new Float32Array(TRAIL),
    head: 0,
    filled: 0,
    glyph,
  };
  while (p.next < CHECKPOINTS.length && CHECKPOINTS[p.next]! <= t) {
    p.next += 1;
    p.tau *= 1.6;
  }
  return p;
}

function mix(stops: Rgb[], k: number): string {
  const x = Math.min(0.999, Math.max(0, k)) * (stops.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const a = stops[i]!;
  const b = stops[i + 1]!;
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
}

export function GrowthField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = mulberry32(SEED);
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let box: Box = { x: 0, y: 0, w: 0, h: 0 };
    let palette = PALETTES.light;
    let colours: string[] = [];
    let font = "ui-sans-serif, system-ui, sans-serif";
    let time = 0;
    let last = 0;
    let frame = 0;
    let visible = true;
    const pointer = { x: -1e4, y: -1e4 };

    const readTheme = () => {
      palette = document.documentElement.classList.contains("dark")
        ? PALETTES.dark
        : PALETTES.light;
      colours = Array.from({ length: 24 }, (_, i) => mix(palette, i / 23));
      font = getComputedStyle(document.body).fontFamily || font;
    };

    const populate = () => {
      const count = Math.round(Math.min(650, Math.max(160, (width * height) / 1700)));
      particles = Array.from({ length: count }, (_, i) =>
        makeParticle(rand, rand(), i < GLYPHS.length ? GLYPHS[i]! : null),
      );
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Wide screens keep the ribbon to the right of the headline.
      box =
        width >= 1024
          ? { x: width * 0.36, y: height * 0.04, w: width * 0.66, h: height * 0.92 }
          : { x: 0, y: height * 0.02, w: width, h: height * 0.96 };
      if (particles.length === 0) populate();
      for (const p of particles) p.filled = 0;
    };

    const step = (dt: number) => {
      time += dt;
      const radius = 110;
      for (const p of particles) {
        p.t += p.speed * dt;
        if (p.t > 1.04) {
          Object.assign(p, makeParticle(rand, -0.04, p.glyph));
          continue;
        }
        // Forgetting curve with renewals at widening checkpoints.
        p.mem *= Math.exp(-dt / p.tau);
        if (p.next < CHECKPOINTS.length && p.t >= CHECKPOINTS[p.next]!) {
          p.mem = 1;
          p.tau *= 1.6;
          p.next += 1;
        }
        const [sx, sy] = spine(box, p.t);
        const [ax, ay] = spine(box, p.t + 0.002);
        let tx = ax - sx;
        let ty = ay - sy;
        const len = Math.hypot(tx, ty) || 1;
        tx /= len;
        ty /= len;
        const u = 0.62 * Math.sin(p.p1 + time * p.f1) + 0.38 * Math.sin(p.p2 + time * p.f2 * 0.7);
        const w = box.h * (0.06 + 0.075 * Math.sin(Math.PI * Math.min(1, Math.max(0, p.t))));
        let x = sx - ty * u * w;
        let y = sy + tx * u * w;
        // The flow parts around the pointer and closes again behind it.
        const ddx = x - pointer.x;
        const ddy = y - pointer.y;
        const d = Math.hypot(ddx, ddy);
        let goalX = 0;
        let goalY = 0;
        if (d < radius && d > 0.01) {
          const push = ((radius - d) / radius) ** 2 * 46;
          goalX = (ddx / d) * push;
          goalY = (ddy / d) * push;
        }
        p.dx += (goalX - p.dx) * 0.12;
        p.dy += (goalY - p.dy) * 0.12;
        x += p.dx;
        y += p.dy;
        p.head = (p.head + 1) % TRAIL;
        p.xs[p.head] = x;
        p.ys[p.head] = y;
        p.filled = Math.min(TRAIL, p.filled + 1);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const p of particles) {
        if (p.filled === 0 || p.t < 0) continue;
        const colour = colours[Math.min(23, Math.max(0, Math.round(p.t * 23)))]!;
        const edge = Math.min(1, p.t / 0.06, (1.04 - p.t) / 0.08);
        if (p.glyph) {
          ctx.globalAlpha = (0.38 + 0.4 * p.mem) * edge;
          ctx.fillStyle = colour;
          ctx.font = `600 ${p.size}px ${font}`;
          ctx.fillText(p.glyph, p.xs[p.head]!, p.ys[p.head]!);
          continue;
        }
        ctx.globalAlpha = (0.22 + 0.7 * p.mem) * edge;
        if (p.filled < 2) {
          ctx.fillStyle = colour;
          ctx.beginPath();
          ctx.arc(p.xs[p.head]!, p.ys[p.head]!, p.size, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.strokeStyle = colour;
        ctx.lineWidth = p.size * 1.25;
        ctx.beginPath();
        for (let k = 0; k < p.filled; k += 1) {
          const i = (p.head - k + TRAIL) % TRAIL;
          if (k === 0) ctx.moveTo(p.xs[i]!, p.ys[i]!);
          else ctx.lineTo(p.xs[i]!, p.ys[i]!);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      step(dt);
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduced || frame || !visible || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const still = () => {
      for (let i = 0; i < 8; i += 1) step(1 / 60);
      draw();
    };

    readTheme();
    resize();
    if (reduced) still();
    else start();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) still();
    });
    resizeObserver.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) start();
      else stop();
    });
    intersection.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      readTheme();
      if (reduced) still();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const onVisibility = () => (document.hidden ? stop() : start());
    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -1e4;
      pointer.y = -1e4;
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-testid="growth-field"
      className={cn("pointer-events-none block h-full w-full", className)}
    />
  );
}
````

## `src/components/marketing/section.tsx`

````tsx
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared section scaffold: one wrap, the h2 first, the same rhythm everywhere. */
export function Section({
  id,
  title,
  lead,
  children,
  className,
  tone = "plain",
}: {
  id: string;
  title: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
  className?: string;
  tone?: "plain" | "muted";
}) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "scroll-mt-20",
        tone === "muted" && "border-y border-border bg-muted",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
        <div className="max-w-2xl">
          <h2 id={headingId} className="text-4xl font-bold text-balance sm:text-5xl">
            {title}
          </h2>
          {lead ? <p className="mt-4 text-lg text-pretty text-muted-foreground">{lead}</p> : null}
        </div>
        <div className="mt-12 sm:mt-16">{children}</div>
      </div>
    </section>
  );
}
````

## `src/components/marketing/site-photo.tsx`

````tsx
import Image from "next/image";
import type { PhotoCredit } from "@/config/photos";
import { cn } from "@/lib/utils";

/** A licensed photograph in a rounded frame that zooms slightly on hover. Credits live on /credits. */
export function SitePhoto({
  photo,
  sizes,
  className,
  priority,
}: {
  photo: PhotoCredit;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn("group overflow-hidden rounded-3xl border border-border bg-muted", className)}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        priority={priority}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
      />
    </div>
  );
}
````

## `src/components/portfolio/mark-all-read.tsx`

````tsx
"use client";

import { useTransition } from "react";
import { CheckCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markAllReadAction } from "@/server/actions/portfolio";

export function MarkAllRead({ count }: { count: number }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => start(async () => void (await markAllReadAction()))}
    >
      {pending ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <CheckCheck className="size-4" aria-hidden="true" />
      )}
      Mark {count} as read
    </Button>
  );
}
````

## `src/components/portfolio/moderation-button.tsx`

````tsx
"use client";

import { useActionState, useId } from "react";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { moderateCommunityAction } from "@/server/actions/community";
import { moderateAction } from "@/server/actions/portfolio";

/** One moderation step, optionally with a short reason the person will see. */
export function ModerationButton({
  action,
  targetId,
  reportId,
  label,
  askReason,
}: {
  action: string;
  targetId: string;
  reportId?: string;
  label: string;
  askReason?: boolean;
}) {
  const community = action === "hide_community" || action === "show_community";
  const [state, dispatch] = useActionState(
    community ? moderateCommunityAction : moderateAction,
    initialFormState,
  );
  const id = useId();
  return (
    <form action={dispatch} className="flex flex-wrap items-end gap-2">
      <input type="hidden" name="action" value={action} />
      {community ? (
        <input type="hidden" name="hide" value={action === "hide_community" ? "1" : "0"} />
      ) : null}
      <input type="hidden" name="targetId" value={targetId} />
      {reportId ? <input type="hidden" name="reportId" value={reportId} /> : null}
      {askReason ? (
        <span className="flex flex-col gap-1">
          <label htmlFor={id} className="text-xs text-muted-foreground">
            Reason (shown to them)
          </label>
          <Input id={id} name="reason" maxLength={500} className="h-9 w-48" />
        </span>
      ) : null}
      <SubmitButton
        size="sm"
        variant={action === "dismiss" ? "ghost" : "outline"}
        pendingLabel="Saving…"
      >
        {label}
      </SubmitButton>
      {state.status === "error" && state.message ? (
        <span role="alert" className="text-xs text-destructive">
          {state.message}
        </span>
      ) : null}
    </form>
  );
}
````

## `src/components/portfolio/portfolio-forms.tsx`

````tsx
"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Flag, LoaderCircle, Star, Upload } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  JOB_STATUSES,
  MAX_FILE_BYTES,
  REPORT_REASONS,
  jobStatusLabel,
  reportReasonLabel,
  visibilityLabel,
  type JobStatus,
  type Visibility,
} from "@/lib/validation/portfolio";
import {
  addItemAction,
  addQualificationAction,
  finishUploadAction,
  leaveReviewAction,
  replyToReviewAction,
  reportAction,
  saveCompanyAction,
  saveContactAction,
  savePortfolioAction,
  sendHireRequestAction,
  startUploadAction,
} from "@/server/actions/portfolio";

function VisibilitySelect({
  id,
  name,
  label,
  value,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
}) {
  return (
    <Field id={id} label={label}>
      {(p) => (
        <Select {...p} name={name} defaultValue={value}>
          {(Object.keys(visibilityLabel) as Visibility[]).map((v) => (
            <option key={v} value={v}>
              {visibilityLabel[v]}
            </option>
          ))}
        </Select>
      )}
    </Field>
  );
}

export function PortfolioSettingsForm({
  initial,
  canPublish,
}: {
  initial: {
    isPublic: boolean;
    headline: string;
    about: string;
    city: string;
    country: string;
    locationVisibility: Visibility;
    jobStatus: JobStatus | null;
    jobStatusVisibility: Visibility;
    qualificationsVisibility: Visibility;
  };
  canPublish: boolean;
}) {
  const [state, action] = useActionState(savePortfolioAction, initialFormState);
  const v = state.values;
  const str = (k: keyof typeof initial) => v?.[k] ?? String(initial[k] ?? "");
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <label
        className={cn(
          "flex items-start gap-3 rounded-xl border p-4",
          canPublish ? "border-border" : "border-dashed border-border opacity-70",
        )}
      >
        <input
          type="checkbox"
          name="isPublic"
          defaultChecked={v ? v.isPublic === "on" : initial.isPublic}
          disabled={!canPublish}
          className="mt-1 size-4 accent-primary"
        />
        <span className="flex flex-col gap-1">
          <span className="font-medium">Show my portfolio to clients</span>
          <span className="text-sm text-muted-foreground">
            {canPublish
              ? "When on, clients can find you in search and open your page. Your email and phone stay hidden until you accept a request."
              : "Portfolios are for adult learner accounts. Yours stays private."}
          </span>
        </span>
      </label>
      <Field
        id="p-headline"
        label="Headline"
        hint="For example: Data analyst, Python and Pandas"
        error={state.fields?.headline}
      >
        {(p) => <Input {...p} name="headline" maxLength={120} defaultValue={str("headline")} />}
      </Field>
      <Field id="p-about" label="About you" error={state.fields?.about}>
        {(p) => (
          <Textarea {...p} name="about" rows={5} maxLength={3000} defaultValue={str("about")} />
        )}
      </Field>

      <fieldset className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Job status</legend>
        <Field id="p-job" label="Current status" error={state.fields?.jobStatus}>
          {(p) => (
            <Select {...p} name="jobStatus" defaultValue={str("jobStatus")}>
              <option value="">Not shown</option>
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {jobStatusLabel[s]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <VisibilitySelect
          id="p-job-vis"
          name="jobStatusVisibility"
          label="Who sees it"
          value={str("jobStatusVisibility")}
        />
      </fieldset>

      <fieldset className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-medium">Location (city and country only)</legend>
        <Field id="p-city" label="City" error={state.fields?.city}>
          {(p) => <Input {...p} name="city" maxLength={60} defaultValue={str("city")} />}
        </Field>
        <Field id="p-country" label="Country" error={state.fields?.country}>
          {(p) => <Input {...p} name="country" maxLength={60} defaultValue={str("country")} />}
        </Field>
        <VisibilitySelect
          id="p-loc-vis"
          name="locationVisibility"
          label="Who sees it"
          value={str("locationVisibility")}
        />
      </fieldset>

      <VisibilitySelect
        id="p-qual-vis"
        name="qualificationsVisibility"
        label="Who sees my qualifications"
        value={str("qualificationsVisibility")}
      />
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save portfolio
      </SubmitButton>
    </form>
  );
}

export function ContactForm({ initial }: { initial: { email: string; phone: string } }) {
  const [state, action] = useActionState(saveContactAction, initialFormState);
  const v = state.values ?? initial;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-email" label="Contact email" error={state.fields?.email}>
          {(p) => (
            <Input {...p} name="email" type="email" autoComplete="email" defaultValue={v.email} />
          )}
        </Field>
        <Field id="c-phone" label="Phone (optional)" error={state.fields?.phone}>
          {(p) => (
            <Input {...p} name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} />
          )}
        </Field>
      </div>
      <SubmitButton className="w-fit" variant="outline" pendingLabel="Saving…">
        Save contact details
      </SubmitButton>
    </form>
  );
}

export function AddItemForm() {
  const [state, dispatch] = useActionState(addItemAction, initialFormState);
  const v = state.status === "error" ? state.values : undefined;
  return (
    <form action={dispatch} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="i-title" label="Project title" error={state.fields?.title}>
        {(p) => <Input {...p} name="title" maxLength={120} defaultValue={v?.title ?? ""} />}
      </Field>
      <Field id="i-desc" label="What you did" error={state.fields?.description}>
        {(p) => (
          <Textarea
            {...p}
            name="description"
            rows={3}
            maxLength={2000}
            defaultValue={v?.description ?? ""}
          />
        )}
      </Field>
      <Field
        id="i-url"
        label="Link (optional)"
        hint="GitHub, a live demo or a write-up"
        error={state.fields?.url}
      >
        {(p) => (
          <Input {...p} name="url" type="url" placeholder="https://" defaultValue={v?.url ?? ""} />
        )}
      </Field>
      <SubmitButton className="w-fit" variant="outline" pendingLabel="Adding…">
        Add project
      </SubmitButton>
    </form>
  );
}

export function AddQualificationForm() {
  const [state, dispatch] = useActionState(addQualificationAction, initialFormState);
  const v = state.status === "error" ? state.values : undefined;
  return (
    <form action={dispatch} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_7rem]">
        <Field id="q-title" label="Qualification" error={state.fields?.title}>
          {(p) => (
            <Input
              {...p}
              name="title"
              maxLength={120}
              placeholder="BSc Statistics"
              defaultValue={v?.title ?? ""}
            />
          )}
        </Field>
        <Field id="q-inst" label="School or issuer" error={state.fields?.institution}>
          {(p) => (
            <Input {...p} name="institution" maxLength={120} defaultValue={v?.institution ?? ""} />
          )}
        </Field>
        <Field id="q-year" label="Year" error={state.fields?.year}>
          {(p) => (
            <Input
              {...p}
              name="year"
              inputMode="numeric"
              maxLength={4}
              defaultValue={v?.year ?? ""}
            />
          )}
        </Field>
      </div>
      <SubmitButton className="w-fit" variant="outline" pendingLabel="Adding…">
        Add qualification
      </SubmitButton>
    </form>
  );
}

/** Uploads one file straight to the private bucket with a one-time link, then lets the server check it. */
export function FileUpload({
  target,
  targetId,
  label,
}: {
  target: "item" | "qualification";
  targetId: string;
  label: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const upload = (file: File) =>
    startTransition(async () => {
      setMessage(null);
      if (file.size > MAX_FILE_BYTES) {
        setMessage({ ok: false, text: "Files can be up to 10 MB." });
        return;
      }
      const start = await startUploadAction({
        target,
        targetId,
        fileName: file.name,
        size: file.size,
        mime: file.type,
      });
      if (!start.ok) {
        setMessage({ ok: false, text: start.message });
        return;
      }
      const { error } = await createSupabaseBrowserClient()
        .storage.from("portfolio")
        .uploadToSignedUrl(start.path, start.token, file, { contentType: file.type });
      if (error) {
        setMessage({ ok: false, text: "The upload failed. Please try again." });
        return;
      }
      const done = await finishUploadAction({
        path: start.path,
        target,
        targetId,
        fileName: file.name,
      });
      setMessage({ ok: done.ok, text: done.message });
      if (done.ok) router.refresh();
    });

  return (
    <div className="flex flex-col gap-1">
      <input
        ref={input}
        type="file"
        accept="application/pdf,image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) upload(file);
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="w-fit"
        disabled={pending}
        onClick={() => input.current?.click()}
        aria-label={label}
      >
        {pending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Upload className="size-4" aria-hidden="true" />
        )}
        {pending ? "Uploading…" : "Attach file"}
      </Button>
      {message ? (
        <p
          role={message.ok ? "status" : "alert"}
          className={cn("text-xs", message.ok ? "text-muted-foreground" : "text-destructive")}
        >
          {message.text}
        </p>
      ) : null}
    </div>
  );
}

export function CompanyForm({ initial }: { initial: { companyName: string; website: string } }) {
  const [state, action] = useActionState(saveCompanyAction, initialFormState);
  const v = state.values ?? initial;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="co-name" label="Company or organisation" error={state.fields?.companyName}>
        {(p) => <Input {...p} name="companyName" maxLength={100} defaultValue={v.companyName} />}
      </Field>
      <Field id="co-web" label="Website (optional)" error={state.fields?.website}>
        {(p) => (
          <Input {...p} name="website" type="url" placeholder="https://" defaultValue={v.website} />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Saving…">
        Save company details
      </SubmitButton>
    </form>
  );
}

export function HireRequestForm({ username, name }: { username: string; name: string }) {
  const [state, action] = useActionState(sendHireRequestAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="username" value={username} />
      <FormMessage state={state} />
      <Field id="h-title" label="What is the work?" error={state.fields?.title}>
        {(p) => (
          <Input
            {...p}
            name="title"
            maxLength={120}
            placeholder="Three-week sales analysis"
            defaultValue={state.values?.title ?? ""}
          />
        )}
      </Field>
      <Field
        id="h-message"
        label={`Message to ${name}`}
        hint="Describe the work, timing and how you would like to talk. No payments happen on this site."
        error={state.fields?.message}
      >
        {(p) => (
          <Textarea
            {...p}
            name="message"
            rows={5}
            maxLength={3000}
            defaultValue={state.values?.message ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Sending…">
        Send hire request
      </SubmitButton>
    </form>
  );
}

export function ReviewForm({ requestId }: { requestId: string }) {
  const [state, action] = useActionState(leaveReviewAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="requestId" value={requestId} />
      <FormMessage state={state} />
      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="flex flex-wrap gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="flex min-h-11 cursor-pointer items-center gap-1 rounded-lg border border-border px-3 text-sm has-checked:border-primary has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
            >
              <input
                type="radio"
                name="rating"
                value={n}
                className="sr-only"
                defaultChecked={state.values?.rating === String(n)}
              />
              <Star className="size-4 fill-current text-warning" aria-hidden="true" />
              {n}
              <span className="sr-only"> out of 5 stars</span>
            </label>
          ))}
        </div>
        {state.fields?.rating ? (
          <p className="text-sm font-medium text-destructive">{state.fields.rating}</p>
        ) : null}
      </fieldset>
      <Field
        id={`r-comment-${requestId}`}
        label="Comment (shown on their portfolio)"
        error={state.fields?.comment}
      >
        {(p) => (
          <Textarea
            {...p}
            name="comment"
            rows={3}
            maxLength={2000}
            defaultValue={state.values?.comment ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" size="sm" pendingLabel="Saving…">
        Post review
      </SubmitButton>
    </form>
  );
}

export function ReplyForm({ reviewId }: { reviewId: string }) {
  const [state, action] = useActionState(replyToReviewAction, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="flex flex-col gap-2" noValidate>
      <input type="hidden" name="reviewId" value={reviewId} />
      <FormMessage state={state} />
      <Field
        id={`reply-${reviewId}`}
        label="Reply once (shown under the review)"
        error={state.fields?.reply}
      >
        {(p) => <Textarea {...p} name="reply" rows={2} maxLength={2000} />}
      </Field>
      <SubmitButton className="w-fit" size="sm" variant="outline" pendingLabel="Posting…">
        Post reply
      </SubmitButton>
    </form>
  );
}

/** A small disclosure with the report form inside. */
export function ReportButton({
  kind,
  targetId,
  label,
}: {
  kind: "profile" | "review" | "request";
  targetId: string;
  label: string;
}) {
  const [state, action] = useActionState(reportAction, initialFormState);
  return (
    <details className="group text-sm">
      <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 rounded-md px-2 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <Flag className="size-3.5" aria-hidden="true" />
        {label}
      </summary>
      {state.status === "success" ? (
        <div className="mt-2">
          <FormMessage state={state} />
        </div>
      ) : (
        <form
          action={action}
          className="mt-2 flex max-w-md flex-col gap-3 rounded-2xl border border-border bg-card p-4"
          noValidate
        >
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="targetId" value={targetId} />
          <FormMessage state={state} />
          <Field id={`rep-reason-${targetId}`} label="Reason">
            {(p) => (
              <Select {...p} name="reason" defaultValue="spam">
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {reportReasonLabel[r]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field
            id={`rep-details-${targetId}`}
            label="Details (optional)"
            error={state.fields?.details}
          >
            {(p) => <Textarea {...p} name="details" rows={2} maxLength={1000} />}
          </Field>
          <SubmitButton size="sm" variant="outline" className="w-fit" pendingLabel="Sending…">
            Send report
          </SubmitButton>
        </form>
      )}
    </details>
  );
}
````

## `src/components/portfolio/stars.tsx`

````tsx
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Read-only 1–5 stars; the text alternative carries the number. */
export function Stars({ value, className }: { value: number; className?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)}>
      <span className="sr-only">{value.toFixed(1)} out of 5 stars</span>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={cn(
            "size-4",
            n <= rounded
              ? "fill-warning text-warning"
              : "fill-transparent text-muted-foreground/40",
          )}
        />
      ))}
    </span>
  );
}
````

## `src/components/premium/premium-forms.tsx`

````tsx
"use client";

import { useActionState, useState, useTransition } from "react";
import { CreditCard, XCircle } from "lucide-react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import {
  cancelSubscriptionAction,
  completeTestCheckoutAction,
  startCheckoutAction,
} from "@/server/actions/premium";

export function ChoosePlanButton({
  plan,
  label,
  primary,
}: {
  plan: "monthly" | "yearly";
  label: string;
  primary?: boolean;
}) {
  const [state, action] = useActionState(startCheckoutAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="plan" value={plan} />
      <SubmitButton
        className="w-full"
        variant={primary ? "default" : "outline"}
        pendingLabel="Opening checkout…"
      >
        {label}
      </SubmitButton>
      {state.status === "error" ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function TestCheckoutButtons({ sessionId }: { sessionId: string }) {
  const [state, action] = useActionState(completeTestCheckoutAction, initialFormState);
  return (
    <div className="flex flex-col gap-3">
      <FormMessage state={state} />
      <form action={action}>
        <input type="hidden" name="sessionId" value={sessionId} />
        <input type="hidden" name="outcome" value="pay" />
        <SubmitButton className="w-full" pendingLabel="Paying…">
          <CreditCard className="size-4" aria-hidden="true" /> Pay with test card
        </SubmitButton>
      </form>
      <form action={action}>
        <input type="hidden" name="sessionId" value={sessionId} />
        <input type="hidden" name="outcome" value="decline" />
        <SubmitButton className="w-full" variant="outline" pendingLabel="Declining…">
          <XCircle className="size-4" aria-hidden="true" /> Decline payment (test)
        </SubmitButton>
      </form>
    </div>
  );
}

export function CancelSubscriptionButton() {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="flex flex-col gap-2">
      {message ? (
        <FormMessage state={{ status: message.ok ? "success" : "error", message: message.text }} />
      ) : null}
      <Button
        type="button"
        variant="outline"
        className="w-fit"
        disabled={pending}
        onClick={() => {
          if (
            !window.confirm("Cancel Premium? You keep it until the end of the period you paid for.")
          )
            return;
          start(async () => {
            const r = await cancelSubscriptionAction();
            setMessage({ ok: r.status === "success", text: r.message ?? "" });
          });
        }}
      >
        {pending ? "Cancelling…" : "Cancel subscription"}
      </Button>
    </div>
  );
}
````

## `src/components/premium/revoke-certificate-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { revokeCertificateAction } from "@/server/actions/premium";

export function RevokeCertificateForm() {
  const [state, action] = useActionState(revokeCertificateAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="rv-code" label="Certificate code" error={state.fields?.code}>
        {(p) => <Input {...p} name="code" placeholder="ABCD-EFGH-JKLM" className="font-mono" />}
      </Field>
      <Field id="rv-reason" label="Reason (shown on the public page)" error={state.fields?.reason}>
        {(p) => <Input {...p} name="reason" maxLength={500} />}
      </Field>
      <SubmitButton variant="outline" className="w-fit" pendingLabel="Revoking…">
        Revoke certificate
      </SubmitButton>
    </form>
  );
}
````

## `src/components/premium/tutor-panel.tsx`

````tsx
"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Lightbulb, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

interface Turn {
  mode: "hint" | "answer";
  text: string;
}

/**
 * AI Tutor Plus. Hints first; a full answer opens after two hints on this
 * task. Every rule is checked again on the server (/api/tutor).
 */
export function TutorPanel({
  contextKind,
  contextId,
  premium,
  getCode,
}: {
  contextKind: "lesson" | "problem";
  contextId: string;
  premium: boolean;
  /** Reads the learner's current code from the editor, when there is one. */
  getCode?: () => string;
}) {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const hints = turns.filter((t) => t.mode === "hint").length;

  if (!premium) {
    return (
      <aside
        aria-labelledby="tutor-title"
        className="flex flex-col gap-3 rounded-xl border border-dashed border-border p-5"
      >
        <h2 id="tutor-title" className="flex items-center gap-2 font-semibold">
          <Sparkles className="size-4 text-primary" aria-hidden="true" /> AI Tutor Plus
        </h2>
        <p className="text-sm text-muted-foreground">
          Stuck? Premium members get step-by-step hints on lessons and problems, then a full
          walkthrough.
        </p>
        <Button asChild variant="outline" size="sm" className="w-fit">
          <Link href="/premium">See Premium</Link>
        </Button>
      </aside>
    );
  }

  const ask = (mode: "hint" | "answer") =>
    start(async () => {
      setError(null);
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contextKind, contextId, mode, question, code: getCode?.() ?? "" }),
      });
      const body = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
      if (!res.ok || !body.text) {
        setError(body.error ?? "The tutor is not available right now.");
        return;
      }
      setTurns((t) => [...t, { mode, text: body.text! }]);
      setQuestion("");
    });

  return (
    <aside
      aria-labelledby="tutor-title"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
    >
      <h2 id="tutor-title" className="flex items-center gap-2 font-semibold">
        <Sparkles className="size-4 text-primary" aria-hidden="true" /> AI Tutor Plus
      </h2>
      {turns.length ? (
        <ol className="flex flex-col gap-2" aria-live="polite">
          {turns.map((t, i) => (
            <li key={i} className="rounded-lg bg-muted px-3 py-2 text-sm whitespace-pre-line">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                {t.mode === "hint" ? "Hint" : "Full walkthrough"}
              </span>
              {t.text}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted-foreground">
          Ask about this task. You get hints first, then a full walkthrough.
        </p>
      )}
      <label htmlFor={`tutor-q-${contextId}`} className="text-sm font-medium">
        Your question (optional)
      </label>
      <Textarea
        id={`tutor-q-${contextId}`}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        rows={2}
        maxLength={1000}
      />
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" disabled={pending} onClick={() => ask("hint")}>
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Lightbulb className="size-4" aria-hidden="true" />
          )}
          Get a hint
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={pending || hints < 2}
          onClick={() => ask("answer")}
        >
          Show full walkthrough
        </Button>
      </div>
      {hints < 2 ? (
        <p className="text-xs text-muted-foreground">
          The full walkthrough opens after two hints on this task.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </aside>
  );
}
````

## `src/components/problems/code-editor.tsx`

````tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Editor, { loader } from "@monaco-editor/react";

type MonacoState = "loading" | "ready" | "failed";

/** Follows the site's light/dark class on <html>. */
function useIsDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  /** Called with Ctrl/Cmd+Enter (Run). */
  onRun?: () => void;
}

/**
 * Monaco code editor. Until Monaco has loaded (or if it cannot load, e.g. on a
 * blocked network) a plain, fully usable text box is shown with the same code.
 */
export function CodeEditor({ value, onChange, label, onRun }: CodeEditorProps) {
  const [state, setState] = useState<MonacoState>("loading");
  const dark = useIsDark();
  // Monaco registers the shortcut once, so it calls the latest onRun through a ref.
  const runRef = useRef(onRun);
  useEffect(() => {
    runRef.current = onRun;
  }, [onRun]);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(
      () => active && setState((s) => (s === "loading" ? "failed" : s)),
      15_000,
    );
    const init = loader.init();
    init.then(() => active && setState("ready")).catch(() => active && setState("failed"));
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  if (state !== "ready") {
    return (
      <div className="flex h-full flex-col">
        <textarea
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              onRun?.();
            } else if (e.key === "Tab" && !e.shiftKey) {
              // Indent with four spaces, like a code editor. (Esc then Tab leaves the box.)
              e.preventDefault();
              const el = e.currentTarget;
              const { selectionStart: start, selectionEnd: end } = el;
              const next = `${value.slice(0, start)}    ${value.slice(end)}`;
              onChange(next);
              requestAnimationFrame(() => el.setSelectionRange(start + 4, start + 4));
            }
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="min-h-0 w-full flex-1 resize-none bg-card p-4 font-mono text-sm leading-6 text-foreground focus-visible:outline-none"
        />
        {state === "failed" ? (
          <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">
            The full editor could not load, so this is a simple text box. Your code works the same.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <Editor
      height="100%"
      language="python"
      theme={dark ? "vs-dark" : "vs"}
      value={value}
      onChange={(v) => onChange(v ?? "")}
      onMount={(editor, monaco) => {
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current?.());
      }}
      options={{
        ariaLabel: label,
        fontSize: 14,
        lineHeight: 22,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        tabSize: 4,
        insertSpaces: true,
        automaticLayout: true,
        padding: { top: 12, bottom: 12 },
        renderLineHighlight: "line",
        wordWrap: "on",
      }}
      loading={null}
    />
  );
}
````

## `src/components/problems/difficulty-badge.tsx`

````tsx
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/server/problems";

const styles: Record<Difficulty, string> = {
  easy: "text-success-foreground bg-success/12",
  medium: "text-warning-foreground bg-warning/15",
  hard: "text-destructive bg-destructive/10",
};
const labels: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[difficulty],
      )}
    >
      {labels[difficulty]}
    </span>
  );
}
````

## `src/components/problems/explanation-panel.tsx`

````tsx
import { BookOpenCheck, Lock } from "lucide-react";
import { Markdown } from "@/components/content/markdown";
import type { Explanation } from "@/server/problems";

/**
 * The "Explanation" tab. The text only arrives from the server after the
 * learner passed the problem, so the locked state has nothing to hide.
 */
export function ExplanationPanel({
  explanation,
  signedIn,
}: {
  explanation: Explanation;
  signedIn: boolean;
}) {
  if (explanation.state === "unlocked") {
    return (
      <div className="flex flex-col gap-4">
        <p className="flex items-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
          <BookOpenCheck className="size-4 shrink-0" aria-hidden="true" />
          You solved this one. Here is a full walkthrough to compare with your own answer.
        </p>
        <Markdown source={explanation.markdown} />
      </div>
    );
  }
  if (explanation.state === "none") {
    return (
      <p className="text-sm text-muted-foreground">
        There is no written explanation for this problem yet.
      </p>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3 px-2 py-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-muted">
        <Lock className="size-5 text-muted-foreground" aria-hidden="true" />
      </span>
      <h2 className="font-semibold">Solve it to unlock the explanation</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {signedIn
          ? "Pass every test with Submit, and a detailed walkthrough appears here: the idea, the steps, how fast it runs, common mistakes and a worked answer."
          : "Sign in and pass every test with Submit, and a detailed walkthrough appears here."}
      </p>
    </div>
  );
}
````

## `src/components/problems/problem-list.tsx`

````tsx
"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { CircleCheck, Search } from "lucide-react";
import { DifficultyBadge } from "@/components/problems/difficulty-badge";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Difficulty } from "@/server/problems";

export interface ProblemRow {
  slug: string;
  title: string;
  summary: string;
  topic: string;
  difficulty: Difficulty;
  isSample: boolean;
  solved: boolean;
}

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
const LABEL: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };
const BAR: Record<Difficulty, string> = {
  easy: "bg-success",
  medium: "bg-warning",
  hard: "bg-destructive",
};

/** Solved count with one bar per difficulty, like a scoreboard. */
function Progress({ rows, signedIn }: { rows: ProblemRow[]; signedIn: boolean }) {
  const solved = rows.filter((r) => r.solved).length;
  return (
    <section
      aria-labelledby="solved-title"
      className="order-first flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:order-none"
    >
      <div>
        <h2 id="solved-title" className="text-sm font-medium text-muted-foreground">
          Solved
        </h2>
        <p className="font-display text-5xl font-bold tabular-nums">
          {solved}
          <span className="font-sans text-lg font-normal text-muted-foreground">
            {" "}
            / {rows.length}
          </span>
        </p>
        {!signedIn ? (
          <p className="mt-1 text-sm text-muted-foreground">Sign in to keep track.</p>
        ) : null}
      </div>
      <ul className="flex flex-col gap-3">
        {DIFFICULTIES.map((d) => {
          const all = rows.filter((r) => r.difficulty === d);
          const done = all.filter((r) => r.solved).length;
          const pct = all.length ? Math.round((100 * done) / all.length) : 0;
          return (
            <li key={d} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{LABEL[d]}</span>
                <span className="text-muted-foreground tabular-nums">
                  {done}/{all.length}
                </span>
              </div>
              <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-border/70">
                <div className={cn("h-full rounded-full", BAR[d])} style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const selectClass =
  "h-10 rounded-full border border-input bg-card px-4 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export function ProblemList({ rows, signedIn }: { rows: ProblemRow[]; signedIn: boolean }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<"" | Difficulty>("");
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState<"" | "solved" | "todo">("");
  const topics = useMemo(() => [...new Set(rows.map((r) => r.topic))].sort(), [rows]);

  const q = query.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (!q || r.title.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q)) &&
      (!difficulty || r.difficulty === difficulty) &&
      (!topic || r.topic === topic) &&
      (!status || (status === "solved" ? r.solved : !r.solved)),
  );
  const filtered = Boolean(q || difficulty || topic || status);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <div role="search" className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-56">
            <label htmlFor={`${id}-q`} className="sr-only">
              Search problems
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id={`${id}-q`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problems"
              className={cn(selectClass, "w-full pl-10")}
            />
          </div>
          <label htmlFor={`${id}-d`} className="sr-only">
            Difficulty
          </label>
          <select
            id={`${id}-d`}
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as "" | Difficulty)}
            className={selectClass}
          >
            <option value="">All levels</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {LABEL[d]}
              </option>
            ))}
          </select>
          <label htmlFor={`${id}-t`} className="sr-only">
            Topic
          </label>
          <select
            id={`${id}-t`}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className={selectClass}
          >
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {signedIn ? (
            <>
              <label htmlFor={`${id}-s`} className="sr-only">
                Status
              </label>
              <select
                id={`${id}-s`}
                value={status}
                onChange={(e) => setStatus(e.target.value as "" | "solved" | "todo")}
                className={selectClass}
              >
                <option value="">Any status</option>
                <option value="todo">To do</option>
                <option value="solved">Solved</option>
              </select>
            </>
          ) : null}
        </div>

        <p aria-live="polite" className="text-sm text-muted-foreground">
          {filtered
            ? `${shown.length} of ${rows.length} problems`
            : `${rows.length} ${rows.length === 1 ? "problem" : "problems"}`}
        </p>

        {shown.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border p-6">
            <p className="font-medium">No problems match these filters.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDifficulty("");
                setTopic("");
                setStatus("");
              }}
              className="m-link py-1 text-sm font-medium text-primary focus-visible:outline-none"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div
              aria-hidden="true"
              className="hidden grid-cols-[4.5rem_minmax(0,1fr)_8rem_5.5rem] gap-4 border-b border-border bg-muted px-5 py-2.5 text-xs font-semibold text-muted-foreground sm:grid"
            >
              <span>Status</span>
              <span>Title</span>
              <span>Topic</span>
              <span className="text-right">Difficulty</span>
            </div>
            <ul className="divide-y divide-border">
              {shown.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/problems/${p.slug}`}
                    className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none sm:grid-cols-[4.5rem_minmax(0,1fr)_8rem_5.5rem]"
                  >
                    <span className="order-3 col-span-2 sm:order-none sm:col-span-1">
                      {p.solved ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-success-foreground">
                          <CircleCheck className="size-4" aria-hidden="true" /> Solved
                        </span>
                      ) : (
                        <span className="sr-only">Not solved yet</span>
                      )}
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold group-hover:text-primary">{p.title}</span>
                        {p.isSample ? <Badge variant="sample">Sample</Badge> : null}
                      </span>
                      <span className="truncate text-sm text-muted-foreground">{p.summary}</span>
                    </span>
                    <span className="hidden text-sm text-muted-foreground sm:block">{p.topic}</span>
                    <span className="justify-self-end">
                      <DifficultyBadge difficulty={p.difficulty} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <Progress rows={rows} signedIn={signedIn} />
    </div>
  );
}
````

## `src/components/problems/problem-workspace.tsx`

````tsx
"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, Play, RotateCcw, Send, Square } from "lucide-react";
import { CodeEditor } from "@/components/problems/code-editor";
import { TutorPanel } from "@/components/premium/tutor-panel";
import { VerdictBadge } from "@/components/problems/status-badge";
import { SampleResult, VerdictResults, type SampleView } from "@/components/problems/test-results";
import { usePythonRunner, type RunOutcome } from "@/components/problems/use-python-runner";
import { Button } from "@/components/ui/button";
import { compareOptionsSchema, valuesMatch, type JsonValue } from "@/lib/grading/values";
import { cn } from "@/lib/utils";
import { submitSolutionAction, type SubmitResult } from "@/server/actions/problems";

export interface WorkspaceProblem {
  slug: string;
  title: string;
  functionName: string;
  starterCode: string;
  samples: { args: JsonValue[]; expected: JsonValue }[];
  compare: unknown;
}

type Panel =
  | { kind: "none" }
  | { kind: "run"; outcome: RunOutcome }
  | { kind: "submit"; result: SubmitResult };

const draftKey = (slug: string) => `problem-draft:${slug}`;

function readDraft(slug: string): string | null {
  try {
    return window.localStorage.getItem(draftKey(slug));
  } catch {
    return null;
  }
}
function writeDraft(slug: string, code: string | null) {
  try {
    if (code === null) window.localStorage.removeItem(draftKey(slug));
    else window.localStorage.setItem(draftKey(slug), code);
  } catch {
    // Private mode or storage blocked: drafts are a convenience only.
  }
}

/** Turns browser run results into per-example views (a preview only: Run awards nothing). */
export function runViews(
  outcome: Extract<RunOutcome, { kind: "results" }>,
  samples: WorkspaceProblem["samples"],
  compare: unknown,
): SampleView[] {
  const opts = compareOptionsSchema.safeParse(compare ?? {});
  const options = opts.success ? opts.data : compareOptionsSchema.parse({});
  return samples.map((s, i) => {
    const r = outcome.results[i];
    const base = { n: i + 1, args: s.args, expected: s.expected, stdout: r?.stdout };
    if (!r) return { ...base, status: "runtime_error", error: "No result." };
    if (r.ok) {
      return {
        ...base,
        actual: r.value,
        status: valuesMatch(s.expected, r.value ?? null, options) ? "passed" : "wrong_answer",
      };
    }
    return {
      ...base,
      status: r.error === "OutputLimit" ? "output_limit" : "runtime_error",
      error: `${r.error ?? "Error"}: ${r.message ?? ""}`.trim(),
    };
  });
}

export function ProblemWorkspace({
  problem,
  canSubmit,
  signInHref,
  description,
  history,
  historyCount,
  explanation,
  explanationUnlocked = false,
  tutor,
}: {
  problem: WorkspaceProblem;
  canSubmit: boolean;
  signInHref: string;
  description: ReactNode;
  history: ReactNode;
  historyCount: number;
  /** Detailed walkthrough; the server only sends it once the learner passed. */
  explanation?: ReactNode;
  explanationUnlocked?: boolean;
  /** AI Tutor Plus for signed-in members (the server checks Premium again). */
  tutor?: { problemId: string; premium: boolean };
}) {
  const router = useRouter();
  const [code, setCode] = useState(problem.starterCode);
  const [tab, setTab] = useState<"description" | "submissions" | "explanation">("description");
  const [panel, setPanel] = useState<Panel>({ kind: "none" });
  const [submitting, startSubmit] = useTransition();
  const runner = usePythonRunner();
  const resultsRef = useRef<HTMLDivElement>(null);
  const ids = useId();

  // Restore an unsent draft for this problem (per browser).
  useEffect(() => {
    const saved = readDraft(problem.slug);
    // Syncing from browser storage after mount (it cannot be read during server render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved !== null && saved !== problem.starterCode) setCode(saved);
  }, [problem.slug, problem.starterCode]);

  const changeCode = useCallback(
    (next: string) => {
      setCode(next);
      writeDraft(problem.slug, next === problem.starterCode ? null : next);
    },
    [problem.slug, problem.starterCode],
  );

  const busy = runner.phase !== "idle" || submitting;

  const onRun = useCallback(async () => {
    if (runner.phase !== "idle" || submitting) return;
    setPanel({ kind: "none" });
    const outcome = await runner.run(
      code,
      problem.functionName,
      problem.samples.map((s) => ({ args: s.args })),
    );
    setPanel({ kind: "run", outcome });
    resultsRef.current?.focus();
  }, [code, problem.functionName, problem.samples, runner, submitting]);

  const onSubmit = () => {
    if (busy) return;
    setPanel({ kind: "none" });
    startSubmit(async () => {
      let result: SubmitResult;
      try {
        result = await submitSolutionAction(problem.slug, code);
      } catch {
        result = {
          status: "error",
          message: "Your code could not be sent. Check your connection and try again.",
        };
      }
      setPanel({ kind: "submit", result });
      resultsRef.current?.focus();
      if (result.status === "graded") router.refresh();
    });
  };

  type TabId = "description" | "submissions" | "explanation";
  const tabs: { id: TabId; label: string }[] = [
    { id: "description", label: "Description" },
    {
      id: "submissions",
      label: historyCount > 0 ? `Submissions (${historyCount})` : "Submissions",
    },
  ];
  if (explanation)
    tabs.push({
      id: "explanation",
      label: explanationUnlocked ? "Explanation" : "Explanation (locked)",
    });

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      {/* Left: statement and history */}
      <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card lg:max-h-[calc(100dvh-7.5rem)]">
        <div
          role="tablist"
          aria-label="Problem"
          className="flex gap-1 border-b border-border bg-muted p-1.5"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              id={`${ids}-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`${ids}-panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={cn(
                "min-h-9 rounded-md px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                tab === t.id
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div
          id={`${ids}-panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`${ids}-tab-${tab}`}
          className="min-w-0 flex-1 overflow-y-auto p-5"
        >
          {tab === "description" ? description : tab === "submissions" ? history : explanation}
        </div>
      </section>

      {/* Right: editor, actions, results */}
      <section aria-label="Code" className="flex min-w-0 flex-col gap-4">
        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between gap-2 border-b border-border bg-muted px-3 py-1.5">
            <span className="flex items-center gap-2 text-sm">
              <span className="font-semibold">Code</span>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                Python 3
              </span>
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => changeCode(problem.starterCode)}
              disabled={busy || code === problem.starterCode}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" /> Reset
            </Button>
          </div>
          <div className="h-[22rem] min-w-0 lg:h-[26rem]">
            <CodeEditor
              value={code}
              onChange={changeCode}
              label={`Code for ${problem.title}`}
              onRun={onRun}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 border-t border-border px-3 py-2.5">
            {runner.phase === "idle" ? (
              <Button type="button" variant="secondary" onClick={onRun} disabled={submitting}>
                <Play className="size-4" aria-hidden="true" /> Run
              </Button>
            ) : (
              <Button type="button" variant="secondary" onClick={runner.stop}>
                <Square className="size-4" aria-hidden="true" /> Stop
              </Button>
            )}
            {canSubmit ? (
              <Button type="button" onClick={onSubmit} disabled={busy}>
                {submitting ? (
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
                {submitting ? "Checking…" : "Submit"}
              </Button>
            ) : (
              <Button asChild>
                <Link href={signInHref}>Sign in to submit</Link>
              </Button>
            )}
            <p className="ml-auto text-xs text-muted-foreground" aria-live="polite">
              {runner.phase === "loading"
                ? "Loading Python in your browser…"
                : runner.phase === "running"
                  ? "Running the examples…"
                  : submitting
                    ? "Checking your code against all tests…"
                    : "Run tries the examples in your browser. Submit checks all tests on our server."}
            </p>
          </div>
        </div>

        <div
          ref={resultsRef}
          tabIndex={-1}
          aria-live="polite"
          className="flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 focus-visible:outline-none"
        >
          <ResultsPanel panel={panel} problem={problem} />
        </div>
        {tutor ? (
          <TutorPanel
            contextKind="problem"
            contextId={tutor.problemId}
            premium={tutor.premium}
            getCode={() => code}
          />
        ) : null}
      </section>
    </div>
  );
}

function ResultsPanel({ panel, problem }: { panel: Panel; problem: WorkspaceProblem }) {
  if (panel.kind === "none") {
    return (
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium">Results</h3>
        <p className="text-sm text-muted-foreground">
          Run your code to see how it does on the examples. When it looks right, Submit it.
        </p>
      </div>
    );
  }
  if (panel.kind === "run") {
    const o = panel.outcome;
    if (o.kind === "timeout" || o.kind === "stopped" || o.kind === "error") {
      const text =
        o.kind === "timeout"
          ? `Your code ran for more than ${o.seconds} seconds, so it was stopped. Look for a loop that never ends.`
          : o.kind === "stopped"
            ? "Stopped. Python will restart on your next run."
            : o.message;
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium">Run</h3>
            <VerdictBadge status={o.kind === "timeout" ? "time_limit" : "runtime_error"} />
          </div>
          <p
            role={o.kind === "stopped" ? undefined : "alert"}
            className="text-sm text-muted-foreground"
          >
            {text}
          </p>
        </div>
      );
    }
    const views = runViews(o, problem.samples, problem.compare);
    const passed = views.filter((v) => v.status === "passed").length;
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-medium">Run on the examples</h3>
          <span className="text-sm text-muted-foreground">
            {passed} of {views.length} match
          </span>
        </div>
        <ul className="flex flex-col gap-3">
          {views.map((v) => (
            <SampleResult key={v.n} r={v} />
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">
          Run is a practice check in your browser and does not count. Submit to be graded.
        </p>
      </div>
    );
  }
  const r = panel.result;
  if (r.status !== "graded" || !r.verdict) {
    return (
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">Submit</h3>
        <p role="alert" className="text-sm text-destructive">
          {r.message ?? "Something went wrong."}
        </p>
      </div>
    );
  }
  const v = r.verdict;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="text-base font-semibold">Submission</h3>
        <VerdictBadge status={v.status} />
        <span className="text-sm text-muted-foreground">
          {v.passed} of {v.total} tests passed
        </span>
      </div>
      {v.status === "accepted" ? (
        <p className="text-sm">
          Every test passed, including the hidden ones. Well done.
          {r.xpAwarded ? (
            <span className="ml-2 font-semibold text-primary">+{r.xpAwarded} XP</span>
          ) : null}
        </p>
      ) : null}
      {r.message ? <p className="text-sm text-muted-foreground">{r.message}</p> : null}
      <VerdictResults results={v.results} />
    </div>
  );
}
````

## `src/components/problems/status-badge.tsx`

````tsx
import { CircleCheck, CircleX, Clock, LoaderCircle, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type SubmissionStatus, type TestStatus } from "@/lib/grading/verdict";

export function VerdictBadge({ status }: { status: SubmissionStatus | TestStatus }) {
  const label = STATUS_LABELS[status];
  if (status === "accepted" || status === "passed") {
    return (
      <Badge variant="success">
        <CircleCheck className="size-3.5" aria-hidden="true" /> {label}
      </Badge>
    );
  }
  if (status === "running") {
    return (
      <Badge variant="secondary">
        <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> {label}
      </Badge>
    );
  }
  if (status === "time_limit" || status === "output_limit") {
    return (
      <Badge variant="warning">
        <Clock className="size-3.5" aria-hidden="true" /> {label}
      </Badge>
    );
  }
  if (status === "internal_error") {
    return (
      <Badge variant="outline">
        <TriangleAlert className="size-3.5" aria-hidden="true" /> {label}
      </Badge>
    );
  }
  return (
    <Badge variant="danger">
      <CircleX className="size-3.5" aria-hidden="true" /> {label}
    </Badge>
  );
}
````

## `src/components/problems/submission-history.tsx`

````tsx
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
````

## `src/components/problems/test-results.tsx`

````tsx
import { Lock } from "lucide-react";
import { VerdictBadge } from "@/components/problems/status-badge";
import { cn } from "@/lib/utils";
import { formatValue, type JsonValue } from "@/lib/grading/values";
import type { PublicTestResult } from "@/lib/grading/verdict";

function Value({
  label,
  value,
  className,
}: {
  label: string;
  value: JsonValue | undefined;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="overflow-x-auto rounded-md bg-muted px-3 py-2 font-mono text-xs whitespace-pre">
        {value === undefined ? "—" : formatValue(value)}
      </dd>
    </div>
  );
}

export interface SampleView {
  n: number;
  status: PublicTestResult["status"];
  args: JsonValue[];
  expected: JsonValue;
  actual?: JsonValue;
  error?: string;
  stdout?: string;
}

/** One visible (sample) test: input, expected, what the code returned. */
export function SampleResult({ r }: { r: SampleView }) {
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">Example {r.n}</span>
        <VerdictBadge status={r.status} />
      </div>
      {/* Each label/value pair is one <div> directly inside <dl>, as HTML requires. */}
      <dl className="grid gap-3 sm:grid-cols-2">
        <Value label="Input" value={r.args} className="sm:col-span-2" />
        <Value label="Expected" value={r.expected} />
        <Value label="Your result" value={r.actual} />
      </dl>
      {r.error ? (
        <pre className="overflow-x-auto rounded-md bg-destructive/10 px-3 py-2 font-mono text-xs whitespace-pre-wrap text-destructive">
          {r.error}
        </pre>
      ) : null}
      {r.stdout ? (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">Printed output</span>
          <pre className="max-h-40 overflow-auto rounded-md bg-muted px-3 py-2 font-mono text-xs">
            {r.stdout}
          </pre>
        </div>
      ) : null}
    </li>
  );
}

/** Full verdict list: samples in detail, hidden tests as pass/fail only. */
export function VerdictResults({ results }: { results: PublicTestResult[] }) {
  const samples = results.filter((r) => r.kind === "sample");
  const hidden = results.filter((r) => r.kind === "hidden");
  return (
    <div className="flex flex-col gap-4">
      {samples.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {samples.map((r) => (
            <SampleResult key={`s${r.n}`} r={r} />
          ))}
        </ul>
      ) : null}
      {hidden.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h4 className="flex items-center gap-1.5 text-sm font-medium">
            <Lock className="size-3.5" aria-hidden="true" /> Hidden tests
          </h4>
          <p className="text-xs text-muted-foreground">
            Hidden tests check cases you cannot see, so their inputs and outputs stay private.
          </p>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {hidden.map((r) => (
              <li
                key={`h${r.n}`}
                className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
              >
                <span>Hidden test {r.n}</span>
                <VerdictBadge status={r.status} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
````

## `src/components/problems/use-python-runner.ts`

````ts
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HARNESS_PY } from "@/generated/grader-files";
import {
  PYODIDE_INDEX_URL,
  RUN_LOAD_TIMEOUT_MS,
  RUN_MAX_STDOUT_CHARS,
  RUN_TIMEOUT_MS,
} from "@/config/runtime";
import type { JsonValue } from "@/lib/grading/values";

export type RunnerPhase = "idle" | "loading" | "running";

export interface BrowserTestResult {
  ok: boolean;
  value?: JsonValue;
  error?: string;
  message?: string;
  stdout: string;
  ms: number;
}

export type RunOutcome =
  | { kind: "results"; results: BrowserTestResult[] }
  | { kind: "timeout"; seconds: number }
  | { kind: "stopped" }
  | { kind: "error"; message: string };

type WorkerMessage =
  | { type: "ready" }
  | { type: "started"; id: number }
  | { type: "results"; id: number; results: BrowserTestResult[] }
  | { type: "error"; id?: number; message: string };

export interface RunnerOptions {
  /** Creates the worker. Overridable in tests. */
  createWorker?: () => Worker;
  runTimeoutMs?: number;
  loadTimeoutMs?: number;
}

const defaultWorker = () => new Worker("/workers/python-run.js");

/**
 * Runs code in Pyodide inside a Web Worker. A run that takes longer than the
 * timeout, or that the learner stops, is ended with worker.terminate(), which
 * stops even an infinite loop. The next run starts a fresh worker.
 */
export function usePythonRunner(options: RunnerOptions = {}) {
  const {
    createWorker = defaultWorker,
    runTimeoutMs = RUN_TIMEOUT_MS,
    loadTimeoutMs = RUN_LOAD_TIMEOUT_MS,
  } = options;
  const [phase, setPhase] = useState<RunnerPhase>("idle");
  const workerRef = useRef<Worker | null>(null);
  const readyRef = useRef<Promise<void> | null>(null);
  const pendingRef = useRef<{ settle: (o: RunOutcome) => void; timer?: number } | null>(null);
  const idRef = useRef(0);

  const kill = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
    readyRef.current = null;
  }, []);

  const finish = useCallback(
    (outcome: RunOutcome, terminate: boolean) => {
      const pending = pendingRef.current;
      if (!pending) return;
      window.clearTimeout(pending.timer);
      pendingRef.current = null;
      if (terminate) kill();
      setPhase("idle");
      pending.settle(outcome);
    },
    [kill],
  );

  useEffect(() => () => kill(), [kill]);

  const ensureWorker = useCallback((): Promise<void> => {
    if (workerRef.current && readyRef.current) return readyRef.current;
    const worker = createWorker();
    workerRef.current = worker;
    readyRef.current = new Promise<void>((resolve, reject) => {
      const onMessage = (event: MessageEvent<WorkerMessage>) => {
        if (event.data.type === "ready") {
          worker.removeEventListener("message", onMessage);
          resolve();
        } else if (event.data.type === "error") {
          worker.removeEventListener("message", onMessage);
          reject(new Error(event.data.message));
        }
      };
      worker.addEventListener("message", onMessage);
      worker.addEventListener("error", () => reject(new Error("Python could not start.")));
    });
    worker.postMessage({ type: "init", indexURL: PYODIDE_INDEX_URL, harness: HARNESS_PY });
    return readyRef.current;
  }, [createWorker]);

  const run = useCallback(
    (code: string, functionName: string, tests: { args: JsonValue[] }[]): Promise<RunOutcome> => {
      if (pendingRef.current) finish({ kind: "stopped" }, true);
      return new Promise<RunOutcome>((settle) => {
        const id = ++idRef.current;
        pendingRef.current = { settle };
        setPhase("loading");
        // Loading Python and packages has its own, longer limit.
        pendingRef.current.timer = window.setTimeout(
          () =>
            finish(
              {
                kind: "error",
                message: "Python took too long to load. Check your connection and try again.",
              },
              true,
            ),
          loadTimeoutMs,
        );

        ensureWorker()
          .then(() => {
            const worker = workerRef.current;
            if (!worker || pendingRef.current?.settle !== settle) return;
            const onMessage = (event: MessageEvent<WorkerMessage>) => {
              const msg = event.data;
              if ("id" in msg && msg.id !== id) return;
              if (msg.type === "started") {
                setPhase("running");
                const pending = pendingRef.current;
                if (!pending) return;
                window.clearTimeout(pending.timer);
                pending.timer = window.setTimeout(
                  () => finish({ kind: "timeout", seconds: runTimeoutMs / 1000 }, true),
                  runTimeoutMs,
                );
              } else if (msg.type === "results") {
                worker.removeEventListener("message", onMessage);
                finish({ kind: "results", results: msg.results }, false);
              } else if (msg.type === "error") {
                worker.removeEventListener("message", onMessage);
                finish({ kind: "error", message: msg.message }, true);
              }
            };
            worker.addEventListener("message", onMessage);
            worker.postMessage({
              type: "run",
              id,
              code,
              functionName,
              tests,
              maxStdout: RUN_MAX_STDOUT_CHARS,
            });
          })
          .catch(() => {
            finish(
              {
                kind: "error",
                message:
                  "Python could not be loaded in your browser. Check your connection and try again.",
              },
              true,
            );
          });
      });
    },
    [ensureWorker, finish, loadTimeoutMs, runTimeoutMs],
  );

  const stop = useCallback(() => finish({ kind: "stopped" }, true), [finish]);

  return { phase, run, stop };
}
````

## `src/components/projects/review-result.tsx`

````tsx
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
                    <span className="tabular-nums">{score?.score ?? "–"}/4</span>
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
````

## `src/components/projects/submit-project-form.tsx`

````tsx
"use client";

import { useActionState } from "react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { submitProjectAction } from "@/server/actions/projects";

export function SubmitProjectForm({
  projectId,
  slug,
  teams,
  teamOnly,
}: {
  projectId: string;
  slug: string;
  /** Teams the learner can submit for (owner or maintainer). Empty for solo projects. */
  teams: { id: string; name: string }[];
  teamOnly: boolean;
}) {
  const [state, action] = useActionState(submitProjectAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="slug" value={slug} />
      <FormMessage state={state} />
      {teamOnly ? (
        <Field
          id="teamId"
          label="Team"
          error={state.fields?.teamId}
          hint="Only the team's owner or a maintainer can submit."
        >
          {(p) => (
            <Select
              {...p}
              name="teamId"
              defaultValue={state.values?.teamId ?? teams[0]?.id ?? ""}
              required
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : (
        <input type="hidden" name="teamId" value="" />
      )}
      <Field id="repoUrl" label="GitHub repository" error={state.fields?.repoUrl}>
        {(p) => (
          <Input
            {...p}
            name="repoUrl"
            type="url"
            inputMode="url"
            placeholder="https://github.com/you/project"
            defaultValue={state.values?.repoUrl ?? ""}
            required
          />
        )}
      </Field>
      <Field id="notes" label="Notes for the mentor (optional)" error={state.fields?.notes}>
        {(p) => <Textarea {...p} name="notes" rows={3} defaultValue={state.values?.notes ?? ""} />}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Submitting…">
        Submit for review
      </SubmitButton>
    </form>
  );
}
````

## `src/components/review/review-form.tsx`

````tsx
"use client";

import { useActionState, useMemo, useState } from "react";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { reviewSubmissionAction } from "@/server/actions/projects";

interface Criterion {
  id: string;
  title: string;
  description: string;
  weight: number;
}

const LEVELS = [
  { score: 0, label: "Missing" },
  { score: 1, label: "Weak" },
  { score: 2, label: "Partly" },
  { score: 3, label: "Good" },
  { score: 4, label: "Excellent" },
];

/** Score each rubric criterion 0-4. The preview mirrors the server rule; the server decides. */
export function ReviewForm({
  submissionId,
  rubric,
  passPercent,
}: {
  submissionId: string;
  rubric: Criterion[];
  passPercent: number;
}) {
  const [state, action] = useActionState(reviewSubmissionAction, initialFormState);
  const [scores, setScores] = useState<Record<string, number>>({});
  const preview = useMemo(() => {
    if (rubric.some((c) => scores[c.id] === undefined)) return null;
    const total = rubric.reduce((n, c) => n + scores[c.id]! * c.weight, 0);
    const max = rubric.reduce((n, c) => n + 4 * c.weight, 0);
    const percent = Math.floor((100 * total) / max);
    const zero = rubric.some((c) => scores[c.id] === 0);
    return { percent, passed: percent >= passPercent && !zero, zero };
  }, [rubric, scores, passPercent]);

  return (
    <form action={action} className="flex flex-col gap-6">
      <input type="hidden" name="submissionId" value={submissionId} />
      <FormMessage state={state} />
      {rubric.map((c, i) => (
        <fieldset
          key={c.id}
          className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
        >
          <legend className="sr-only">{c.title}: score from 0 to 4</legend>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium">
                {i + 1}. {c.title}
              </p>
              <p className="text-sm text-muted-foreground">{c.description}</p>
            </div>
            {c.weight > 1 ? (
              <span className="shrink-0 text-xs text-muted-foreground">×{c.weight}</span>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={`${c.title} score`}>
            {LEVELS.map((l) => {
              const id = `score-${c.id}-${l.score}`;
              const checked = scores[c.id] === l.score;
              return (
                <label
                  key={l.score}
                  htmlFor={id}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    checked
                      ? "border-primary bg-accent text-accent-foreground"
                      : "border-border hover:bg-muted",
                  )}
                >
                  <input
                    id={id}
                    type="radio"
                    name={`score:${c.id}`}
                    value={l.score}
                    required
                    className="sr-only"
                    checked={checked}
                    onChange={() => setScores((s) => ({ ...s, [c.id]: l.score }))}
                  />
                  <span className="font-mono font-semibold">{l.score}</span> {l.label}
                </label>
              );
            })}
          </div>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground">Comment (optional)</span>
            <Textarea name={`comment:${c.id}`} rows={2} maxLength={1000} />
          </label>
        </fieldset>
      ))}
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Overall feedback</span>
        <Textarea name="comments" rows={4} maxLength={4000} />
      </label>
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton pendingLabel="Saving review…">Save review</SubmitButton>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {preview
            ? `${preview.percent}% · ${preview.passed ? "this will pass" : preview.zero ? "a part scored 0, so this will not pass" : `below ${passPercent}%, so this will not pass`}`
            : "Score every part to see the result."}
        </p>
      </div>
    </form>
  );
}
````

## `src/components/states/empty-state.tsx`

````tsx
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {icon ?? <Inbox className="size-5" aria-hidden="true" />}
      </div>
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        {description ? (
          <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
````

## `src/components/states/error-state.tsx`

````tsx
import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export function ErrorState({
  title = "Something went wrong",
  description = "Please try again. If it keeps happening, contact support.",
  action,
  className,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlert className="size-5" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
````

## `src/components/states/loading-state.tsx`

````tsx
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function LoadingState({
  label = "Loading",
  rows = 3,
  className,
}: {
  label?: string;
  rows?: number;
  className?: string;
}) {
  return (
    <div role="status" aria-live="polite" className={cn("space-y-3", className)}>
      <span className="sr-only">{label}…</span>
      <Skeleton className="h-6 w-1/3" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={cn("h-4", i % 2 ? "w-4/5" : "w-full")} />
      ))}
    </div>
  );
}
````

## `src/components/teams/action-button.tsx`

````tsx
"use client";

import { useActionState, type ComponentProps, type ReactNode } from "react";
import { initialFormState, type FormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";

/** A one-click server action (accept, decline, move…) with its error shown next to it. */
export function ActionButton({
  action,
  fields,
  children,
  pendingLabel,
  confirm,
  ...button
}: {
  action: (prev: FormState, data: FormData) => Promise<FormState>;
  fields: Record<string, string>;
  children: ReactNode;
  pendingLabel?: string;
  /** Ask before doing it (for removals). */
  confirm?: string;
} & Omit<ComponentProps<typeof SubmitButton>, "children" | "pendingLabel">) {
  const [state, dispatch] = useActionState(action, initialFormState);
  return (
    <form
      action={dispatch}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className="inline-flex flex-col items-start gap-1"
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <SubmitButton size="sm" variant="outline" pendingLabel={pendingLabel ?? "…"} {...button}>
        {children}
      </SubmitButton>
      {state.status === "error" && state.message ? (
        <span role="alert" className="text-xs text-destructive">
          {state.message}
        </span>
      ) : null}
    </form>
  );
}
````

## `src/components/teams/team-chat.tsx`

````tsx
"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { readPublicEnv } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { sendMessageAction } from "@/server/actions/teams";

interface Message {
  id: number;
  user_id: string | null;
  body: string;
  created_at: string;
}

const time = new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

/**
 * Team chat. New messages arrive live through Supabase Realtime, with a light
 * catch-up every few seconds in case Realtime drops one; the database's RLS
 * decides who receives them (current members only). Messages are plain text
 * (React escapes them) and earn nothing.
 */
export function TeamChat({
  teamId,
  meId,
  names,
  initial,
}: {
  teamId: string;
  meId: string;
  names: Record<string, string>;
  initial: Message[];
}) {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState<"connecting" | "live" | "offline">(() =>
    readPublicEnv().ok ? "connecting" : "offline",
  );
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLOListElement>(null);

  // Kept in id order without duplicates (a message can arrive live and by catch-up).
  const add = (...incoming: Message[]) =>
    setMessages((prev) => {
      const fresh = incoming.filter((m) => !prev.some((x) => x.id === m.id));
      if (!fresh.length) return prev;
      return [...prev, ...fresh].sort((a, b) => a.id - b.id).slice(-200);
    });
  const lastId = useRef(initial.reduce((max, m) => Math.max(max, m.id), 0));
  useEffect(() => {
    lastId.current = messages.reduce((max, m) => Math.max(max, m.id), lastId.current);
  }, [messages]);

  useEffect(() => {
    if (!readPublicEnv().ok) return;
    const supabase = createSupabaseBrowserClient();
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let cancelled = false;
    // Realtime can drop a change right after it wakes up from a quiet spell, so
    // the chat also catches up on anything newer than what it already shows
    // (RLS still decides what this member may read).
    const catchUp = async () => {
      if (cancelled || document.visibilityState === "hidden") return;
      const { data } = await supabase
        .from("team_messages")
        .select("id, user_id, body, created_at")
        .eq("team_id", teamId)
        .gt("id", lastId.current)
        .order("id")
        .limit(50);
      if (!cancelled && data?.length) add(...(data as Message[]));
    };
    const timer = window.setInterval(() => void catchUp(), 5000);
    void (async () => {
      // Realtime checks RLS as the signed-in learner, so it needs their token
      // before subscribing (otherwise it listens as an anonymous visitor and
      // receives nothing).
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) await supabase.realtime.setAuth(data.session.access_token);
      if (cancelled) return;
      channel = supabase
        .channel(`team-chat:${teamId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "team_messages",
            filter: `team_id=eq.${teamId}`,
          },
          (payload) => add(payload.new as Message),
        )
        .subscribe((status) => {
          setLive(
            status === "SUBSCRIBED"
              ? "live"
              : status === "CLOSED" || status === "CHANNEL_ERROR"
                ? "offline"
                : "connecting",
          );
          if (status === "SUBSCRIBED") void catchUp();
        });
    })();
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [teamId]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  const send = () => {
    const body = draft.trim();
    if (!body || pending) return;
    setError(null);
    startTransition(async () => {
      const result = await sendMessageAction(teamId, body);
      if (result.ok) {
        add(result.message);
        setDraft("");
      } else {
        setError(result.error);
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {live === "live"
          ? "Live: new messages appear as they are sent."
          : live === "connecting"
            ? "Connecting…"
            : "Not live. Reload to see new messages."}
      </p>
      <ol
        ref={listRef}
        aria-label="Messages"
        tabIndex={0}
        className="flex max-h-[28rem] min-h-48 flex-col gap-3 overflow-y-auto rounded-lg border border-border bg-background p-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {messages.length === 0 ? (
          <li className="m-auto text-sm text-muted-foreground">
            No messages yet. Say hello to your team.
          </li>
        ) : (
          messages.map((m, i) => {
            const mine = m.user_id === meId;
            const d = new Date(m.created_at);
            const newDay =
              i === 0 || new Date(messages[i - 1]!.created_at).toDateString() !== d.toDateString();
            return (
              <li key={m.id} className="flex flex-col gap-1">
                {newDay ? (
                  <span className="mx-auto text-xs text-muted-foreground">{day.format(d)}</span>
                ) : null}
                <div
                  className={
                    mine
                      ? "ml-auto max-w-[85%] rounded-lg bg-accent px-3 py-2 text-accent-foreground"
                      : "mr-auto max-w-[85%] rounded-lg bg-muted px-3 py-2"
                  }
                >
                  <p className="text-xs font-medium">
                    {m.user_id ? (names[m.user_id] ?? "Former member") : "Deleted account"}{" "}
                    <time dateTime={m.created_at} className="font-normal opacity-70">
                      {time.format(d)}
                    </time>
                  </p>
                  <p className="text-sm break-words whitespace-pre-wrap">{m.body}</p>
                </div>
              </li>
            );
          })
        )}
      </ol>
      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <Textarea
          aria-label="Message"
          value={draft}
          maxLength={2000}
          rows={2}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          className="min-w-0 flex-1 resize-none"
        />
        <Button type="submit" disabled={pending || !draft.trim()}>
          <Send className="size-4" aria-hidden="true" /> Send
        </Button>
      </form>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
````

## `src/components/teams/team-forms.tsx`

````tsx
"use client";

import { useActionState, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Field } from "@/components/forms/field";
import { FormMessage } from "@/components/forms/form-message";
import { initialFormState } from "@/components/forms/form-state";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import {
  addRepoAction,
  addTaskAction,
  createInviteLinkAction,
  createTeamAction,
  inviteByUsernameAction,
  logContributionAction,
} from "@/server/actions/teams";

export function CreateTeamForm() {
  const [state, action] = useActionState(createTeamAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="team-name" label="Team name" error={state.fields?.name}>
        {(p) => (
          <Input
            {...p}
            name="name"
            maxLength={60}
            defaultValue={state.values?.name ?? ""}
            required
          />
        )}
      </Field>
      <Field
        id="team-description"
        label="What will you build? (optional)"
        error={state.fields?.description}
      >
        {(p) => (
          <Textarea
            {...p}
            name="description"
            rows={2}
            maxLength={500}
            defaultValue={state.values?.description ?? ""}
          />
        )}
      </Field>
      <SubmitButton className="w-fit" pendingLabel="Creating…">
        Create team
      </SubmitButton>
    </form>
  );
}

export function InviteForm({ teamId }: { teamId: string }) {
  const [state, action] = useActionState(inviteByUsernameAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="teamId" value={teamId} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field id="invite-username" label="Invite by username" error={state.fields?.username}>
            {(p) => (
              <Input
                {...p}
                name="username"
                placeholder="username"
                autoCapitalize="none"
                autoComplete="off"
              />
            )}
          </Field>
        </div>
        <SubmitButton variant="outline" pendingLabel="Inviting…">
          Send invite
        </SubmitButton>
      </div>
      {state.status === "success" ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function InviteLinkForm({ teamId }: { teamId: string }) {
  const [state, action] = useActionState(createInviteLinkAction, initialFormState);
  const [copied, setCopied] = useState(false);
  const link = state.values?.link;
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="teamId" value={teamId} />
      <FormMessage state={state} />
      {link ? (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            readOnly
            value={link}
            aria-label="Invite link"
            className="min-w-0 flex-1 font-mono text-xs"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}
          >
            {copied ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Copy className="size-4" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy link"}
          </Button>
        </div>
      ) : null}
      <SubmitButton variant="outline" size="sm" className="w-fit" pendingLabel="Creating…">
        {link ? "Make a new link" : "Create invite link"}
      </SubmitButton>
    </form>
  );
}

export function AddTaskForm({
  teamId,
  members,
}: {
  teamId: string;
  members: { id: string; name: string }[];
}) {
  const [state, action] = useActionState(addTaskAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
      <input type="hidden" name="teamId" value={teamId} />
      <div className="min-w-0 flex-1">
        <Field id="task-title" label="New task" error={state.fields?.title}>
          {(p) => (
            <Input {...p} name="title" maxLength={140} defaultValue={state.values?.title ?? ""} />
          )}
        </Field>
      </div>
      <Field id="task-assignee" label="Assign to">
        {(p) => (
          <Select {...p} name="assignee" defaultValue={state.values?.assignee ?? ""}>
            <option value="">Nobody yet</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <SubmitButton pendingLabel="Adding…">Add task</SubmitButton>
      {state.status === "error" && state.message ? <FormMessage state={state} /> : null}
    </form>
  );
}

export function RepoForm({
  teamId,
  projects,
}: {
  teamId: string;
  projects: { id: string; title: string }[];
}) {
  const [state, action] = useActionState(addRepoAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="teamId" value={teamId} />
      <FormMessage state={state} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <Field id="repo-url" label="GitHub repository" error={state.fields?.url}>
            {(p) => (
              <Input
                {...p}
                name="url"
                type="url"
                inputMode="url"
                placeholder="https://github.com/team/project"
                defaultValue={state.values?.url ?? ""}
              />
            )}
          </Field>
        </div>
        <Field id="repo-project" label="For project">
          {(p) => (
            <Select {...p} name="projectId" defaultValue={state.values?.projectId ?? ""}>
              <option value="">Any</option>
              {projects.map((pr) => (
                <option key={pr.id} value={pr.id}>
                  {pr.title}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <SubmitButton variant="outline" pendingLabel="Linking…">
          Link repository
        </SubmitButton>
      </div>
    </form>
  );
}

export function ContributionForm({
  teamId,
  projects,
  hackathons = [],
}: {
  teamId: string;
  projects: { id: string; title: string }[];
  hackathons?: { id: string; title: string }[];
}) {
  const [state, action] = useActionState(logContributionAction, initialFormState);
  const first = projects[0] ? `p:${projects[0].id}` : hackathons[0] ? `h:${hackathons[0].id}` : "";
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <input type="hidden" name="teamId" value={teamId} />
      <FormMessage state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id="contrib-project" label="For" error={state.fields?.projectId}>
          {(p) => (
            <Select {...p} name="target" defaultValue={state.values?.target ?? first}>
              {projects.length ? (
                <optgroup label="Team projects">
                  {projects.map((pr) => (
                    <option key={pr.id} value={`p:${pr.id}`}>
                      {pr.title}
                    </option>
                  ))}
                </optgroup>
              ) : null}
              {hackathons.length ? (
                <optgroup label="Hackathons">
                  {hackathons.map((h) => (
                    <option key={h.id} value={`h:${h.id}`}>
                      {h.title}
                    </option>
                  ))}
                </optgroup>
              ) : null}
            </Select>
          )}
        </Field>
        <Field id="contrib-title" label="What did you do?" error={state.fields?.title}>
          {(p) => (
            <Input {...p} name="title" maxLength={140} defaultValue={state.values?.title ?? ""} />
          )}
        </Field>
      </div>
      <Field
        id="contrib-link"
        label="Link (optional: pull request, commit or repository)"
        error={state.fields?.link}
      >
        {(p) => (
          <Input
            {...p}
            name="link"
            type="url"
            inputMode="url"
            placeholder="https://github.com/team/project/pull/1"
            defaultValue={state.values?.link ?? ""}
          />
        )}
      </Field>
      <Field id="contrib-description" label="Details (optional)" error={state.fields?.description}>
        {(p) => (
          <Textarea
            {...p}
            name="description"
            rows={2}
            defaultValue={state.values?.description ?? ""}
          />
        )}
      </Field>
      <SubmitButton variant="outline" className="w-fit" pendingLabel="Saving…">
        Log contribution
      </SubmitButton>
    </form>
  );
}
````

## `src/components/teams/tier-badge.tsx`

````tsx
import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TeamTier } from "@/server/teams";

const styles: Record<TeamTier, string> = {
  none: "bg-muted text-muted-foreground",
  bronze: "bg-bronze/15 text-bronze",
  silver: "bg-silver/15 text-silver",
  gold: "bg-gold/15 text-gold",
};
const labels: Record<TeamTier, string> = {
  none: "No tier yet",
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
};

export function TierBadge({ tier }: { tier: TeamTier }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[tier],
      )}
    >
      <Shield className="size-3.5" aria-hidden="true" />
      {labels[tier]}
    </span>
  );
}
````

## `src/components/theme/theme-toggle.tsx`

````tsx
"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  parseThemePreference,
  resolveTheme,
  type ThemePreference,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function readPreference(): ThemePreference {
  try {
    return parseThemePreference(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

function subscribe(onChange: () => void) {
  // "storage" fires when another tab changes the theme.
  window.addEventListener("storage", onChange);
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
  };
}

function applyTheme(preference: ThemePreference) {
  const dark = resolveTheme(preference, window.matchMedia(DARK_QUERY).matches) === "dark";
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}

const options: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export function ThemeToggle({ className }: { className?: string }) {
  const preference = useSyncExternalStore(
    subscribe,
    readPreference,
    () => "system" as ThemePreference,
  );

  // Apply when the preference changes (including from another tab), and in
  // "system" mode follow the OS setting live.
  useEffect(() => {
    applyTheme(preference);
    if (preference !== "system") return;
    const media = window.matchMedia(DARK_QUERY);
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference]);

  const choose = useCallback((value: ThemePreference) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, value);
    } catch {
      // Storage can be blocked (private mode). The theme still applies for this page.
    }
    applyTheme(value);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full border border-border bg-muted/60 p-0.5",
        className,
      )}
    >
      {options.map(({ value, label, Icon }) => {
        const selected = preference === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            aria-label={`${label} theme`}
            title={label}
            onClick={() => choose(value)}
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors sm:size-8",
              "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              selected && "bg-background text-foreground shadow-sm",
            )}
          >
            <Icon className="size-4 sm:size-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
````

## `src/components/ui/badge.tsx`

````tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary/10 text-primary",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border text-muted-foreground",
        sample: "border-dashed border-warning/60 bg-warning/10 text-warning-foreground",
        success: "border-transparent bg-success/12 text-success-foreground",
        danger: "border-transparent bg-destructive/10 text-destructive",
        warning: "border-transparent bg-warning/15 text-warning-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
````

## `src/components/ui/button.tsx`

````tsx
import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-150 outline-none hover:-translate-y-px active:translate-y-px active:scale-[.985] motion-reduce:transform-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/95",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline:
          "border border-border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-md px-6",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
````

## `src/components/ui/card.tsx`

````tsx
import * as React from "react";
import { cn } from "@/lib/utils";

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xs",
        className,
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="card-header" className={cn("flex flex-col gap-1.5", className)} {...props} />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="card-title"
      className={cn("text-base leading-snug font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("text-sm", className)} {...props} />;
}

export { Card, CardHeader, CardTitle, CardDescription, CardContent };
````

## `src/components/ui/input.tsx`

````tsx
import * as React from "react";
import { cn } from "@/lib/utils";

const fieldBase =
  "w-full min-w-0 rounded-md border border-input bg-background px-3 text-base shadow-xs transition-[color,box-shadow,border-color] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/30 sm:text-sm";

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input data-slot="input" className={cn(fieldBase, "h-11 py-2", className)} {...props} />;
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldBase, "min-h-28 py-2.5", className)}
      {...props}
    />
  );
}

function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select data-slot="select" className={cn(fieldBase, "h-11 py-2", className)} {...props} />;
}

export { Input, Textarea, Select };
````

## `src/components/ui/skeleton.tsx`

````tsx
import * as React from "react";
import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

export { Skeleton };
````

## `src/config/courses.ts`

````ts
/**
 * The tutorial-style courses shown in the Courses section, in tab order.
 * `slug` is the course slug in the database (see content/tutorials) and `path`
 * the slug of its learning path. `cover` is the banner shown on both cards.
 */
export const tutorialCourses = [
  {
    slug: "python-tutorial",
    path: "python",
    logo: "/logos/python.svg",
    cover: "/covers/python-1280.webp",
    short: "Python",
    accent: "blue",
    blurb: "The language of data science and automation.",
  },
  {
    slug: "numpy-tutorial",
    path: "numpy",
    logo: "/logos/numpy.svg",
    cover: "/covers/numpy-1280.webp",
    short: "NumPy",
    accent: "teal",
    blurb: "Fast maths on whole arrays of numbers.",
  },
  {
    slug: "pandas-tutorial",
    path: "pandas",
    logo: "/logos/pandas.svg",
    cover: "/covers/pandas-1280.webp",
    short: "Pandas",
    accent: "amber",
    blurb: "Load, clean and analyse tables of data.",
  },
  {
    slug: "cpp-tutorial",
    path: "cpp",
    logo: "/logos/cpp.svg",
    cover: "/covers/cpp-1280.webp",
    short: "C++",
    accent: "rose",
    blurb: "A fast, compiled language for systems and games.",
  },
] as const;

export type TutorialCourse = (typeof tutorialCourses)[number];

/**
 * The banner picture for a course slug or a learning-path slug, or undefined
 * when it has none (the card then draws a generated cover instead).
 */
export function coverImageFor(slug: string): string | undefined {
  return tutorialCourses.find((c) => c.slug === slug || c.path === slug)?.cover;
}

export function findTutorialCourse(slug: string): TutorialCourse | undefined {
  return tutorialCourses.find((c) => c.slug === slug);
}
````

## `src/config/photos.ts`

````ts
/**
 * Licensed pictures used on the site, with what each licence requires us to
 * show. All come from Wikimedia Commons; see /credits.
 */
export interface PhotoCredit {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string | null;
  source: string;
}

export const photos = {
  learning: {
    src: "/photos/learning-1280.webp",
    width: 1280,
    height: 854,
    alt: "Two people reading code together on a laptop",
    title: "Wocintech (microsoft) - 61",
    author: "WOCinTech Chat",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    source: "https://commons.wikimedia.org/wiki/File:Wocintech_(microsoft)_-_61_(25926639341).jpg",
  },
  hiring: {
    src: "/photos/hiring-1280.webp",
    width: 1280,
    height: 853,
    alt: "Two developers looking at code on a laptop in a shared office",
    title: "Programmers",
    author: "Lbronn",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Programmers.jpg",
  },
  hackathon: {
    src: "/photos/hackathon-1280.webp",
    width: 1280,
    height: 852,
    alt: "A busy hackathon hall with teams coding at long tables",
    title: "Junction 2015",
    author: "Vmuru",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Junction_2015.jpg",
  },
} satisfies Record<string, PhotoCredit>;

/** Official project logos. Each belongs to its project; shown to name the course. */
export const logoCredits = [
  {
    name: "Python logo",
    owner: "Python Software Foundation",
    license: "Public domain (trademark of the PSF)",
    source: "https://commons.wikimedia.org/wiki/File:Python-logo-notext.svg",
  },
  {
    name: "NumPy logo",
    owner: "NumPy project (Isabela Presedo-Floyd)",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:NumPy_logo_2020.svg",
  },
  {
    name: "pandas logo",
    owner: "pandas project (Marc Garcia)",
    license: "BSD",
    source: "https://commons.wikimedia.org/wiki/File:Pandas_mark.svg",
  },
  {
    name: "C++ logo",
    owner: "Standard C++ Foundation (Jeremy Kratz)",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:ISO_C%2B%2B_Logo.svg",
  },
] as const;
````

## `src/config/runtime.ts`

````ts
/**
 * Where the browser loads Python (Pyodide) for Run. Pinned to one version.
 * Pyodide 314.0.8 = Python 3.14, with NumPy 2.4 and Pandas 3.0 available.
 */
export const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

/** Run (in the browser) stops after this long. Submit has its own server-side limits. */
export const RUN_TIMEOUT_MS = 10_000;
/** First-time Python + package download may take a while on slow connections. */
export const RUN_LOAD_TIMEOUT_MS = 120_000;
/** Printed output shown per test in Run. */
export const RUN_MAX_STDOUT_CHARS = 10_000;
````

## `src/config/site.ts`

````ts
/**
 * Single source of truth for the product name and public site metadata.
 * Rename the product here only.
 */
export const siteConfig = {
  name: "Skilio",
  tagline: "Learn in-demand technical skills by doing.",
  description:
    "Learn data science and other technical skills, solve problems, build verified work and get hired.",
} as const;

export type SiteConfig = typeof siteConfig;
````

## `src/lib/age.ts`

````ts
/** Whole years between a date of birth and a day (both YYYY-MM-DD or Date). */
export function ageInYears(dateOfBirth: string, today: Date = new Date()): number {
  const [y, m, d] = dateOfBirth.split("-").map(Number) as [number, number, number];
  const ty = today.getUTCFullYear();
  const tm = today.getUTCMonth() + 1;
  const td = today.getUTCDate();
  let age = ty - y;
  if (tm < m || (tm === m && td < d)) age -= 1;
  return age;
}

export const MIN_AGE = 13;
export const ADULT_AGE = 18;
````

## `src/lib/content-sync.ts`

````ts
/**
 * Decides what "Import courses" does with one page from the content files,
 * given the page that is already in the database (if any).
 *
 * - "insert":  the page is new.
 * - "replace": the database still holds an earlier version we shipped, so the
 *              new text and quiz replace it (and it moves to its new place).
 * - "move":    the page exists with other text (current, or edited by an admin):
 *              only its chapter and position are updated; the text is kept.
 * - "skip":    the slug belongs to a different page (renamed or made by an admin).
 */
export type SyncAction = "insert" | "replace" | "move" | "skip";

export interface BundledPage {
  id: string;
  bodyMd5: string;
  replaces: string[];
}

export interface ExistingPage {
  id: string;
  bodyMd5: string;
}

export function planPageSync(page: BundledPage, existing: ExistingPage | undefined): SyncAction {
  if (!existing) return "insert";
  if (existing.id !== page.id) return "skip";
  if (existing.bodyMd5 !== page.bodyMd5 && page.replaces.includes(existing.bodyMd5)) {
    return "replace";
  }
  return "move";
}
````

## `src/lib/env.ts`

````ts
import { z } from "zod";

/**
 * Public environment variables. These are inlined into the browser bundle at
 * build time, so they must never contain secrets.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export type EnvResult<T> = { ok: true; env: T } | { ok: false; missing: string[] };

/** Treat empty strings (as in .env.example) as "not set". */
function blankToUndefined(value: string | undefined) {
  return value === undefined || value.trim() === "" ? undefined : value;
}

export function readPublicEnv(
  source: Record<string, string | undefined> = {
    // Each key must be written out in full so Next.js can inline it.
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
): EnvResult<PublicEnv> {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SITE_URL: blankToUndefined(source.NEXT_PUBLIC_SITE_URL),
    NEXT_PUBLIC_SUPABASE_URL: blankToUndefined(source.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: blankToUndefined(
      source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    ),
  });
  if (parsed.success) return { ok: true, env: parsed.data };
  return {
    ok: false,
    missing: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))],
  };
}

export function requirePublicEnv(): PublicEnv {
  const result = readPublicEnv();
  if (!result.ok) {
    throw new Error(
      `Missing or invalid environment variables: ${result.missing.join(", ")}. See .env.example.`,
    );
  }
  return result.env;
}
````

## `src/lib/game.ts`

````ts
/**
 * Game maths for display. The database decides and stores the real values
 * (private.level_for_points, record_streak_day); these mirror them so pages can
 * show progress bars and today's streak state. Tests keep the two in step.
 */

export interface LevelSettings {
  xpPerPoint: number;
  levelFactor: number;
}

export const DEFAULT_LEVEL_SETTINGS: LevelSettings = { xpPerPoint: 10, levelFactor: 5 };

/** Points needed to reach level L: factor × L × (L − 1). */
export function pointsForLevel(level: number, factor = DEFAULT_LEVEL_SETTINGS.levelFactor): number {
  return factor * level * (level - 1);
}

/** Largest L with factor × L × (L − 1) ≤ points (level 1 at 0 points). */
export function levelForPoints(
  points: number,
  factor = DEFAULT_LEVEL_SETTINGS.levelFactor,
): number {
  if (!(points > 0) || !(factor > 0)) return 1;
  let level = Math.floor((1 + Math.sqrt(1 + (4 * points) / factor)) / 2);
  while (pointsForLevel(level, factor) > points) level -= 1;
  while (pointsForLevel(level + 1, factor) <= points) level += 1;
  return Math.max(level, 1);
}

export interface LevelProgress {
  xp: number;
  points: number;
  level: number;
  /** Points at the start of this level and at the next one. */
  levelStart: number;
  nextLevelAt: number;
  /** 0–100, share of the way from this level to the next. */
  percent: number;
}

export function levelProgress(
  xp: number,
  settings: LevelSettings = DEFAULT_LEVEL_SETTINGS,
): LevelProgress {
  const safeXp = Math.max(0, Math.floor(xp));
  const points = Math.floor(safeXp / settings.xpPerPoint);
  const level = levelForPoints(points, settings.levelFactor);
  const levelStart = pointsForLevel(level, settings.levelFactor);
  const nextLevelAt = pointsForLevel(level + 1, settings.levelFactor);
  const percent = Math.min(
    100,
    Math.floor((100 * (points - levelStart)) / (nextLevelAt - levelStart)),
  );
  return { xp: safeXp, points, level, levelStart, nextLevelAt, percent };
}

/** The calendar date (YYYY-MM-DD) at `at` in an IANA time zone. */
export function localDate(at: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Whole days from date a to date b (both YYYY-MM-DD). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

export type StreakState =
  | { kind: "none" }
  | { kind: "done-today"; streak: number }
  | { kind: "keep-going"; streak: number }
  | { kind: "frozen"; streak: number; freezesNeeded: number }
  | { kind: "broken"; longest: number };

/**
 * What the streak looks like today, before the learner does anything.
 * Missed days are only charged to freezes when the learner next comes back
 * (that is when the database records them), so this is a preview of that.
 */
export function streakState(
  stats: {
    currentStreak: number;
    longestStreak: number;
    freezes: number;
    lastCountedLocalDate: string | null;
  },
  today: string,
): StreakState {
  if (!stats.lastCountedLocalDate || stats.currentStreak === 0) return { kind: "none" };
  const gap = daysBetween(stats.lastCountedLocalDate, today);
  if (gap <= 0) return { kind: "done-today", streak: stats.currentStreak };
  if (gap === 1) return { kind: "keep-going", streak: stats.currentStreak };
  const missed = gap - 1;
  if (missed <= stats.freezes)
    return { kind: "frozen", streak: stats.currentStreak, freezesNeeded: missed };
  return { kind: "broken", longest: stats.longestStreak };
}

/** The date `days` after a YYYY-MM-DD date (negative goes back). */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

export interface StreakDay {
  date: string;
  /** Short weekday name, e.g. "Mon". */
  label: string;
  /** Part of the current streak (counted, or covered by a freeze). */
  done: boolean;
  isToday: boolean;
}

/**
 * The last seven days ending today, marking the ones inside the current
 * streak. A broken streak (more missed days than freezes) marks none.
 */
export function streakWeek(
  stats: { currentStreak: number; lastCountedLocalDate: string | null },
  today: string,
  state: StreakState,
): StreakDay[] {
  const alive =
    state.kind === "done-today" || state.kind === "keep-going" || state.kind === "frozen";
  const last = stats.lastCountedLocalDate;
  const first = alive && last ? addDays(last, -(stats.currentStreak - 1)) : null;
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    const label = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" }).format(
      new Date(`${date}T00:00:00Z`),
    );
    const done = first !== null && last !== null && date >= first && date <= last;
    return { date, label, done, isToday: date === today };
  });
}

/** XP earned on each local day for the `days` days ending today (oldest first). */
export function dailyXp(
  entries: { amount: number; created_at: string }[],
  timeZone: string,
  today: string,
  days: number,
): { date: string; xp: number }[] {
  const totals = new Map<string, number>();
  for (const e of entries) {
    const d = localDate(new Date(e.created_at), timeZone);
    totals.set(d, (totals.get(d) ?? 0) + e.amount);
  }
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - (days - 1));
    return { date, xp: totals.get(date) ?? 0 };
  });
}
````

## `src/lib/grading/values.ts`

````ts
/**
 * Values that pass between the app and Python, and how two of them are compared.
 * Used on the server (Submit, the real verdict) and in the browser (Run, a preview).
 *
 * Python values are encoded by grader/harness.py:
 *   NaN/inf     -> {"__float__": "nan" | "inf" | "-inf"}
 *   set         -> {"__set__": [...]} (sorted)
 *   DataFrame   -> {"__dataframe__": {columns, index, data}}
 *   Series      -> {"__series__": {index, data}}
 */
import { z } from "zod";

export type JsonValue =
  null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

export const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.null(),
    z.boolean(),
    z.number(),
    z.string(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
);

export const compareOptionsSchema = z
  .object({
    /** Absolute and relative tolerance for floats. */
    float_tolerance: z.number().min(0).max(1).default(1e-6),
    /** Ignore the row index of DataFrames (compare columns and rows only). */
    ignore_index: z.boolean().default(false),
  })
  .strict();
export type CompareOptions = z.infer<typeof compareOptionsSchema>;

function isObject(v: JsonValue): v is { [key: string]: JsonValue } {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function floatOf(v: JsonValue): number | null {
  if (typeof v === "number") return v;
  if (isObject(v) && Object.keys(v).length === 1 && typeof v.__float__ === "string") {
    if (v.__float__ === "nan") return Number.NaN;
    if (v.__float__ === "inf") return Number.POSITIVE_INFINITY;
    if (v.__float__ === "-inf") return Number.NEGATIVE_INFINITY;
  }
  return null;
}

function numbersMatch(a: number, b: number, tol: number) {
  if (Number.isNaN(a) || Number.isNaN(b)) return Number.isNaN(a) && Number.isNaN(b);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
  // Whole numbers must match exactly; tolerance is only for decimals.
  if (Number.isInteger(a) && Number.isInteger(b)) return a === b;
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}

function arraysMatch(a: JsonValue[], b: JsonValue[], opts: CompareOptions): boolean {
  return a.length === b.length && a.every((x, i) => valuesMatch(x, b[i]!, opts));
}

function field(o: JsonValue, key: string): JsonValue | undefined {
  return isObject(o) ? o[key] : undefined;
}

/** True when the learner's value (actual) equals the expected value. */
export function valuesMatch(
  expected: JsonValue,
  actual: JsonValue,
  opts: CompareOptions = compareOptionsSchema.parse({}),
): boolean {
  const fe = floatOf(expected);
  const fa = floatOf(actual);
  if (fe !== null || fa !== null) {
    return fe !== null && fa !== null && numbersMatch(fe, fa, opts.float_tolerance);
  }
  if (expected === null || typeof expected !== "object") return expected === actual;
  if (Array.isArray(expected)) return Array.isArray(actual) && arraysMatch(expected, actual, opts);
  if (!isObject(actual)) return false;

  if ("__dataframe__" in expected) {
    const e = field(expected, "__dataframe__");
    const a = field(actual, "__dataframe__");
    if (!isObject(e!) || a === undefined || !isObject(a)) return false;
    const cols = valuesMatch(e.columns ?? [], a.columns ?? null, opts);
    const data = valuesMatch(e.data ?? [], a.data ?? null, opts);
    const index = opts.ignore_index || valuesMatch(e.index ?? [], a.index ?? null, opts);
    return cols && data && index;
  }
  if ("__series__" in expected) {
    const e = field(expected, "__series__");
    const a = field(actual, "__series__");
    if (!isObject(e!) || a === undefined || !isObject(a)) return false;
    const data = valuesMatch(e.data ?? [], a.data ?? null, opts);
    const index = opts.ignore_index || valuesMatch(e.index ?? [], a.index ?? null, opts);
    return data && index;
  }
  const keys = Object.keys(expected);
  if (keys.length !== Object.keys(actual).length) return false;
  return keys.every((k) => k in actual && valuesMatch(expected[k]!, actual[k]!, opts));
}

/** A short, readable Python-like rendering for the results panel. */
export function formatValue(v: JsonValue, max = 600): string {
  const text = render(v);
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

function render(v: JsonValue): string {
  if (typeof v === "number") return String(v).replace("Infinity", "inf");
  const f = floatOf(v);
  if (f !== null) return Number.isNaN(f) ? "nan" : String(f).replace("Infinity", "inf");
  if (v === null) return "None";
  if (typeof v === "boolean") return v ? "True" : "False";
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(render).join(", ")}]`;
  if ("__set__" in v && Array.isArray(v.__set__)) return `{${v.__set__.map(render).join(", ")}}`;
  if ("__dataframe__" in v && isObject(v.__dataframe__)) {
    const d = v.__dataframe__;
    const cols = Array.isArray(d.columns) ? d.columns.map(render).join(" | ") : "";
    const rows = Array.isArray(d.data)
      ? d.data.map((r) => (Array.isArray(r) ? r.map(render).join(" | ") : render(r)))
      : [];
    return `DataFrame\n${cols}\n${rows.join("\n")}`;
  }
  if ("__series__" in v && isObject(v.__series__)) {
    const s = v.__series__;
    const idx = Array.isArray(s.index) ? s.index : [];
    const data = Array.isArray(s.data) ? s.data : [];
    return `Series\n${data.map((x, i) => `${render(idx[i] ?? i)}: ${render(x)}`).join("\n")}`;
  }
  return `{${Object.entries(v)
    .map(([k, x]) => `${JSON.stringify(k)}: ${render(x)}`)
    .join(", ")}}`;
}
````

## `src/lib/grading/verdict.ts`

````ts
import type { JsonValue } from "@/lib/grading/values";

export const SUBMISSION_STATUSES = [
  "running",
  "accepted",
  "wrong_answer",
  "runtime_error",
  "time_limit",
  "output_limit",
  "internal_error",
] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export type TestStatus =
  "passed" | "wrong_answer" | "runtime_error" | "time_limit" | "output_limit";

/**
 * What a learner may see about one test. Sample tests show everything; hidden
 * tests show only their number and status word (no inputs, outputs or errors,
 * which could leak the hidden data).
 */
export type PublicTestResult =
  | {
      kind: "sample";
      n: number;
      status: TestStatus;
      args: JsonValue[];
      expected: JsonValue;
      actual?: JsonValue;
      error?: string;
    }
  | { kind: "hidden"; n: number; status: TestStatus };

export const STATUS_LABELS: Record<SubmissionStatus | TestStatus, string> = {
  running: "Checking",
  accepted: "Accepted",
  passed: "Passed",
  wrong_answer: "Wrong answer",
  runtime_error: "Error",
  time_limit: "Time limit",
  output_limit: "Output limit",
  internal_error: "Not graded",
};

/** The first failing test decides the overall status. */
export function overallStatus(statuses: TestStatus[]): SubmissionStatus {
  const failed = statuses.find((s) => s !== "passed");
  return failed ?? "accepted";
}
````

## `src/lib/livekit-call.ts`

````ts
/**
 * Browser side of a LiveKit call: joins the call's room, sends this person's
 * camera and microphone, and hands back the other person's audio and video
 * as one MediaStream (the call screen plays it like a direct call's stream).
 * livekit-client is loaded only when a call starts.
 */

export type LiveKitCallState = "live" | "reconnecting" | "peer-left" | "lost";

export interface LiveKitCall {
  leave: () => void;
}

export async function joinLiveKitCall(opts: {
  url: string;
  token: string;
  media: MediaStream;
  onRemoteStream: (stream: MediaStream | null) => void;
  onState: (state: LiveKitCallState) => void;
}): Promise<LiveKitCall> {
  const { Room, RoomEvent, Track } = await import("livekit-client");
  const room = new Room({ adaptiveStream: true, dynacast: true });
  let left = false;
  const remote = new Map<string, MediaStreamTrack>();
  const publish = () =>
    opts.onRemoteStream(remote.size ? new MediaStream([...remote.values()]) : null);

  room
    .on(RoomEvent.TrackSubscribed, (track) => {
      remote.set(track.sid ?? track.mediaStreamTrack.id, track.mediaStreamTrack);
      publish();
      opts.onState("live");
    })
    .on(RoomEvent.TrackUnsubscribed, (track) => {
      remote.delete(track.sid ?? track.mediaStreamTrack.id);
      publish();
    })
    .on(RoomEvent.ParticipantDisconnected, () => {
      remote.clear();
      publish();
      if (!left) opts.onState("peer-left");
    })
    .on(RoomEvent.Reconnecting, () => {
      if (!left) opts.onState("reconnecting");
    })
    .on(RoomEvent.Reconnected, () => {
      if (!left && remote.size) opts.onState("live");
    })
    .on(RoomEvent.Disconnected, () => {
      if (!left) opts.onState("lost");
    });

  const leave = () => {
    left = true;
    void room.disconnect();
  };

  try {
    await room.connect(opts.url, opts.token);
    for (const track of opts.media.getTracks()) {
      await room.localParticipant.publishTrack(track, {
        source: track.kind === "video" ? Track.Source.Camera : Track.Source.Microphone,
      });
    }
  } catch (error) {
    leave();
    throw error;
  }
  return { leave };
}
````

## `src/lib/payments/webhook.ts`

````ts
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/**
 * Payment webhook signatures and the provider-neutral event format.
 * Header: `t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<raw body>">`.
 * Server use only (the secret never reaches the browser).
 */

export const SIGNATURE_TOLERANCE_SECONDS = 300;

export function signPayload(rawBody: string, secret: string, timestamp: number): string {
  const mac = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  return `t=${timestamp},v1=${mac}`;
}

export type SignatureCheck =
  { ok: true } | { ok: false; reason: "missing" | "malformed" | "too_old" | "mismatch" };

export function verifySignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): SignatureCheck {
  if (!header) return { ok: false, reason: "missing" };
  const parts = Object.fromEntries(
    header.split(",").map((p) => {
      const i = p.indexOf("=");
      return i > 0 ? [p.slice(0, i).trim(), p.slice(i + 1).trim()] : ["", ""];
    }),
  );
  const t = Number(parts.t);
  const v1 = parts.v1 ?? "";
  if (!Number.isInteger(t) || !/^[0-9a-f]{64}$/.test(v1)) return { ok: false, reason: "malformed" };
  // Old signatures are refused so a captured request cannot be replayed later.
  if (Math.abs(nowSeconds - t) > SIGNATURE_TOLERANCE_SECONDS)
    return { ok: false, reason: "too_old" };
  const expected = createHmac("sha256", secret).update(`${t}.${rawBody}`).digest();
  const given = Buffer.from(v1, "hex");
  if (given.length !== expected.length || !timingSafeEqual(given, expected))
    return { ok: false, reason: "mismatch" };
  return { ok: true };
}

export const PAYMENT_EVENT_TYPES = [
  "checkout.completed",
  "checkout.failed",
  "subscription.renewed",
  "payment.failed",
  "subscription.canceled",
  "subscription.resumed",
  "subscription.expired",
] as const;

const id = z.string().regex(/^[A-Za-z0-9_-]{1,200}$/);

export const paymentEventSchema = z.object({
  id,
  type: z.string().min(1).max(60),
  occurred_at: z.iso.datetime({ offset: true }),
  data: z
    .object({
      session_id: id.optional(),
      subscription_id: id.optional(),
      customer_id: id.optional(),
      period_end: z.iso.datetime({ offset: true }).optional(),
    })
    .strict(),
});
export type PaymentEvent = z.infer<typeof paymentEventSchema>;

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}
````

## `src/lib/redirect.ts`

````ts
/**
 * Only allow same-site relative paths after sign-in, so a link like
 * /sign-in?next=https://evil.example cannot send users elsewhere.
 */
export function safeNextPath(next: unknown, fallback = "/dashboard"): string {
  if (typeof next !== "string" || next.length === 0 || next.length > 512) return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f]/.test(next)) return fallback;
  try {
    const url = new URL(next, "http://local.invalid");
    if (url.origin !== "http://local.invalid") return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
````

## `src/lib/supabase/client.ts`

````ts
"use client";

import { createBrowserClient } from "@supabase/ssr";
import { requirePublicEnv } from "@/lib/env";

/** Supabase client for Client Components. Uses the publishable key only. */
export function createSupabaseBrowserClient() {
  const env = requirePublicEnv();
  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
````

## `src/lib/theme.ts`

````ts
export const THEME_STORAGE_KEY = "skilio-theme";
export const THEME_CHANGE_EVENT = "skilio-theme-change";

export const themePreferences = ["light", "dark", "system"] as const;
export type ThemePreference = (typeof themePreferences)[number];
export type ResolvedTheme = "light" | "dark";

export function parseThemePreference(raw: unknown): ThemePreference {
  return themePreferences.includes(raw as ThemePreference) ? (raw as ThemePreference) : "system";
}

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === "system") return systemPrefersDark ? "dark" : "light";
  return preference;
}

/**
 * Runs inline in <head> before first paint so the page never flashes the
 * wrong theme. Kept tiny and dependency-free on purpose.
 */
export const themeInitScript = `(function(){try{var p=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(p!=="light"&&p!=="dark")p="system";var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
````

## `src/lib/timezones.ts`

````ts
/** IANA time zone names supported by this runtime (plus UTC). */
export function supportedTimeZones(): string[] {
  const zones = Intl.supportedValuesOf("timeZone");
  return zones.includes("UTC") ? zones : ["UTC", ...zones];
}

export function isValidTimeZone(value: string): boolean {
  if (value === "UTC") return true;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return supportedTimeZones().includes(value);
  } catch {
    return false;
  }
}

/** Days a user must wait between time zone changes (anti streak-farming). */
export const TIMEZONE_CHANGE_COOLDOWN_DAYS = 30;

/** The first day (YYYY-MM-DD, UTC) a new change is allowed, or null if allowed now. */
export function nextTimezoneChangeDate(
  changedAt: string | null,
  now: Date = new Date(),
  cooldownDays: number = TIMEZONE_CHANGE_COOLDOWN_DAYS,
): string | null {
  if (!changedAt) return null;
  const next = new Date(new Date(changedAt).getTime() + cooldownDays * 86_400_000);
  return next.getTime() > now.getTime() ? next.toISOString().slice(0, 10) : null;
}

/** Minutes the time zone is ahead of UTC at a given instant (e.g. +330 for India). */
export function timeZoneOffsetMinutes(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / 60000);
}

/**
 * "2026-12-01T10:00" as clock time in a time zone → the exact instant.
 * Returns null for malformed input. Handles daylight-saving changes.
 */
export function zonedLocalToUtc(local: string, timeZone: string): Date | null {
  const m = local.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!m) return null;
  const naive = Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!, +m[4]!, +m[5]!);
  let guess = naive - timeZoneOffsetMinutes(new Date(naive), timeZone) * 60000;
  guess = naive - timeZoneOffsetMinutes(new Date(guess), timeZone) * 60000;
  return new Date(guess);
}

/** The instant shown as "YYYY-MM-DDTHH:mm" clock time in a time zone (for datetime-local inputs). */
export function utcToZonedLocal(at: Date, timeZone: string): string {
  const shifted = new Date(at.getTime() + timeZoneOffsetMinutes(at, timeZone) * 60000);
  return shifted.toISOString().slice(0, 16);
}
````

## `src/lib/utils.ts`

````ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind class names, resolving conflicts (shadcn/ui convention). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
````

## `src/lib/validation/auth.ts`

````ts
import { z } from "zod";
import { ADULT_AGE, MIN_AGE, ageInYears } from "@/lib/age";
import { isValidTimeZone } from "@/lib/timezones";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Email is too long.")
  .pipe(z.email("Enter a valid email address."));

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use at most 72 characters.")
  .regex(/[a-zA-Z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.");

export const signUpSchema = z.object({ email: emailSchema, password: passwordSchema });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.").max(72),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "The passwords do not match.",
  });

export const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "root",
  "support",
  "help",
  "staff",
  "mentor",
  "judge",
  "moderator",
  "system",
  "security",
  "api",
  "auth",
  "settings",
  "dashboard",
  "skilio",
]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Use at least 3 characters.")
  .max(30, "Use at most 30 characters.")
  .regex(/^[a-z0-9_]+$/, "Use only letters, numbers and underscores.")
  .refine((v) => !RESERVED_USERNAMES.has(v), "This username is reserved.");

export const displayNameSchema = z
  .string()
  .trim()
  .max(60, "Use at most 60 characters.")
  .transform((v) => (v === "" ? null : v));

export const timezoneSchema = z
  .string()
  .trim()
  .refine(isValidTimeZone, "Choose a time zone from the list.");

const dateOfBirthSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth.")
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v) && v > "1900-01-01";
  }, "Enter a real date.")
  .refine((v) => ageInYears(v) >= 0, "That date is in the future.");

export const onboardingSchema = z
  .object({
    username: usernameSchema,
    displayName: displayNameSchema,
    dateOfBirth: dateOfBirthSchema,
    timezone: timezoneSchema,
    accountType: z.enum(["learner", "client"], "Choose how you will use the platform."),
  })
  .refine((v) => v.accountType !== "client" || ageInYears(v.dateOfBirth) >= ADULT_AGE, {
    path: ["accountType"],
    message: "Client accounts are for people aged 18 or over.",
  });

/** Under the minimum age: handled separately so no data is stored. */
export function isUnderMinimumAge(dateOfBirth: string, today = new Date()): boolean {
  return ageInYears(dateOfBirth, today) < MIN_AGE;
}

export const profileSchema = z.object({
  displayName: displayNameSchema,
  bio: z
    .string()
    .trim()
    .max(500, "Use at most 500 characters.")
    .transform((v) => (v === "" ? null : v)),
});

export const privacySchema = z.object({
  leaderboardVisible: z.boolean(),
});

export const roleSchema = z.enum(["mentor", "judge", "admin"]);
export type AppRole = z.infer<typeof roleSchema>;

export const setRoleSchema = z.object({
  userId: z.uuid(),
  role: roleSchema,
  grant: z.enum(["true", "false"]).transform((v) => v === "true"),
});

/** Turn Zod issues into { field: firstMessage } for forms. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
````

## `src/lib/validation/community.ts`

````ts
import { z } from "zod";
import { sniffFileType } from "@/lib/validation/portfolio";

const text = (max: number, message: string) => z.string().trim().max(max, message);

export const communitySettingsSchema = z.object({
  isListed: z.boolean(),
  headline: text(120, "Use 120 characters or fewer."),
  openToCollaborate: z.boolean(),
  collaborateNote: text(300, "Use 300 characters or fewer."),
});

export const connectionNoteSchema = text(300, "Use 300 characters or fewer.");

export const messageSchema = z
  .string()
  .trim()
  .min(1, "Write a message.")
  .max(2000, "Messages can be up to 2,000 characters.");

export const communitySearchSchema = z.object({
  q: text(80, "Too long.").optional(),
  skill: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .optional(),
  skillLevel: z.coerce.number().int().min(1).max(100).optional(),
  level: z.coerce.number().int().min(1).max(1000).optional(),
  verified: z.literal("1").optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  open: z.literal("1").optional(),
  page: z.coerce.number().int().min(1).max(50).optional(),
});

// Profile pictures: PNG, JPG or WebP up to 2 MB, checked by their bytes.
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;
export type AvatarMime = keyof typeof AVATAR_TYPES;

export function checkAvatar(
  bytes: Uint8Array,
  size: number,
): { ok: true; mime: AvatarMime } | { ok: false; message: string } {
  if (size <= 0) return { ok: false, message: "Choose a picture." };
  if (size > MAX_AVATAR_BYTES) return { ok: false, message: "Pictures can be up to 2 MB." };
  const mime = sniffFileType(bytes);
  if (mime === "image/png" || mime === "image/jpeg" || mime === "image/webp")
    return { ok: true, mime };
  return { ok: false, message: "Use a PNG, JPG or WebP picture." };
}

/** Up to two initials for a picture placeholder. */
export function initials(name: string): string {
  const parts = name
    .replace(/[_\-.]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const second = parts.length > 1 ? parts[parts.length - 1]![0] : "";
  return (first + (second ?? "")).toUpperCase();
}
````

## `src/lib/validation/content.ts`

````ts
import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter a short web address.")
  .max(80, "Use at most 80 characters.")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");

const titleSchema = z
  .string()
  .trim()
  .min(1, "Enter a title.")
  .max(120, "Use at most 120 characters.");
const summarySchema = z.string().trim().max(500, "Use at most 500 characters.");

export const statusSchema = z.enum(["draft", "published"]);
export type ContentStatus = z.infer<typeof statusSchema>;

export const pathSchema = z.object({
  title: titleSchema,
  slug: slugSchema,
  summary: summarySchema,
});
export const courseSchema = z.object({
  pathId: z.uuid(),
  title: titleSchema,
  slug: slugSchema,
  summary: summarySchema,
});
export const moduleSchema = z.object({ courseId: z.uuid(), title: titleSchema });

export const lessonSchema = z.object({
  title: titleSchema,
  slug: slugSchema,
  summary: z.string().trim().max(300, "Use at most 300 characters."),
  bodyMd: z.string().max(50_000, "The lesson is too long (50,000 characters at most)."),
  estimatedMinutes: z.coerce.number().int().min(1).max(240),
});

export const newLessonSchema = z.object({
  moduleId: z.uuid(),
  title: titleSchema,
  slug: slugSchema,
});

export const OPTION_IDS = ["a", "b", "c", "d", "e", "f"] as const;

export const questionSchema = z
  .object({
    prompt: z.string().trim().min(1, "Enter the question.").max(1000),
    kind: z.enum(["single", "multiple"]),
    options: z
      .array(z.string().trim().max(300))
      .length(OPTION_IDS.length)
      .transform((texts) =>
        texts.map((text, i) => ({ id: OPTION_IDS[i]!, text })).filter((o) => o.text.length > 0),
      ),
    correct: z.array(z.enum(OPTION_IDS)),
    explanation: z.string().trim().max(2000),
  })
  .superRefine((v, ctx) => {
    if (v.options.length < 2) {
      ctx.addIssue({ code: "custom", path: ["options"], message: "Give at least two options." });
    }
    const ids = new Set(v.options.map((o) => o.id));
    const correct = v.correct.filter((c) => ids.has(c));
    if (correct.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["correct"],
        message: "Mark at least one filled-in option as correct.",
      });
    }
    if (v.kind === "single" && correct.length > 1) {
      ctx.addIssue({
        code: "custom",
        path: ["correct"],
        message: "A single-answer question has one correct option.",
      });
    }
  });

/** Answers submitted by a learner: { questionId: optionIds[] }. */
export const quizAnswersSchema = z.record(
  z.uuid(),
  z.array(z.enum(OPTION_IDS)).max(OPTION_IDS.length),
);

export const passPercentSchema = z.coerce.number().int().min(1).max(100);
````

## `src/lib/validation/game.ts`

````ts
import { z } from "zod";

/** Allowed range for each game setting. Keys not listed here cannot be edited. */
export const GAME_SETTING_LIMITS: Record<string, { min: number; max: number }> = {
  "xp.lesson_completed": { min: 0, max: 10000 },
  "xp.quiz_passed": { min: 0, max: 10000 },
  "xp.problem_easy": { min: 0, max: 10000 },
  "xp.problem_medium": { min: 0, max: 10000 },
  "xp.problem_hard": { min: 0, max: 10000 },
  "xp.guided_project": { min: 0, max: 100000 },
  "xp.real_project": { min: 0, max: 100000 },
  "xp.streak_bonus": { min: 0, max: 10000 },
  "streak.bonus_every": { min: 1, max: 365 },
  "streak.freeze_every": { min: 1, max: 365 },
  "streak.max_freezes": { min: 0, max: 10 },
  "streak.timezone_cooldown_days": { min: 0, max: 365 },
  "points.xp_per_point": { min: 1, max: 1000 },
  "level.factor": { min: 1, max: 1000 },
  "medal.bronze_level": { min: 1, max: 1000 },
  "medal.silver_level": { min: 1, max: 1000 },
  "medal.silver_projects": { min: 0, max: 100 },
  "medal.gold_level": { min: 1, max: 1000 },
  "medal.gold_projects": { min: 0, max: 100 },
  // Premium prices apply to new checkouts only (in US cents).
  "premium.price_monthly_cents": { min: 100, max: 100000 },
  "premium.price_yearly_cents": { min: 100, max: 1000000 },
  "ai.daily_messages": { min: 0, max: 1000 },
  "ai.monthly_messages": { min: 0, max: 10000 },
  "ai.monthly_budget_cents": { min: 0, max: 10000000 },
  "ai.hints_before_answer": { min: 0, max: 10 },
  "leads.monthly_views": { min: 0, max: 10000 },
  "leads.removal_days": { min: 1, max: 30 },
};

/** Changing these changes existing totals or medals, so every learner is recalculated. */
export const REBUILD_ON_CHANGE = new Set([
  "points.xp_per_point",
  "level.factor",
  "medal.bronze_level",
  "medal.silver_level",
  "medal.silver_projects",
  "medal.gold_level",
  "medal.gold_projects",
]);

export const gameSettingSchema = z
  .object({
    key: z.string().refine((k) => k in GAME_SETTING_LIMITS, "Unknown setting."),
    value: z.coerce.number({ message: "Enter a whole number." }).int("Enter a whole number."),
  })
  .superRefine((v, ctx) => {
    const limits = GAME_SETTING_LIMITS[v.key];
    if (limits && (v.value < limits.min || v.value > limits.max)) {
      ctx.addIssue({
        code: "custom",
        path: ["value"],
        message: `Enter a number from ${limits.min} to ${limits.max}.`,
      });
    }
  });
````

## `src/lib/validation/hackathons.ts`

````ts
import { z } from "zod";
import { isGithubRepoUrl } from "@/lib/validation/teams";

const text = (max: number, message: string) => z.string().trim().max(max, message);
const local = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Choose a date and time.");

export const hackathonSchema = z
  .object({
    title: text(120, "Use 120 characters or fewer.").min(3, "Give the hackathon a title."),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes.")
      .max(80),
    organizerName: text(80, "Use 80 characters or fewer.").min(2, "Who is organising it?"),
    summary: text(300, "Use 300 characters or fewer."),
    briefMd: text(30000, "The brief is too long."),
    prizesMd: text(5000, "The prizes text is too long."),
    registrationOpens: local,
    registrationCloses: local,
    submissionDeadline: local,
    allowSolo: z.boolean(),
    minTeamSize: z.coerce.number().int().min(1).max(10),
    maxTeamSize: z.coerce.number().int().min(1).max(10),
  })
  .refine((v) => v.registrationOpens < v.registrationCloses, {
    path: ["registrationCloses"],
    message: "Registration must close after it opens.",
  })
  .refine((v) => v.registrationCloses <= v.submissionDeadline, {
    path: ["submissionDeadline"],
    message: "The submission deadline cannot be before registration closes.",
  })
  .refine((v) => v.minTeamSize <= v.maxTeamSize, {
    path: ["maxTeamSize"],
    message: "The largest team size must be at least the smallest.",
  });

export const criteriaSchema = z
  .array(
    z.object({
      title: text(120, "Use 120 characters or fewer.").min(1, "Each criterion needs a title."),
      description: text(1000, "Use 1,000 characters or fewer."),
      weight: z.coerce.number().int().min(1).max(10),
    }),
  )
  .min(1, "Add at least one criterion.")
  .max(10, "Use at most 10 criteria.");

export const announcementSchema = z.object({
  title: text(140, "Use 140 characters or fewer.").min(1, "Give it a title."),
  body: text(5000, "Use 5,000 characters or fewer."),
});

export const entrySchema = z.object({
  repoUrl: z
    .string()
    .trim()
    .refine(isGithubRepoUrl, "Enter a GitHub repository link like https://github.com/you/project."),
  demoUrl: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (/^https:\/\/[^\s<>"]+$/.test(v) && v.length <= 300),
      "Use an https:// link.",
    ),
  description: text(4000, "Use 4,000 characters or fewer."),
});

export const judgeScoresSchema = z.record(z.uuid(), z.number().int().min(0).max(4));

export type HackathonPhase =
  "upcoming" | "registration" | "building" | "judging" | "results" | "cancelled" | "unpublished";

/** Where an event is in its timeline right now (display only; the database enforces it). */
export function hackathonPhase(
  h: {
    status: string;
    registration_opens_at: string;
    registration_closes_at: string;
    submission_deadline: string;
  },
  now: Date = new Date(),
): HackathonPhase {
  if (h.status === "results_published") return "results";
  if (h.status === "cancelled") return "cancelled";
  if (h.status !== "published") return "unpublished";
  const t = now.getTime();
  if (t < Date.parse(h.registration_opens_at)) return "upcoming";
  if (t < Date.parse(h.registration_closes_at)) return "registration";
  if (t < Date.parse(h.submission_deadline)) return "building";
  return "judging";
}

/** True once the submission deadline has passed (display only; SQL decides with its own clock). */
export function isPastDeadline(h: { submission_deadline: string }, now: Date = new Date()) {
  return now.getTime() >= Date.parse(h.submission_deadline);
}
````

## `src/lib/validation/hire-chat.ts`

````ts
import { z } from "zod";

export { messageSchema } from "@/lib/validation/community";

/**
 * Stored as the offer and answer of a call that runs through LiveKit, where
 * the browsers do not exchange connection details (10 characters: the
 * database's minimum).
 */
export const LIVEKIT_SIGNAL = "livekit:v1";

/**
 * A WebRTC session description (SDP) passed between the two browsers. The
 * server never reads it; it only checks the shape and size before storing it.
 */
export const sdpSchema = z
  .string()
  .min(10, "The call could not be set up.")
  .max(20000, "The call could not be set up.")
  .refine((v) => v.startsWith("v=0") || v === LIVEKIT_SIGNAL, "The call could not be set up.");

/** Why a ringing call stopped when it was not a refusal. */
export const endCallSchema = z.object({
  callId: z.uuid(),
  reason: z.enum(["timeout", "media"]).optional(),
});
export type EndCallReason = NonNullable<z.infer<typeof endCallSchema>["reason"]>;

export type IceServer = { urls: string | string[]; username?: string; credential?: string };

/** Free public STUN servers: they only tell a browser its public address. */
export const DEFAULT_ICE_SERVERS: IceServer[] = [
  { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] },
  { urls: "stun:stun.cloudflare.com:3478" },
];

const iceUrl = z.string().regex(/^(stun|turn|turns):[^\s]{1,250}$/);
// No username or password here: this list reaches every signed-in browser.
// A TURN relay gets short-lived passwords instead (WEBRTC_TURN_URLS and
// WEBRTC_TURN_SECRET, see src/server/turn.ts).
const iceServerSchema = z
  .object({ urls: z.union([iceUrl, z.array(iceUrl).min(1).max(8)]) })
  .strict();

/**
 * Reads WEBRTC_ICE_SERVERS (a JSON array of public STUN servers). Missing or
 * invalid values, including entries with a password, fall back to the free
 * STUN servers.
 */
export function parseIceServers(raw: string | undefined): IceServer[] {
  if (!raw?.trim()) return DEFAULT_ICE_SERVERS;
  try {
    const parsed = z.array(iceServerSchema).min(1).max(8).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_ICE_SERVERS;
  } catch {
    return DEFAULT_ICE_SERVERS;
  }
}

/** Waiting time before an unanswered call counts as missed (the database allows 60 s). */
export const RING_SECONDS = 45;

/** Who may take part in calls in this browser, and how calls travel. */
export type CallSession = {
  meId: string;
  iceServers: IceServer[];
  transport: "livekit" | "p2p";
} | null;
````

## `src/lib/validation/hire-portal.ts`

````ts
import { z } from "zod";
import { JOB_STATUSES } from "@/lib/validation/portfolio";

const slug = z.string().regex(/^[a-z0-9-]{1,40}$/, "Unknown skill.");

/** What kind of talent a client is looking for (Hire portal → Hiring needs). */
export const hiringNeedsSchema = z.object({
  skills: z.array(slug).max(8, "Choose up to 8 skills.").default([]),
  minLevel: z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : v),
    z.coerce.number().int().min(1).max(100).optional(),
  ),
  jobStatus: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.enum(JOB_STATUSES, "Choose a job status.").optional(),
  ),
  country: z.string().trim().max(60, "Use up to 60 characters.").default(""),
  roleNote: z.string().trim().max(500, "Use up to 500 characters.").default(""),
});

export type HiringNeeds = z.infer<typeof hiringNeedsSchema>;
````

## `src/lib/validation/leads.ts`

````ts
import { z } from "zod";

export const LEAD_BASES = ["consent", "contract", "legitimate_interest", "public_record"] as const;
export type LeadBasis = (typeof LEAD_BASES)[number];
export const leadBasisLabel: Record<LeadBasis, string> = {
  consent: "Consent from the business",
  contract: "Contract or data licence that allows sharing",
  legitimate_interest: "Legitimate interest (documented assessment)",
  public_record: "Official public register",
};

const text = (max: number, message: string) => z.string().trim().max(max, message);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");

export const leadSchema = z
  .object({
    businessName: text(120, "Use 120 characters or fewer.").min(2, "Name the business."),
    industry: text(60, "Use 60 characters or fewer.").min(2, "Add the industry."),
    city: text(60, "Use 60 characters or fewer."),
    country: text(60, "Use 60 characters or fewer.").min(2, "Add the country."),
    summary: text(1000, "Use 1,000 characters or fewer."),
    website: z
      .string()
      .trim()
      .refine(
        (v) => v === "" || (/^https:\/\/[^\s<>"]+$/.test(v) && v.length <= 200),
        "Use an https:// link.",
      ),
    contactName: text(100, "Use 100 characters or fewer."),
    contactEmail: z.union([z.literal(""), z.email("Enter a valid email address.").max(254)]),
    contactPhone: z
      .string()
      .trim()
      .refine(
        (v) => v === "" || /^\+?[0-9 ()-]{6,24}$/.test(v),
        "Use digits, spaces and + ( ) - only.",
      ),
    source: text(300, "Use 300 characters or fewer.").min(3, "Say where this lead comes from."),
    lawfulBasis: z.enum(LEAD_BASES, { message: "Choose the lawful basis." }),
    basisDetails: text(1000, "Use 1,000 characters or fewer.").min(
      3,
      "Describe the proof (for example the consent form or licence).",
    ),
    checkedOn: date,
    expiresOn: date,
  })
  .refine((v) => v.website || v.contactEmail || v.contactPhone, {
    path: ["contactEmail"],
    message: "Add at least an email, a phone number or a website.",
  })
  .refine((v) => v.expiresOn > v.checkedOn, {
    path: ["expiresOn"],
    message: "The expiry must be after the check date.",
  });

export const removalSchema = z
  .object({
    name: text(100, "Use 100 characters or fewer.").min(2, "Enter your name."),
    email: z.email("Enter a valid email address.").max(254),
    businessName: text(120, "Use 120 characters or fewer."),
    website: text(200, "Use 200 characters or fewer."),
    details: text(2000, "Use 2,000 characters or fewer."),
  })
  .refine((v) => v.businessName || v.website, {
    path: ["businessName"],
    message: "Name the business or its website.",
  });

export const leadSearchSchema = z.object({
  q: text(80, "Too long.").optional(),
  industry: text(60, "Too long.").optional(),
  country: text(60, "Too long.").optional(),
  city: text(60, "Too long.").optional(),
  page: z.coerce.number().int().min(1).max(50).optional(),
});
````

## `src/lib/validation/portfolio.ts`

````ts
import { z } from "zod";

export const JOB_STATUSES = [
  "unemployed_looking",
  "employed_open",
  "employed_not_looking",
  "student",
  "freelancer",
] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export const jobStatusLabel: Record<JobStatus, string> = {
  unemployed_looking: "Looking for work",
  employed_open: "Employed, open to offers",
  employed_not_looking: "Employed, not looking",
  student: "Student",
  freelancer: "Freelancer",
};

export const VISIBILITIES = ["public", "clients"] as const;
export type Visibility = (typeof VISIBILITIES)[number];
export const visibilityLabel: Record<Visibility, string> = {
  public: "Anyone who opens my portfolio",
  clients: "Signed-in clients only",
};

const text = (max: number, message: string) => z.string().trim().max(max, message);
const httpsUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || (/^https:\/\/[^\s<>"]+$/.test(v) && v.length <= 300),
    "Use an https:// link.",
  );

export const portfolioSchema = z.object({
  isPublic: z.boolean(),
  headline: text(120, "Use 120 characters or fewer."),
  about: text(3000, "Use 3,000 characters or fewer."),
  city: text(60, "Use 60 characters or fewer."),
  country: text(60, "Use 60 characters or fewer."),
  locationVisibility: z.enum(VISIBILITIES),
  jobStatus: z.union([z.enum(JOB_STATUSES), z.literal("")]),
  jobStatusVisibility: z.enum(VISIBILITIES),
  qualificationsVisibility: z.enum(VISIBILITIES),
});

export const contactSchema = z.object({
  email: z.email("Enter a valid email address.").max(254),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^\+?[0-9 ()-]{6,24}$/.test(v),
      "Use digits, spaces and + ( ) - only.",
    ),
});

export const itemSchema = z.object({
  title: text(120, "Use 120 characters or fewer.").min(1, "Give the project a title."),
  description: text(2000, "Use 2,000 characters or fewer."),
  url: httpsUrl,
});

export const qualificationSchema = z.object({
  title: text(120, "Use 120 characters or fewer.").min(1, "Name the qualification."),
  institution: text(120, "Use 120 characters or fewer."),
  year: z.union([z.literal(""), z.coerce.number().int().min(1950).max(2100)]),
});

export const companySchema = z.object({
  companyName: text(100, "Use 100 characters or fewer."),
  website: httpsUrl,
});

export const hireRequestSchema = z.object({
  title: text(120, "Use 120 characters or fewer.").min(3, "Give the request a short title."),
  message: text(3000, "Use 3,000 characters or fewer.").min(
    10,
    "Describe the work in a sentence or two.",
  ),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Choose 1 to 5 stars.").max(5, "Choose 1 to 5 stars."),
  comment: text(2000, "Use 2,000 characters or fewer."),
});

export const REPORT_REASONS = [
  "spam",
  "harassment",
  "fake",
  "inappropriate",
  "scam",
  "other",
] as const;
export const reportReasonLabel: Record<(typeof REPORT_REASONS)[number], string> = {
  spam: "Spam",
  harassment: "Harassment",
  fake: "Fake or misleading",
  inappropriate: "Inappropriate content",
  scam: "Scam or payment request",
  other: "Something else",
};
export const reportSchema = z.object({
  kind: z.enum(["profile", "review", "request"]),
  targetId: z.uuid(),
  reason: z.enum(REPORT_REASONS),
  details: text(1000, "Use 1,000 characters or fewer."),
});

export const searchSchema = z.object({
  q: text(80, "Too long.").optional(),
  skill: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .optional(),
  level: z.coerce.number().int().min(1).max(100).optional(),
  status: z.enum(JOB_STATUSES).optional(),
  country: text(60, "Too long.").optional(),
  verified: z.literal("1").optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  page: z.coerce.number().int().min(1).max(50).optional(),
});

// ---------------------------------------------------------------------------
// Files: only PDFs and common images, checked by their first bytes (the name
// and the browser's claimed type are not trusted).
// ---------------------------------------------------------------------------
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const FILE_TYPES = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;
export type FileMime = keyof typeof FILE_TYPES;

export function sniffFileType(bytes: Uint8Array): FileMime | null {
  const starts = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  if (starts([0x25, 0x50, 0x44, 0x46, 0x2d])) return "application/pdf"; // %PDF-
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (starts([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  return null;
}

/** A safe display name: no folders, control characters or odd symbols. */
export function cleanFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const cleaned = base
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N} ._()-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return cleaned.replace(/^\.+/, "") || "file";
}

export const uploadRequestSchema = z.object({
  target: z.enum(["item", "qualification"]),
  targetId: z.uuid(),
  fileName: z.string().min(1).max(300),
  size: z.number().int().min(1).max(MAX_FILE_BYTES, "Files can be up to 10 MB."),
  mime: z.enum(Object.keys(FILE_TYPES) as [FileMime, ...FileMime[]], {
    message: "Upload a PDF, PNG, JPG or WebP file.",
  }),
});

/** Whole-star rating to show, e.g. 4.3 → "4.3 out of 5". */
export function ratingText(average: number | null, count: number) {
  if (!count || average === null) return "No reviews yet";
  return `${average.toFixed(1)} out of 5 (${count} ${count === 1 ? "review" : "reviews"})`;
}
````

## `src/lib/validation/teams.ts`

````ts
import { z } from "zod";

/** https://github.com/<owner>/<repo> (same rule as the database check). */
export const GITHUB_REPO_URL =
  /^https:\/\/github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9._-]{1,100}\/?$/;

export function isGithubRepoUrl(url: string): boolean {
  return GITHUB_REPO_URL.test(url) && !/\/\.\.?\/?$/.test(url);
}

/** A repo, or a pull request / commit / issue / file inside one. */
export function isGithubLink(url: string): boolean {
  return isGithubRepoUrl(url.replace(/\/(pull|commit|issues|tree|blob)\/.*$/, ""));
}

const trimmed = (max: number, message: string) => z.string().trim().max(max, message);

export const teamSchema = z.object({
  name: trimmed(60, "Use 60 characters or fewer.").min(
    2,
    "Give the team a name (at least 2 characters).",
  ),
  description: trimmed(500, "Use 500 characters or fewer."),
});

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/, "Enter a username (3-30 letters, numbers or _).");

export const taskSchema = z.object({
  title: trimmed(140, "Use 140 characters or fewer.").min(1, "Give the task a title."),
  assignee: z.union([z.uuid(), z.literal("")]),
});

export const messageSchema = trimmed(2000, "Messages can be 2,000 characters at most.").min(
  1,
  "Write a message first.",
);

export const repoSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(isGithubRepoUrl, "Enter a GitHub repository link like https://github.com/you/project."),
  projectId: z.union([z.uuid(), z.literal("")]),
});

export const contributionSchema = z.object({
  projectId: z.uuid("Choose a project or hackathon."),
  title: trimmed(140, "Use 140 characters or fewer.").min(1, "Say what you did."),
  description: trimmed(2000, "Use 2,000 characters or fewer."),
  link: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || isGithubLink(v),
      "Use a GitHub link (repository, pull request or commit).",
    ),
});

export const submitProjectSchema = z.object({
  projectId: z.uuid(),
  teamId: z.union([z.uuid(), z.literal("")]),
  repoUrl: z
    .string()
    .trim()
    .refine(isGithubRepoUrl, "Enter a GitHub repository link like https://github.com/you/project."),
  notes: trimmed(4000, "Use 4,000 characters or fewer."),
});

export const reviewSchema = z.object({
  submissionId: z.uuid(),
  comments: trimmed(4000, "Use 4,000 characters or fewer."),
  scores: z.record(
    z.uuid(),
    z.object({
      score: z.number().int().min(0).max(4),
      comment: trimmed(1000, "Use 1,000 characters or fewer."),
    }),
  ),
});
````

## `src/lib/webrtc.ts`

````ts
/**
 * Browser helpers for one-to-one video calls (WebRTC). Video and audio go
 * straight between the two browsers; our server only relays the offer and
 * answer. Offers are sent complete (all network candidates gathered first),
 * so each call needs just two small messages.
 */

/** Waits until the browser has gathered its network candidates, or `ms` passes. */
export function waitForIceGathering(pc: RTCPeerConnection, ms = 3500): Promise<void> {
  if (pc.iceGatheringState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      pc.removeEventListener("icegatheringstatechange", check);
      resolve();
    };
    const check = () => {
      if (pc.iceGatheringState === "complete") done();
    };
    const timer = window.setTimeout(done, ms);
    pc.addEventListener("icegatheringstatechange", check);
  });
}

/** Camera and microphone; falls back to microphone only when there is no camera. */
export async function getCallMedia(): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
      audio: { echoCancellation: true, noiseSuppression: true },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotFoundError") {
      return navigator.mediaDevices.getUserMedia({ audio: true });
    }
    throw error;
  }
}

/** A plain-language reason why the camera or microphone could not start. */
export function mediaErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : (error as Error)?.message;
  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Allow camera and microphone for this site in your browser, then try again.";
    case "NotFoundError":
      return "No camera or microphone was found on this device.";
    case "NotReadableError":
    case "AbortError":
      return "Your camera or microphone is busy in another app. Close it and try again.";
    case "unsupported":
      return "This browser cannot make video calls. Try a recent Chrome, Edge, Firefox or Safari.";
    default:
      return "Your camera or microphone could not start.";
  }
}

/** 0:07, 12:45, 1:02:03 */
export function formatCallDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

export type CallEndStatus = "ended" | "declined" | "missed" | "failed";

/** What the person sees when a call stops. */
export function callEndMessage(status: CallEndStatus, iCalled: boolean): string {
  if (status === "declined") return iCalled ? "They declined the call." : "Call declined.";
  if (status === "missed") return iCalled ? "No answer." : "Missed call.";
  if (status === "failed")
    return iCalled
      ? "They could not join: their camera or microphone did not start."
      : "The call could not start on this device.";
  return "Call ended.";
}

/** Stops the camera and microphone. */
export function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((t) => t.stop());
}
````


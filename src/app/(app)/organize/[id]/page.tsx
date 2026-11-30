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
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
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
                      <td className="py-2 pr-4 text-right font-mono tabular-nums">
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

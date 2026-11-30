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

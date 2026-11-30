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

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

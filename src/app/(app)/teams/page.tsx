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
                  className="m-lift flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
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
                    <span className="font-mono tabular-nums">{fmt.format(t.totalXp)} team XP</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-labelledby="create-title"
        className="max-w-xl rounded-xl border border-border bg-card p-5"
      >
        <h2 id="create-title" className="mb-4 text-lg font-semibold">
          Create a team
        </h2>
        <CreateTeamForm />
      </section>
    </>
  );
}

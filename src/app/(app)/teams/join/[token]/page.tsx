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

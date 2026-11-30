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
          <h1 className="text-3xl font-semibold tracking-tight break-words">{team.name}</h1>
          <TierBadge tier={team.tier} />
        </div>
        {team.description ? <p className="text-muted-foreground">{team.description}</p> : null}
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">Team XP</dt>
            <dd className="font-mono font-medium tabular-nums">{fmt.format(team.totalXp)}</dd>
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
                    <span className="font-mono text-xs text-muted-foreground">{tasks.length}</span>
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
                      className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4"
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
              <div className="rounded-xl border border-border bg-card p-4">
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
              <ul className="divide-y divide-border rounded-xl border border-border bg-card">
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
            <ul className="divide-y divide-border rounded-xl border border-border bg-card">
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
              className="flex max-w-2xl flex-col gap-4 rounded-xl border border-border bg-card p-5"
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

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

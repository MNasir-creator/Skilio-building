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
        <h1 className="text-4xl font-semibold tracking-tight text-balance">{h.title}</h1>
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
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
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
                      <td className="px-4 py-3 font-mono tabular-nums">#{r.rank}</td>
                      <td className="px-4 py-3">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{r.entrant}</span>
                          {r.is_team ? <Badge variant="outline">Team</Badge> : null}
                          {r.medal ? <MedalBadge medal={r.medal} /> : null}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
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
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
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
          className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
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
              <li key={a.id} className="rounded-xl border border-border bg-card p-5">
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
                className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-medium">{c.title}</span>
                  <span className="font-mono text-xs text-muted-foreground">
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

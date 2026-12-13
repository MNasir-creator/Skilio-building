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

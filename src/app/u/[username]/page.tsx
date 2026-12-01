import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Briefcase,
  ExternalLink,
  FileText,
  GraduationCap,
  Lock,
  MapPin,
  Settings2,
} from "lucide-react";
import { MedalBadge } from "@/components/hackathons/hackathon-bits";
import { HireRequestForm, ReportButton } from "@/components/portfolio/portfolio-forms";
import { Stars } from "@/components/portfolio/stars";
import { ActionButton } from "@/components/teams/action-button";
import { CourseCover } from "@/components/learn/course-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { jobStatusLabel, ratingText } from "@/lib/validation/portfolio";
import { getSessionUser } from "@/server/auth";
import { blockAction } from "@/server/actions/portfolio";
import { getPublicPortfolio, type PortfolioFileRef } from "@/server/portfolio";

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  const p = await getPublicPortfolio(username);
  // Private portfolios have no title either, and are never indexed.
  return p
    ? { title: p.display_name, description: p.headline || undefined, robots: { index: false } }
    : { title: "Page not found", robots: { index: false } };
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });

function Files({ files }: { files: PortfolioFileRef[] }) {
  if (!files.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {files.map((f) => (
        <li key={f.id}>
          <a
            href={`/api/portfolio-files/${f.id}`}
            className="m-lift inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border px-3 text-sm hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <FileText className="size-4" aria-hidden="true" />
            {f.file_name}
          </a>
        </li>
      ))}
    </ul>
  );
}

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

export default async function PortfolioPage({ params }: PageProps<"/u/[username]">) {
  const { username } = await params;
  const user = await getSessionUser();
  const p = await getPublicPortfolio(username);
  if (!p) notFound();
  const signedInOther = Boolean(user) && !p.is_owner;

  return (
    <article className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      {p.is_owner && (!p.is_public || p.hidden_by_admin) ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-border bg-muted px-3.5 py-3 text-sm"
        >
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            {p.hidden_by_admin
              ? "A moderator hid this page. Only you can see it."
              : "Only you can see this page. Switch your portfolio on to show it to clients."}
          </p>
        </div>
      ) : null}

      <header className="flex flex-col gap-4 overflow-hidden rounded-3xl border border-border bg-card pb-6">
        <div className="h-28 sm:h-36">
          <CourseCover slug={`person:${p.username}`} />
        </div>
        <div className="flex flex-col gap-4 px-5 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            {p.job_status ? (
              <Badge variant={p.job_status === "unemployed_looking" ? "success" : "secondary"}>
                <Briefcase className="size-3.5" aria-hidden="true" /> {jobStatusLabel[p.job_status]}
              </Badge>
            ) : null}
            {p.location && (p.location.city || p.location.country) ? (
              <Badge variant="outline">
                <MapPin className="size-3.5" aria-hidden="true" />
                {[p.location.city, p.location.country].filter(Boolean).join(", ")}
              </Badge>
            ) : null}
          </div>
          <h1 className="text-4xl font-bold text-balance">{p.display_name}</h1>
          <p className="text-muted-foreground">@{p.username}</p>
          {p.headline ? <p className="text-xl">{p.headline}</p> : null}
          <p className="flex flex-wrap items-center gap-2 text-sm">
            {p.rating.count ? <Stars value={p.rating.average ?? 0} /> : null}
            <span className="text-muted-foreground">
              {ratingText(p.rating.average, p.rating.count)}
            </span>
          </p>
          {p.is_owner ? (
            <Button asChild variant="outline" size="sm" className="w-fit">
              <Link href="/settings/portfolio">
                <Settings2 className="size-4" aria-hidden="true" /> Edit portfolio
              </Link>
            </Button>
          ) : null}
          {p.about ? <p className="max-w-prose whitespace-pre-line">{p.about}</p> : null}
        </div>
      </header>

      {p.skills.length ? (
        <Section id="skills-title" title="Skills">
          <ul className="flex flex-wrap gap-2">
            {p.skills.map((s) => (
              <li
                key={s.name}
                className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm"
              >
                {s.name} <span className="font-mono text-muted-foreground">level {s.level}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Levels come from work checked on this site, not from self-assessment.
          </p>
        </Section>
      ) : null}

      {p.verified_projects.length || p.event_medals.length ? (
        <Section id="verified-title" title="Verified work">
          <ul className="grid gap-3 sm:grid-cols-2">
            {p.verified_projects.map((v) => (
              <li
                key={v.title}
                className="flex items-start gap-3 rounded-xl border border-success/30 bg-card p-4"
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
              </li>
            ))}
            {p.event_medals.map((m) => (
              <li
                key={m.slug}
                className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <MedalBadge medal={m.medal} />
                <Link href={`/hackathons/${m.slug}#results`} className="m-link font-medium">
                  {m.hackathon}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section id="projects-title" title="Projects">
        {p.items.length ? (
          <ul className="flex flex-col gap-4">
            {p.items.map((i) => (
              <li
                key={i.id}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
              >
                <h3 className="font-semibold">{i.title}</h3>
                {i.description ? (
                  <p className="text-sm whitespace-pre-line text-muted-foreground">
                    {i.description}
                  </p>
                ) : null}
                {i.url ? (
                  <a
                    href={i.url}
                    className="m-link inline-flex w-fit items-center gap-1 text-sm text-primary"
                    rel="noopener noreferrer nofollow ugc"
                    target="_blank"
                  >
                    Open project <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
                <Files files={i.files} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No projects added yet.</p>
        )}
      </Section>

      <Section id="quals-title" title="Qualifications">
        {p.qualifications_hidden ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Lock className="size-4" aria-hidden="true" /> Shown to signed-in clients only.
          </p>
        ) : p.qualifications.length ? (
          <ul className="flex flex-col gap-3">
            {p.qualifications.map((q) => (
              <li key={q.id} className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                <div className="flex flex-col gap-2">
                  <p>
                    <span className="font-medium">{q.title}</span>
                    <span className="block text-sm text-muted-foreground">
                      {[q.institution, q.year].filter(Boolean).join(" · ")}
                    </span>
                  </p>
                  <Files files={q.files} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No qualifications added yet.</p>
        )}
      </Section>

      <Section id="reviews-title" title="Client reviews">
        {p.reviews.length ? (
          <ul className="flex flex-col gap-4">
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
                    <span className="font-medium text-foreground">
                      Reply from {p.display_name}:{" "}
                    </span>
                    {r.reply}
                  </p>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  {dateFmt.format(new Date(r.created_at))}
                </p>
                {signedInOther ? (
                  <ReportButton kind="review" targetId={r.id} label="Report review" />
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">
            No reviews yet. Reviews come only from clients whose request was accepted and finished.
          </p>
        )}
      </Section>

      {!p.is_owner ? (
        <section
          aria-labelledby="hire-title"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
        >
          <h2 id="hire-title" className="text-xl font-semibold">
            Hire {p.display_name}
          </h2>
          {p.viewer_is_client ? (
            <HireRequestForm username={p.username} name={p.display_name} />
          ) : user ? (
            <p className="text-muted-foreground">
              Hire requests come from client accounts (adults who want to hire).
            </p>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <p className="text-muted-foreground">
                Sign in with a client account to send a hire request.
              </p>
              <Button asChild>
                <Link href={`/sign-in?next=${encodeURIComponent(`/u/${p.username}`)}`}>
                  Sign in to hire
                </Link>
              </Button>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            Contact details are shared only after {p.display_name} accepts your request. No payments
            happen on this site.
          </p>
        </section>
      ) : null}

      {signedInOther ? (
        <div className="flex flex-wrap items-start gap-2 border-t border-border pt-4">
          <ReportButton kind="profile" targetId={p.user_id} label="Report profile" />
          <ActionButton
            action={blockAction}
            fields={{ username: p.username }}
            variant="ghost"
            confirm={`Block @${p.username}? Neither of you will see the other, and open requests end.`}
            pendingLabel="Blocking…"
          >
            Block @{p.username}
          </ActionButton>
        </div>
      ) : null}
    </article>
  );
}

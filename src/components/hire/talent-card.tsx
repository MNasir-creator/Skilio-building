import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Briefcase, MapPin } from "lucide-react";
import { CourseCover } from "@/components/learn/course-cover";
import { Stars } from "@/components/portfolio/stars";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/validation/community";
import { jobStatusLabel } from "@/lib/validation/portfolio";
import type { TalentResult } from "@/server/portfolio";

/** Skill levels are drawn against level 10, a strong level on this site. */
const LEVEL_SCALE = 10;

/** One person in Discover: picture strip, who they are, and checked skill levels. */
export function TalentCard({ person, index = 0 }: { person: TalentResult; index?: number }) {
  const place = [person.city, person.country].filter(Boolean).join(", ");
  return (
    <Link
      href={`/hire/talent/${person.username}`}
      className="m-lift m-enter group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      style={{ "--d": Math.min(index, 6) } as React.CSSProperties}
    >
      <span className="relative block h-16">
        <CourseCover slug={`person:${person.username}`} />
        <span
          aria-hidden="true"
          className="absolute -bottom-6 left-5 flex size-12 items-center justify-center rounded-full border-2 border-card bg-primary font-display text-base font-semibold text-primary-foreground"
        >
          {initials(person.display_name)}
        </span>
      </span>
      <span className="flex flex-1 flex-col gap-3 px-5 pt-8 pb-5">
        <span className="flex items-start justify-between gap-3">
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-lg font-semibold">{person.display_name}</span>
            <span className="truncate text-sm text-muted-foreground">@{person.username}</span>
          </span>
          {person.review_count ? (
            <span className="flex shrink-0 flex-col items-end gap-0.5 text-xs text-muted-foreground">
              <Stars value={person.rating ?? 0} />
              {person.review_count} {person.review_count === 1 ? "review" : "reviews"}
            </span>
          ) : null}
        </span>
        {person.headline ? <span className="text-sm">{person.headline}</span> : null}
        <span className="flex flex-wrap gap-2">
          {person.job_status ? (
            <Badge variant={person.job_status === "unemployed_looking" ? "success" : "secondary"}>
              <Briefcase className="size-3.5" aria-hidden="true" />
              {jobStatusLabel[person.job_status]}
            </Badge>
          ) : null}
          {place ? (
            <Badge variant="outline">
              <MapPin className="size-3.5" aria-hidden="true" />
              {place}
            </Badge>
          ) : null}
          {person.verified_count ? (
            <Badge variant="success">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              {person.verified_count} verified
            </Badge>
          ) : null}
        </span>
        {person.top_skills.length ? (
          <span className="mt-auto flex flex-col gap-2 pt-1">
            {person.top_skills.slice(0, 3).map((s) => (
              <span key={s.slug} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-2">
                <span className="truncate text-xs font-medium">{s.name}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(100, (s.level / LEVEL_SCALE) * 100)}%` }}
                  />
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  Lv {s.level}
                </span>
              </span>
            ))}
          </span>
        ) : (
          <span className="mt-auto text-xs text-muted-foreground">No checked skills yet</span>
        )}
        <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
          View profile and invite
          <ArrowUpRight
            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
            aria-hidden="true"
          />
        </span>
      </span>
    </Link>
  );
}

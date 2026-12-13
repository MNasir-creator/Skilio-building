import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal, Sparkles, Users } from "lucide-react";
import { Field } from "@/components/forms/field";
import { TalentCard } from "@/components/hire/talent-card";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { JOB_STATUSES, jobStatusLabel, searchSchema } from "@/lib/validation/portfolio";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import { getHiringNeeds } from "@/server/hire-portal";
import {
  SEARCH_PAGE_SIZE,
  listSkills,
  searchTalent,
  type TalentFilters,
  type TalentResult,
} from "@/server/portfolio";

export const metadata: Metadata = { title: "Discover talent" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const FILTER_KEYS = ["q", "skill", "level", "status", "country", "verified", "rating"] as const;

/** People who match any of the saved skills (one search per skill, merged). */
async function searchMatches(skills: string[], base: TalentFilters): Promise<TalentResult[]> {
  if (!skills.length) return searchTalent(base);
  const lists = await Promise.all(
    skills.slice(0, 4).map((skill) => searchTalent({ ...base, skill })),
  );
  const seen = new Set<string>();
  return lists.flat().filter((p) => !seen.has(p.username) && seen.add(p.username));
}

export default async function DiscoverPage({ searchParams }: PageProps<"/hire">) {
  // The layout shows the gate to everyone else; skip the search for them.
  const { profile } = await requireOnboardedUser("/hire");
  if (profile.account_type !== "client" && !(await isAdmin())) return null;
  const raw = await searchParams;
  const parsed = searchSchema.safeParse({
    q: one(raw.q),
    skill: one(raw.skill),
    level: one(raw.level),
    status: one(raw.status),
    country: one(raw.country),
    verified: one(raw.verified),
    rating: one(raw.rating),
    page: one(raw.page),
  });
  const f = parsed.success ? parsed.data : {};
  const page = f.page ?? 1;
  const filtered = FILTER_KEYS.some((k) => f[k] !== undefined);
  const [skills, needs] = await Promise.all([listSkills(), getHiringNeeds()]);
  // With saved needs and no filters of their own, clients see their matches first.
  const matchMode = Boolean(needs) && !filtered && one(raw.all) !== "1";
  const skillName = new Map(skills.map((s) => [s.slug, s.name]));

  let found: TalentResult[] = [];
  let failed = false;
  try {
    found = matchMode
      ? await searchMatches(needs!.skills, {
          level: needs!.minLevel,
          status: needs!.jobStatus,
          country: needs!.country || undefined,
          page,
        })
      : await searchTalent({ ...f, verified: f.verified === "1", page });
  } catch {
    failed = true;
  }
  const results = found.slice(0, SEARCH_PAGE_SIZE);
  const hasMore = found.length > SEARCH_PAGE_SIZE;
  const pageLink = (n: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(f))
      if (v !== undefined && k !== "page") qs.set(k, String(v));
    if (!matchMode && !filtered) qs.set("all", "1");
    qs.set("page", String(n));
    return `/hire?${qs}`;
  };
  const needsSummary = needs
    ? [
        needs.skills.map((s) => skillName.get(s) ?? s).join(", "),
        needs.minLevel ? `level ${needs.minLevel}+` : "",
        needs.jobStatus ? jobStatusLabel[needs.jobStatus].toLowerCase() : "",
        needs.country,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <div className="flex flex-col gap-8">
      {one(raw.welcome) ? (
        <section
          aria-labelledby="welcome-title"
          className="m-enter rounded-2xl border border-border bg-card p-6"
        >
          <h2 id="welcome-title" className="text-2xl font-semibold">
            Welcome to your Hire portal
          </h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ["Tell us what you need", "Pick skills and level in Hiring needs."],
              ["Discover and invite", "Open a profile and send an invitation."],
              ["Talk here", "Once they accept: messages and video calls."],
            ].map(([title, text], i) => (
              <li key={title} className="flex gap-3 rounded-xl bg-muted p-4">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-sm text-primary-foreground">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="block text-sm text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <header className="flex flex-col gap-2">
        <h1 className="m-enter text-3xl font-bold text-balance sm:text-4xl">Discover talent</h1>
        <p
          className="m-enter max-w-2xl text-muted-foreground"
          style={{ "--d": 1 } as React.CSSProperties}
        >
          Adults who switched their portfolio on. Skill levels come from work checked on this site,
          not from what people say about themselves.
        </p>
      </header>

      <section aria-labelledby="pick-title" className="flex flex-col gap-3">
        <h2 id="pick-title" className="text-sm font-medium text-muted-foreground">
          What talent are you looking for?
        </h2>
        <ul className="flex flex-wrap gap-2">
          {skills.map((s) => {
            const on = !matchMode && f.skill === s.slug;
            return (
              <li key={s.slug}>
                <Link
                  href={on ? "/hire?all=1" : `/hire?skill=${s.slug}`}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:border-primary hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  {s.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside aria-labelledby="filters-title" className="lg:sticky lg:top-24 lg:self-start">
          <form
            method="get"
            role="search"
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
          >
            <h2 id="filters-title" className="flex items-center gap-2 font-semibold">
              <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters
            </h2>
            <Field id="t-q" label="Name or headline">
              {(p) => (
                <Input
                  {...p}
                  name="q"
                  defaultValue={f.q ?? ""}
                  maxLength={80}
                  placeholder="data analyst"
                />
              )}
            </Field>
            <Field id="t-skill" label="Skill">
              {(p) => (
                <Select {...p} name="skill" defaultValue={f.skill ?? ""}>
                  <option value="">Any skill</option>
                  {skills.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field id="t-level" label="Minimum skill level">
              {(p) => (
                <Select {...p} name="level" defaultValue={f.level ? String(f.level) : ""}>
                  <option value="">Any level</option>
                  {[2, 3, 5, 8, 10].map((l) => (
                    <option key={l} value={l}>
                      Level {l}+
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field id="t-status" label="Job status">
              {(p) => (
                <Select {...p} name="status" defaultValue={f.status ?? ""}>
                  <option value="">Any status</option>
                  {JOB_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {jobStatusLabel[s]}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field id="t-country" label="Country">
              {(p) => <Input {...p} name="country" defaultValue={f.country ?? ""} maxLength={60} />}
            </Field>
            <Field id="t-rating" label="Minimum rating">
              {(p) => (
                <Select {...p} name="rating" defaultValue={f.rating ? String(f.rating) : ""}>
                  <option value="">Any rating</option>
                  {[3, 4, 4.5].map((r) => (
                    <option key={r} value={r}>
                      {r}+ stars
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="verified"
                value="1"
                defaultChecked={f.verified === "1"}
                className="size-4 accent-[var(--primary)]"
              />
              Verified work only
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">
                <Search className="size-4" aria-hidden="true" /> Show people
              </Button>
              <Button asChild variant="ghost">
                <Link href="/hire?all=1">Clear</Link>
              </Button>
            </div>
          </form>
        </aside>

        <section aria-labelledby="results-title" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="results-title" className="text-xl font-semibold">
              {matchMode ? "Matches for your hiring needs" : filtered ? "Results" : "Everyone"}
              {page > 1 ? `, page ${page}` : ""}
            </h2>
            {results.length ? (
              <p className="text-sm text-muted-foreground">
                {results.length}
                {hasMore ? "+" : ""} {results.length === 1 ? "person" : "people"}
              </p>
            ) : null}
          </div>
          {matchMode ? (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
              <Sparkles className="size-4 shrink-0" aria-hidden="true" />
              <span>{needsSummary || "Your saved hiring needs"}</span>
              <Link href="/hire?all=1" className="m-link font-medium">
                Show everyone
              </Link>
              <Link href="/hire/needs" className="m-link font-medium">
                Edit needs
              </Link>
            </p>
          ) : !needs ? (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-muted px-4 py-3 text-sm">
              <Sparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
              Tell us what talent you need and we will show matching people first.
              <Link href="/hire/needs" className="m-link font-medium text-primary">
                Set hiring needs
              </Link>
            </p>
          ) : null}

          {failed ? (
            <ErrorState
              title="Search is not available right now"
              description="Please try again in a moment."
            />
          ) : results.length === 0 ? (
            <EmptyState
              icon={<Users className="size-5" aria-hidden="true" />}
              title={matchMode ? "Nobody matches your needs yet" : "Nobody matches these filters"}
              description={
                matchMode
                  ? "New people switch their portfolio on often. Try a lower level or fewer skills."
                  : "Try fewer filters or a lower skill level."
              }
              action={
                <Button asChild variant="outline">
                  <Link href="/hire?all=1">Show everyone</Link>
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {results.map((r, i) => (
                <li key={r.username}>
                  <TalentCard person={r} index={i} />
                </li>
              ))}
            </ul>
          )}
          {page > 1 || hasMore ? (
            <nav aria-label="Result pages" className="flex gap-2">
              {page > 1 ? (
                <Button asChild variant="outline">
                  <Link href={pageLink(page - 1)}>Previous page</Link>
                </Button>
              ) : null}
              {hasMore ? (
                <Button asChild variant="outline">
                  <Link href={pageLink(page + 1)}>Next page</Link>
                </Button>
              ) : null}
            </nav>
          ) : null}
        </section>
      </div>
    </div>
  );
}

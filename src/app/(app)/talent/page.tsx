import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Briefcase, MapPin, Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { CourseCover } from "@/components/learn/course-cover";
import { Field } from "@/components/forms/field";
import { Stars } from "@/components/portfolio/stars";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { JOB_STATUSES, jobStatusLabel, searchSchema } from "@/lib/validation/portfolio";
import { isAdmin, requireOnboardedUser } from "@/server/auth";
import {
  SEARCH_PAGE_SIZE,
  getOwnHiringRestriction,
  listSkills,
  searchTalent,
} from "@/server/portfolio";

export const metadata: Metadata = { title: "Find talent" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function TalentPage({ searchParams }: PageProps<"/talent">) {
  const { profile } = await requireOnboardedUser("/talent");
  const [admin, restriction] = await Promise.all([isAdmin(), getOwnHiringRestriction()]);
  if (profile.account_type !== "client" && !admin) {
    return (
      <>
        <PageHeader title="Find talent" />
        <EmptyState
          icon={<Search className="size-5" aria-hidden="true" />}
          title="For client accounts"
          description="Clients (adults who want to hire) search portfolios here. Learners show up in search by switching their portfolio on."
        />
      </>
    );
  }
  if (restriction && !admin) {
    return (
      <>
        <PageHeader title="Find talent" />
        <EmptyState
          title="Hiring access suspended"
          description={restriction.reason || "A moderator suspended your hiring access."}
        />
      </>
    );
  }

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
  const [skills, found] = await Promise.all([
    listSkills(),
    searchTalent({ ...f, verified: f.verified === "1", page }),
  ]);
  const results = found.slice(0, SEARCH_PAGE_SIZE);
  const hasMore = found.length > SEARCH_PAGE_SIZE;
  const pageLink = (n: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(f))
      if (v !== undefined && k !== "page") qs.set(k, String(v));
    qs.set("page", String(n));
    return `/talent?${qs}`;
  };

  return (
    <>
      <PageHeader
        title="Find talent"
        description="Only adults who switched their portfolio on appear here. Skill levels come from work checked on this site."
      />
      <form
        method="get"
        className="mb-8 grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4"
        role="search"
      >
        <div className="sm:col-span-2">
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
        </div>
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
        <label className="flex min-h-11 items-center gap-2 self-end text-sm">
          <input
            type="checkbox"
            name="verified"
            value="1"
            defaultChecked={f.verified === "1"}
            className="size-4 accent-primary"
          />
          Verified work only
        </label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit">
            <Search className="size-4" aria-hidden="true" /> Search
          </Button>
          <Button asChild variant="ghost">
            <Link href="/talent">Clear filters</Link>
          </Button>
        </div>
      </form>

      <section aria-labelledby="results-title" className="flex flex-col gap-4">
        <h2 id="results-title" className="text-lg font-semibold">
          {results.length ? `Results${page > 1 ? `, page ${page}` : ""}` : "Results"}
        </h2>
        {results.length === 0 ? (
          <EmptyState
            title="Nobody matches these filters"
            description="Try fewer filters or a lower skill level."
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {results.map((r) => (
              <li key={r.username}>
                <Link
                  href={`/u/${r.username}`}
                  className="m-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="block h-12">
                    <CourseCover slug={`person:${r.username}`} />
                  </span>
                  <span className="flex flex-1 flex-col gap-3 p-5">
                    <span className="flex items-start justify-between gap-3">
                      <span className="flex flex-col">
                        <span className="text-lg font-semibold">{r.display_name}</span>
                        <span className="text-sm text-muted-foreground">@{r.username}</span>
                      </span>
                      {r.review_count ? (
                        <span className="flex flex-col items-end gap-0.5 text-xs text-muted-foreground">
                          <Stars value={r.rating ?? 0} />
                          {r.review_count} {r.review_count === 1 ? "review" : "reviews"}
                        </span>
                      ) : null}
                    </span>
                    {r.headline ? <span className="text-sm">{r.headline}</span> : null}
                    <span className="flex flex-wrap gap-2">
                      {r.job_status ? (
                        <Badge
                          variant={r.job_status === "unemployed_looking" ? "success" : "secondary"}
                        >
                          <Briefcase className="size-3.5" aria-hidden="true" />{" "}
                          {jobStatusLabel[r.job_status]}
                        </Badge>
                      ) : null}
                      {r.city || r.country ? (
                        <Badge variant="outline">
                          <MapPin className="size-3.5" aria-hidden="true" />
                          {[r.city, r.country].filter(Boolean).join(", ")}
                        </Badge>
                      ) : null}
                      {r.verified_count ? (
                        <Badge variant="success">
                          <BadgeCheck className="size-3.5" aria-hidden="true" /> {r.verified_count}{" "}
                          verified
                        </Badge>
                      ) : null}
                    </span>
                    {r.top_skills.length ? (
                      <span className="mt-auto text-xs text-muted-foreground">
                        {r.top_skills
                          .slice(0, 4)
                          .map((s) => `${s.name} ${s.level}`)
                          .join(" · ")}
                      </span>
                    ) : null}
                  </span>
                </Link>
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
    </>
  );
}

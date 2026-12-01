import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Handshake, Search, Users } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Avatar } from "@/components/community/avatar";
import { CourseCover } from "@/components/learn/course-cover";
import { Field } from "@/components/forms/field";
import { Stars } from "@/components/portfolio/stars";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { ageInYears } from "@/lib/age";
import { communitySearchSchema } from "@/lib/validation/community";
import { requireOnboardedUser } from "@/server/auth";
import { COMMUNITY_PAGE_SIZE, getOwnCommunitySettings, searchCommunity } from "@/server/community";
import { listSkills } from "@/server/portfolio";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Community" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const connectionLabel = {
  connected: "Connected",
  sent: "Request sent",
  received: "Wants to connect",
} as const;

export default async function CommunityPage({ searchParams }: PageProps<"/community">) {
  await requireOnboardedUser("/community");
  const supabase = await createSupabaseServerClient();
  const { data: dob } = await supabase
    .from("profile_private")
    .select("date_of_birth")
    .maybeSingle();
  // Display only: the database refuses minors whatever this page decides.
  if (!dob?.date_of_birth || ageInYears(dob.date_of_birth) < 18) {
    return (
      <>
        <PageHeader title="Community" />
        <EmptyState
          icon={<Users className="size-5" aria-hidden="true" />}
          title="For members aged 18 and over"
          description="You can still learn, join teams by invite and take part in hackathons."
        />
      </>
    );
  }

  const raw = await searchParams;
  const parsed = communitySearchSchema.safeParse({
    q: one(raw.q),
    skill: one(raw.skill),
    skillLevel: one(raw.skillLevel),
    level: one(raw.level),
    verified: one(raw.verified),
    rating: one(raw.rating),
    open: one(raw.open),
    page: one(raw.page),
  });
  const f = parsed.success ? parsed.data : {};
  const page = f.page ?? 1;
  const [skills, found, mine] = await Promise.all([
    listSkills(),
    searchCommunity({ ...f, verified: f.verified === "1", open: f.open === "1", page }),
    getOwnCommunitySettings(),
  ]);
  const people = found.slice(0, COMMUNITY_PAGE_SIZE);
  const hasMore = found.length > COMMUNITY_PAGE_SIZE;
  const pageLink = (n: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(f))
      if (v !== undefined && k !== "page") qs.set(k, String(v));
    qs.set("page", String(n));
    return `/community?${qs}`;
  };

  return (
    <>
      <PageHeader
        title="Community"
        description="Find people to learn with, build with and hire. Skills and levels come from work checked on this site; ratings come only from real clients."
      />
      {!mine.isListed ? (
        <p className="mb-6 rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
          You are not listed yet.{" "}
          <Link href="/settings/profile#community" className="m-link text-primary">
            Switch on your community profile
          </Link>{" "}
          so others can find you.
        </p>
      ) : null}

      <form
        method="get"
        role="search"
        className="mb-8 grid gap-4 rounded-2xl border border-border bg-muted p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="sm:col-span-2">
          <Field id="cm-q" label="Name, username or headline">
            {(p) => (
              <Input
                {...p}
                name="q"
                defaultValue={f.q ?? ""}
                maxLength={80}
                placeholder="pandas, analyst, ana…"
              />
            )}
          </Field>
        </div>
        <Field id="cm-skill" label="Skill">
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
        <Field id="cm-skill-level" label="Minimum skill level">
          {(p) => (
            <Select
              {...p}
              name="skillLevel"
              defaultValue={f.skillLevel ? String(f.skillLevel) : ""}
            >
              <option value="">Any</option>
              {[2, 3, 5, 8, 10].map((l) => (
                <option key={l} value={l}>
                  Level {l}+
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="cm-level" label="Minimum overall level">
          {(p) => (
            <Select {...p} name="level" defaultValue={f.level ? String(f.level) : ""}>
              <option value="">Any</option>
              {[5, 12, 25, 50].map((l) => (
                <option key={l} value={l}>
                  Level {l}+
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="cm-rating" label="Minimum client rating">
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
        <label className="flex min-h-11 items-center gap-2 self-end text-sm">
          <input
            type="checkbox"
            name="open"
            value="1"
            defaultChecked={f.open === "1"}
            className="size-4 accent-primary"
          />
          Open to collaborate
        </label>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit">
            <Search className="size-4" aria-hidden="true" /> Search
          </Button>
          <Button asChild variant="ghost">
            <Link href="/community">Clear filters</Link>
          </Button>
        </div>
      </form>

      <section aria-labelledby="people-title" className="flex flex-col gap-4">
        <h2 id="people-title" className="text-lg font-semibold">
          People{page > 1 ? `, page ${page}` : ""}
        </h2>
        {people.length === 0 ? (
          <EmptyState
            icon={<Users className="size-5" aria-hidden="true" />}
            title="Nobody matches these filters"
            description="Try fewer filters. Only members who switched their community profile on appear here."
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {people.map((p) => (
              <li key={p.user_id}>
                <Link
                  href={`/people/${p.username}`}
                  className="m-lift flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="block h-14">
                    <CourseCover slug={`person:${p.username}`} />
                  </span>
                  <span className="flex flex-1 flex-col gap-4 px-5 pb-5">
                    <span className="flex items-end gap-3">
                      <Avatar
                        username={p.username}
                        name={p.display_name}
                        hasAvatar={p.has_avatar}
                        size="md"
                        className="-mt-6 border-4 border-card"
                      />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-semibold">{p.display_name}</span>
                        <span className="truncate text-sm text-muted-foreground">
                          @{p.username}
                        </span>
                      </span>
                      <span className="ml-auto rounded-full bg-secondary px-3 py-1 text-sm font-semibold whitespace-nowrap text-secondary-foreground tabular-nums">
                        Level {p.level}
                      </span>
                    </span>
                    {p.headline ? <span className="line-clamp-2 text-sm">{p.headline}</span> : null}
                    {p.top_skills.length ? (
                      <span className="flex flex-wrap gap-1.5">
                        {p.top_skills.slice(0, 4).map((s) => (
                          <span
                            key={s.slug}
                            className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium"
                          >
                            {s.name}{" "}
                            <span className="text-muted-foreground tabular-nums">{s.level}</span>
                          </span>
                        ))}
                      </span>
                    ) : null}
                    <span className="mt-auto flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {p.review_count ? (
                        <span className="inline-flex items-center gap-1">
                          <Stars value={p.rating ?? 0} />
                          {p.review_count}
                        </span>
                      ) : null}
                      {p.verified_count ? (
                        <Badge variant="success">
                          <BadgeCheck className="size-3.5" aria-hidden="true" /> {p.verified_count}{" "}
                          verified
                        </Badge>
                      ) : null}
                      {p.open_to_collaborate ? (
                        <Badge variant="secondary">
                          <Handshake className="size-3.5" aria-hidden="true" /> Open to collaborate
                        </Badge>
                      ) : null}
                      {p.connection ? (
                        <Badge variant="outline">{connectionLabel[p.connection]}</Badge>
                      ) : null}
                    </span>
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

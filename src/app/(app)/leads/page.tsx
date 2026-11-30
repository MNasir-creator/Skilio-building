import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Field } from "@/components/forms/field";
import { OpenLead } from "@/components/leads/lead-forms";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { leadSearchSchema } from "@/lib/validation/leads";
import { requireOnboardedUser } from "@/server/auth";
import { LEADS_PAGE_SIZE, searchLeads } from "@/server/leads";
import { getMyPremium } from "@/server/premium";

export const metadata: Metadata = { title: "Business leads" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function LeadsPage({ searchParams }: PageProps<"/leads">) {
  await requireOnboardedUser("/leads");
  const premium = await getMyPremium();
  if (!premium.isPremium) {
    return (
      <>
        <PageHeader title="Business leads" />
        <EmptyState
          icon={<Building2 className="size-5" aria-hidden="true" />}
          title="Business leads are part of Premium"
          description="Businesses that agreed to be contacted about data work, each checked by our team with its source and permission recorded."
          action={
            <Button asChild>
              <Link href="/premium">See Premium</Link>
            </Button>
          }
        />
      </>
    );
  }
  const raw = await searchParams;
  const parsed = leadSearchSchema.safeParse({
    q: one(raw.q),
    industry: one(raw.industry),
    country: one(raw.country),
    city: one(raw.city),
    page: one(raw.page),
  });
  const f = parsed.success ? parsed.data : {};
  const page = f.page ?? 1;
  const { leads: found, industries, countries, used, limit } = await searchLeads({ ...f, page });
  const leads = found.slice(0, LEADS_PAGE_SIZE);
  const hasMore = found.length > LEADS_PAGE_SIZE;
  const pageLink = (n: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(f))
      if (v !== undefined && k !== "page") qs.set(k, String(v));
    qs.set("page", String(n));
    return `/leads?${qs}`;
  };

  return (
    <>
      <PageHeader
        title="Business leads"
        description="Businesses that agreed to be contacted. Each listing is checked by our team, with its source and permission recorded, and disappears when that permission expires."
      />
      <p className="mb-6 text-sm" aria-live="polite">
        <span className="font-mono font-semibold tabular-nums">
          {used} of {limit}
        </span>{" "}
        leads opened this month. Opening the same lead again does not count.
      </p>
      <form
        method="get"
        role="search"
        className="mb-8 grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Field id="ld-q" label="Business or need">
          {(p) => <Input {...p} name="q" defaultValue={f.q ?? ""} maxLength={80} />}
        </Field>
        <Field id="ld-industry" label="Industry">
          {(p) => (
            <Select {...p} name="industry" defaultValue={f.industry ?? ""}>
              <option value="">Any industry</option>
              {industries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="ld-country" label="Country">
          {(p) => (
            <Select {...p} name="country" defaultValue={f.country ?? ""}>
              <option value="">Any country</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field id="ld-city" label="City">
          {(p) => <Input {...p} name="city" defaultValue={f.city ?? ""} maxLength={60} />}
        </Field>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <Button type="submit">
            <Search className="size-4" aria-hidden="true" /> Search
          </Button>
          <Button asChild variant="ghost">
            <Link href="/leads">Clear filters</Link>
          </Button>
        </div>
      </form>

      <section aria-labelledby="leads-title" className="flex flex-col gap-4">
        <h2 id="leads-title" className="text-lg font-semibold">
          Listings{page > 1 ? `, page ${page}` : ""}
        </h2>
        {leads.length === 0 ? (
          <EmptyState title="No listings match" description="Try fewer filters." />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {leads.map((l) => (
              <li
                key={l.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{l.industry}</Badge>
                  {l.is_sample ? <Badge variant="sample">Sample</Badge> : null}
                  {l.viewed_this_month ? <Badge variant="secondary">Opened</Badge> : null}
                </div>
                <h3 className="text-lg font-semibold">{l.business_name}</h3>
                <p className="text-sm text-muted-foreground">
                  {[l.city, l.country].filter(Boolean).join(", ")}
                </p>
                {l.summary ? <p className="text-sm">{l.summary}</p> : null}
                <p className="text-xs text-muted-foreground">
                  {[l.has_email && "email", l.has_phone && "phone", l.has_website && "website"]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  · valid until {l.expires_on}
                </p>
                <OpenLead leadId={l.id} name={l.business_name} opened={l.viewed_this_month} />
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

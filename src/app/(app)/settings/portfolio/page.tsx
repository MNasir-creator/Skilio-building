import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, FileText, ShieldAlert, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { FormMessage } from "@/components/forms/form-message";
import {
  AddItemForm,
  AddQualificationForm,
  ContactForm,
  FileUpload,
  PortfolioSettingsForm,
} from "@/components/portfolio/portfolio-forms";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { ageInYears } from "@/lib/age";
import { requireOnboardedUser } from "@/server/auth";
import { deletePortfolioEntryAction } from "@/server/actions/portfolio";
import { getOwnPortfolio } from "@/server/portfolio";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Portfolio" };

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-lg font-semibold">
          {title}
        </h2>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

const kb = (n: number) =>
  n < 1024 * 1024
    ? `${Math.max(1, Math.round(n / 1024))} KB`
    : `${(n / 1024 / 1024).toFixed(1)} MB`;

export default async function PortfolioSettingsPage() {
  const { user, profile } = await requireOnboardedUser("/settings/portfolio");
  const supabase = await createSupabaseServerClient();
  const [p, { data: dob }] = await Promise.all([
    getOwnPortfolio(),
    supabase.from("profile_private").select("date_of_birth").maybeSingle(),
  ]);
  // Display only: the database refuses a minor's portfolio whatever the page says.
  const canPublish =
    profile.account_type === "learner" && dob?.date_of_birth
      ? ageInYears(dob.date_of_birth) >= 18
      : false;
  const filesFor = (key: "item_id" | "qualification_id", id: string) =>
    p.files.filter((f) => f[key] === id);
  const fileList = (files: typeof p.files) =>
    files.length ? (
      <ul className="flex flex-col gap-1">
        {files.map((f) => (
          <li key={f.id} className="flex items-center justify-between gap-2 text-sm">
            <a
              href={`/api/portfolio-files/${f.id}`}
              className="m-link inline-flex min-w-0 items-center gap-1.5 text-primary"
            >
              <FileText className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{f.file_name}</span>
            </a>
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              {kb(f.size_bytes)}
              <ActionButton
                action={deletePortfolioEntryAction}
                fields={{ kind: "file", id: f.id }}
                variant="ghost"
                confirm="Delete this file?"
                aria-label={`Delete ${f.file_name}`}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </ActionButton>
            </span>
          </li>
        ))}
      </ul>
    ) : null;

  return (
    <>
      <PageHeader
        title="Portfolio"
        description="Private until you switch it on. Verified projects and hackathon medals are added for you; everything else you add here."
      />
      <div className="flex max-w-3xl flex-col gap-6">
        {p.hiddenByAdmin ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm"
          >
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
            <p>
              A moderator hid your portfolio{p.hiddenReason ? `: ${p.hiddenReason}` : "."} Nobody
              else can see it until they restore it.
            </p>
          </div>
        ) : null}
        {p.isPublic && !p.hiddenByAdmin && profile.username ? (
          <FormMessage state={{ status: "success", message: "Your portfolio is switched on." }} />
        ) : null}
        {profile.username ? (
          <Link
            href={`/u/${profile.username}`}
            className="m-link inline-flex w-fit items-center gap-1 text-sm text-primary"
          >
            See your portfolio page <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
        ) : null}

        <Section id="profile-title" title="Profile and visibility">
          <PortfolioSettingsForm canPublish={canPublish} initial={p} />
        </Section>

        <Section
          id="contact-title"
          title="Contact details"
          description="Never shown on your page. A client sees them only after you accept their request, and loses them if either of you blocks the other."
        >
          <ContactForm initial={p.contact ?? { email: user.email ?? "", phone: "" }} />
        </Section>

        <Section
          id="projects-title"
          title="Projects"
          description="Work you want clients to see. Attach PDFs or images (up to 10 MB each, 20 files in all)."
        >
          {p.items.length ? (
            <ul className="flex flex-col gap-3">
              {p.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 rounded-lg border border-border p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium break-words">{item.title}</p>
                      {item.description ? (
                        <p className="text-sm whitespace-pre-line text-muted-foreground">
                          {item.description}
                        </p>
                      ) : null}
                      {item.url ? (
                        <a
                          href={item.url}
                          className="m-link text-sm break-all text-primary"
                          rel="noopener noreferrer nofollow"
                          target="_blank"
                        >
                          {item.url}
                        </a>
                      ) : null}
                    </div>
                    <ActionButton
                      action={deletePortfolioEntryAction}
                      fields={{ kind: "item", id: item.id }}
                      variant="ghost"
                      confirm="Delete this project and its files?"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </ActionButton>
                  </div>
                  {fileList(filesFor("item_id", item.id))}
                  <FileUpload
                    target="item"
                    targetId={item.id}
                    label={`Attach file to ${item.title}`}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No projects yet.</p>
          )}
          <div className="border-t border-border pt-4">
            <AddItemForm />
          </div>
        </Section>

        <Section
          id="quals-title"
          title="Qualifications"
          description="Degrees, diplomas and certificates. Attach a proof file if you like."
        >
          {p.qualifications.length ? (
            <ul className="flex flex-col gap-3">
              {p.qualifications.map((q) => (
                <li key={q.id} className="flex flex-col gap-2 rounded-lg border border-border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0">
                      <span className="font-medium">{q.title}</span>
                      <span className="block text-sm text-muted-foreground">
                        {[q.institution, q.year].filter(Boolean).join(" · ")}
                      </span>
                    </p>
                    <ActionButton
                      action={deletePortfolioEntryAction}
                      fields={{ kind: "qualification", id: q.id }}
                      variant="ghost"
                      confirm="Delete this qualification and its files?"
                      aria-label={`Delete ${q.title}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </ActionButton>
                  </div>
                  {fileList(filesFor("qualification_id", q.id))}
                  <FileUpload
                    target="qualification"
                    targetId={q.id}
                    label={`Attach file to ${q.title}`}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No qualifications yet.</p>
          )}
          <div className="border-t border-border pt-4">
            <AddQualificationForm />
          </div>
        </Section>
        <p className="text-sm text-muted-foreground">
          <Badge variant="outline">{p.files.length} / 20 files</Badge>
        </p>
      </div>
    </>
  );
}

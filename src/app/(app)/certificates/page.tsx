import type { Metadata } from "next";
import Link from "next/link";
import { Award, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireOnboardedUser } from "@/server/auth";
import { claimCertificateAction } from "@/server/actions/premium";
import { getCertificatePage } from "@/server/certificates";
import { getMyPremium } from "@/server/premium";

export const metadata: Metadata = { title: "Certificates" };

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function CertificatesPage() {
  await requireOnboardedUser("/certificates");
  const [{ certificates, claimable }, premium] = await Promise.all([
    getCertificatePage(),
    getMyPremium(),
  ]);
  return (
    <>
      <PageHeader
        title="Certificates"
        description="A certificate for each finished course or mentor-verified project. Share its code: anyone can check it on the public verification page."
      />
      <div className="flex flex-col gap-10">
        <section aria-labelledby="claim-title" className="flex flex-col gap-4">
          <h2 id="claim-title" className="text-lg font-semibold">
            Ready to claim
          </h2>
          {claimable.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Finish a course or get a project verified to earn a certificate.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {claimable.map((c) => (
                <li
                  key={`${c.kind}:${c.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3"
                >
                  <span className="flex items-center gap-2">
                    <Badge variant="outline">{c.kind === "course" ? "Course" : "Project"}</Badge>
                    <span className="font-medium">{c.title}</span>
                  </span>
                  {premium.isPremium ? (
                    <ActionButton
                      action={claimCertificateAction}
                      fields={{ kind: c.kind, subjectId: c.id }}
                      variant="default"
                      aria-label={`Claim certificate for ${c.title}`}
                      pendingLabel="Issuing…"
                    >
                      Claim certificate
                    </ActionButton>
                  ) : (
                    <Button asChild variant="outline" size="sm">
                      <Link href="/premium">Get Premium to claim</Link>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="mine-title" className="flex flex-col gap-4">
          <h2 id="mine-title" className="text-lg font-semibold">
            Your certificates
          </h2>
          {certificates.length === 0 ? (
            <EmptyState
              icon={<Award className="size-5" aria-hidden="true" />}
              title="No certificates yet"
              description="Claimed certificates appear here with their codes."
            />
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {certificates.map((c) => (
                <li
                  key={c.code}
                  className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
                >
                  <span className="flex items-center gap-2">
                    <Award className="size-5 text-primary" aria-hidden="true" />
                    <span className="font-semibold">{c.title}</span>
                  </span>
                  <span className="font-mono text-sm tracking-wider">{c.code}</span>
                  <span className="text-xs text-muted-foreground">
                    Issued {dateFmt.format(new Date(c.issued_at))}
                    {c.revoked_at ? " · revoked" : ""}
                  </span>
                  <Link
                    href={`/verify/${c.code}`}
                    className="m-link inline-flex w-fit items-center gap-1 text-sm text-primary"
                  >
                    Public verification page{" "}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

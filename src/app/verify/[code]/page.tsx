import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Award, ShieldAlert, ShieldCheck } from "lucide-react";
import { verifyCertificate } from "@/server/certificates";

export const metadata: Metadata = { title: "Certificate", robots: { index: false } };

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default async function CertificateVerificationPage({ params }: PageProps<"/verify/[code]">) {
  const { code } = await params;
  const c = await verifyCertificate(code);
  if (!c) notFound();
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-16 sm:px-6">
      {c.revoked ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 font-medium"
        >
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
          <span>
            Revoked{c.revoked_at ? ` on ${dateFmt.format(new Date(c.revoked_at))}` : ""}. This
            certificate is no longer valid
            {c.revoked_reason ? `: ${c.revoked_reason}` : "."}
          </span>
        </p>
      ) : (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success/40 bg-success/5 px-4 py-3 font-medium"
        >
          <ShieldCheck className="size-5 text-success-foreground" aria-hidden="true" /> Valid
          certificate
        </p>
      )}
      <article className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-8">
        <Award className="size-10 text-primary" aria-hidden="true" />
        <p className="text-sm tracking-wide text-muted-foreground uppercase">
          {c.kind === "course" ? "Course completed" : "Project verified by a mentor"}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{c.title}</h1>
        <p className="text-lg">
          Awarded to <span className="font-semibold">{c.holder_name}</span>
        </p>
        <dl className="grid grid-cols-2 gap-2 border-t border-border pt-4 text-sm">
          <dt className="text-muted-foreground">Issued</dt>
          <dd>{dateFmt.format(new Date(c.issued_at))}</dd>
          <dt className="text-muted-foreground">Code</dt>
          <dd className="font-mono tracking-wider">{c.code}</dd>
        </dl>
      </article>
      <Link href="/verify" className="m-link w-fit text-sm text-primary">
        Check another code
      </Link>
    </div>
  );
}

import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { RevokeCertificateForm } from "@/components/premium/revoke-certificate-form";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Certificates (admin)" };

export default async function AdminCertificatesPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader
        title="Certificates"
        description="Revoke a certificate issued by mistake or for copied work. Its public page then says it is revoked, with your reason."
      />
      <div className="max-w-xl rounded-xl border border-border bg-card p-5">
        <RevokeCertificateForm />
      </div>
    </>
  );
}

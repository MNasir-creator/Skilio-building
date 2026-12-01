import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { CompanyForm } from "@/components/portfolio/portfolio-forms";
import { EmptyState } from "@/components/states/empty-state";
import { requireOnboardedUser } from "@/server/auth";
import { getOwnCompany } from "@/server/portfolio";

export const metadata: Metadata = { title: "Company" };

export default async function CompanySettingsPage() {
  const { profile } = await requireOnboardedUser("/settings/company");
  if (profile.account_type !== "client") {
    return (
      <>
        <PageHeader title="Company" />
        <EmptyState
          title="For client accounts"
          description="Client accounts (adults who want to hire) add their company details here."
        />
      </>
    );
  }
  return (
    <>
      <PageHeader
        title="Company"
        description="Learners see this name on your hire requests and reviews."
      />
      <div className="max-w-xl rounded-2xl border border-border bg-card p-5">
        <CompanyForm initial={await getOwnCompany()} />
      </div>
    </>
  );
}

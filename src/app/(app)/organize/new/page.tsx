import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { HackathonForm } from "@/components/hackathons/hackathon-forms";
import { EmptyState } from "@/components/states/empty-state";
import { utcToZonedLocal } from "@/lib/timezones";
import { requireOnboardedUser } from "@/server/auth";
import { canCreateHackathons } from "@/server/hackathons";

export const metadata: Metadata = { title: "New hackathon" };

const DAY = 86_400_000;

export default async function NewHackathonPage() {
  const { profile } = await requireOnboardedUser("/organize/new");
  if (!(await canCreateHackathons())) {
    return (
      <EmptyState
        title="For company accounts"
        description="Only company accounts and admins can create hackathons."
      />
    );
  }
  // Sensible starting dates: registration opens tomorrow, building runs two weeks.
  const hour = new Date();
  hour.setUTCMinutes(0, 0, 0);
  const start = new Date(hour.getTime() + 3_600_000 + DAY);
  const at = (offset: number) =>
    utcToZonedLocal(new Date(start.getTime() + offset), profile.timezone);
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-2 text-sm text-muted-foreground">
        <Link href="/organize" className="m-link hover:text-foreground">
          Organise
        </Link>
      </nav>
      <PageHeader
        title="New hackathon"
        description="Save a draft first. Add the rubric and judges, then send it to an admin for approval."
      />
      <div className="max-w-2xl">
        <HackathonForm
          timeZone={profile.timezone}
          initial={{
            title: "",
            slug: "",
            organizerName: profile.display_name ?? "",
            summary: "",
            briefMd: "",
            prizesMd: "",
            registrationOpens: at(0),
            registrationCloses: at(7 * DAY),
            submissionDeadline: at(14 * DAY),
            allowSolo: true,
            minTeamSize: 1,
            maxTeamSize: 4,
          }}
        />
      </div>
    </>
  );
}

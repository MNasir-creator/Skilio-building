import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, CheckCircle2, Circle, EyeOff, Inbox, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ActionButton } from "@/components/teams/action-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ageInYears } from "@/lib/age";
import { jobStatusLabel } from "@/lib/validation/portfolio";
import { requireOnboardedUser } from "@/server/auth";
import { setHireVisibilityAction } from "@/server/actions/portfolio";
import { getOwnSkills } from "@/server/game";
import { getOwnPortfolio, listMyRequests } from "@/server/portfolio";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Get hired" };

function Check({ done, children }: { done: boolean; children: React.ReactNode }) {
  const Icon = done ? CheckCircle2 : Circle;
  return (
    <li className="flex items-start gap-2 text-sm">
      <Icon
        className={
          done
            ? "mt-0.5 size-4 shrink-0 text-primary"
            : "mt-0.5 size-4 shrink-0 text-muted-foreground"
        }
        aria-hidden="true"
      />
      <span>
        <span className="sr-only">{done ? "Done: " : "To do: "}</span>
        {children}
      </span>
    </li>
  );
}

export default async function GetHiredPage() {
  const { profile } = await requireOnboardedUser("/get-hired");

  if (profile.account_type !== "learner") {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="Get hired"
          description="This page is for learner accounts. To find people to hire, use the Hire portal."
        />
        <Button asChild>
          <Link href="/hire">Open Hire portal</Link>
        </Button>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const [p, skills, requests, { data: dob }] = await Promise.all([
    getOwnPortfolio(),
    getOwnSkills(),
    listMyRequests(),
    supabase.from("profile_private").select("date_of_birth").maybeSingle(),
  ]);
  // Display only: the database refuses a minor's listing whatever this page says.
  const adult = dob?.date_of_birth ? ageInYears(dob.date_of_birth) >= 18 : false;
  const listed = p.isPublic && !p.hiddenByAdmin && adult;
  const earned = skills.filter((s) => s.xp > 0);
  const incoming = requests.filter((r) => r.role === "learner");
  const waiting = incoming.filter((r) => r.status === "pending").length;
  const active = incoming.filter((r) => r.status === "accepted").length;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <PageHeader
        title="Get hired"
        description="Let people who hire find you, then chat and video call with them about work."
      />

      <section
        aria-labelledby="visibility"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="visibility" className="text-lg font-semibold">
            Can hirers find you?
          </h2>
          {listed ? (
            <Badge variant="success">Visible to hirers</Badge>
          ) : (
            <Badge variant="outline">Hidden</Badge>
          )}
        </div>
        {!adult ? (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Hiring is for adults only. You can be shown to hirers from your 18th birthday. Keep
            learning until then: everything you earn will be on your profile.
          </p>
        ) : p.hiddenByAdmin ? (
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />A moderator has hidden
            your portfolio
            {p.hiddenReason ? `: ${p.hiddenReason}` : "."} Contact support to have it checked.
          </p>
        ) : listed ? (
          <>
            <p className="text-sm text-muted-foreground">
              People who hire can see your portfolio, your skills and your verified work, and can
              send you a hire request. Your email and phone stay private until you accept one.
            </p>
            <div className="flex flex-wrap gap-2">
              {profile.username ? (
                <Button asChild size="sm">
                  <Link href={`/u/${profile.username}`}>See what hirers see</Link>
                </Button>
              ) : null}
              <ActionButton
                action={setHireVisibilityAction}
                fields={{ on: "0" }}
                pendingLabel="Hiding…"
              >
                Hide me from hirers
              </ActionButton>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              You are hidden. Switch this on and people who hire can find you by your skills, look
              at your portfolio and send you a hire request. You can switch it off any time.
            </p>
            <ActionButton
              action={setHireVisibilityAction}
              fields={{ on: "1" }}
              variant="default"
              size="default"
              pendingLabel="Switching on…"
            >
              <Briefcase className="size-4" aria-hidden="true" />
              Let hirers find me
            </ActionButton>
          </>
        )}
      </section>

      <section
        aria-labelledby="stand-out"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
      >
        <h2 id="stand-out" className="text-lg font-semibold">
          Stand out to hirers
        </h2>
        <ul className="flex flex-col gap-2">
          <Check done={p.headline.trim().length > 0}>
            Write a headline, for example &quot;Python developer who builds data tools&quot;.
          </Check>
          <Check done={p.jobStatus !== null}>
            Say what you are looking for
            {p.jobStatus ? ` (now: ${jobStatusLabel[p.jobStatus]})` : ""}.
          </Check>
          <Check done={p.country.trim().length > 0}>Add your country.</Check>
          <Check done={earned.length > 0}>
            Earn skill levels by finishing lessons and problems
            {earned.length ? ` (${earned.length} so far)` : ""}. Hirers search by skill.
          </Check>
        </ul>
        <div>
          <Button asChild variant="outline" size="sm">
            <Link href="/settings/portfolio">Edit your portfolio</Link>
          </Button>
        </div>
      </section>

      <section
        aria-labelledby="your-requests"
        className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5"
      >
        <h2 id="your-requests" className="text-lg font-semibold">
          Hire requests
        </h2>
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Inbox className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {incoming.length === 0
            ? "No hire requests yet. When a hirer sends one, it shows here and you get a notification."
            : `${waiting} waiting for your answer, ${active} accepted. Accept a request to chat and video call with the hirer.`}
        </p>
        <div>
          <Button asChild variant="outline" size="sm">
            <Link href="/requests">Open hire requests</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

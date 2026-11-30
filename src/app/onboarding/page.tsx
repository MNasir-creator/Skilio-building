import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { supportedTimeZones } from "@/lib/timezones";
import { getOwnProfile, requireUser } from "@/server/auth";

export const metadata: Metadata = { title: "Set up your account" };
export const instant = false;

export default async function OnboardingPage() {
  await requireUser("/onboarding");
  const profile = await getOwnProfile();
  if (profile?.onboarded_at) redirect("/dashboard");

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12 sm:py-20">
      <AuthCard
        title="Set up your account"
        description="A few details before you start. Only you can see them."
      >
        <OnboardingForm timeZones={supportedTimeZones()} />
      </AuthCard>
    </div>
  );
}

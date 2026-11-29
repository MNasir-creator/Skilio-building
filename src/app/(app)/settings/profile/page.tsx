import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ProfileForm } from "@/components/app/profile-form";
import { Card } from "@/components/ui/card";
import { requireOnboardedUser } from "@/server/auth";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfileSettingsPage() {
  const { profile, user } = await requireOnboardedUser("/settings/profile");
  return (
    <>
      <PageHeader
        title="Profile"
        description="Private by default. Only you can see this for now."
      />
      <Card className="max-w-2xl">
        <dl className="grid gap-4 border-b border-border pb-6 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Username</dt>
            <dd className="mt-1 font-medium">@{profile.username}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Email</dt>
            <dd className="mt-1 truncate font-medium">{user.email ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Account type</dt>
            <dd className="mt-1 font-medium capitalize">{profile.account_type}</dd>
          </div>
        </dl>
        <ProfileForm displayName={profile.display_name ?? ""} bio={profile.bio ?? ""} />
      </Card>
    </>
  );
}

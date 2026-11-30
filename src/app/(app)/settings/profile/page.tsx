import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { ProfileForm } from "@/components/app/profile-form";
import { Avatar } from "@/components/community/avatar";
import { AvatarForm, CommunitySettingsForm } from "@/components/community/community-forms";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ageInYears } from "@/lib/age";
import { requireOnboardedUser } from "@/server/auth";
import { getOwnCommunitySettings } from "@/server/community";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfileSettingsPage() {
  const { profile, user } = await requireOnboardedUser("/settings/profile");
  const supabase = await createSupabaseServerClient();
  const [community, { data: dob }] = await Promise.all([
    getOwnCommunitySettings(),
    supabase.from("profile_private").select("date_of_birth").maybeSingle(),
  ]);
  // Display only: the database refuses minors and client accounts whatever this says.
  const canList =
    profile.account_type === "learner" &&
    Boolean(dob?.date_of_birth) &&
    ageInYears(dob!.date_of_birth) >= 18;
  const name = profile.display_name ?? profile.username ?? "";
  return (
    <>
      <PageHeader
        title="Profile"
        description="Private by default. Others see your profile only if you switch on Community or your hiring portfolio."
      />
      <div className="flex max-w-2xl flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Picture</CardTitle>
            <CardDescription>
              Shown on your dashboard, and to people who can see your profile, your teammates and
              your connections.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Avatar
              username={profile.username ?? ""}
              name={name}
              hasAvatar={Boolean(profile.avatar_path)}
              version={profile.avatar_path?.split("/").pop()}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <AvatarForm hasAvatar={Boolean(profile.avatar_path)} />
            </div>
          </CardContent>
        </Card>
        <Card>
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
        <Card id="community">
          <CardHeader>
            <CardTitle>Community</CardTitle>
            <CardDescription>
              {community.hiddenByAdmin
                ? "A moderator hid your community profile. Nobody else can see it until they restore it."
                : "Let other members find you, see your stats and skills, and ask to connect."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CommunitySettingsForm canList={canList} initial={community} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

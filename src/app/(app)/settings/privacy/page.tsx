import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { PrivacyForm } from "@/components/app/privacy-form";
import { TimezoneForm } from "@/components/app/timezone-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { nextTimezoneChangeDate, supportedTimeZones } from "@/lib/timezones";
import { requireOnboardedUser } from "@/server/auth";
import { getGameSettings, settingValue } from "@/server/game";
import { ActionButton } from "@/components/teams/action-button";
import { unblockAction } from "@/server/actions/portfolio";
import { listMyBlocks } from "@/server/portfolio";
import { createSupabaseServerClient } from "@/server/supabase/server";

export const metadata: Metadata = { title: "Privacy and time zone" };

export default async function PrivacySettingsPage() {
  const { profile } = await requireOnboardedUser("/settings/privacy");
  const supabase = await createSupabaseServerClient();
  const { data: privacy } = await supabase
    .from("privacy_settings")
    .select("leaderboard_visible")
    .maybeSingle<{ leaderboard_visible: boolean }>();

  const [settings, blocked] = await Promise.all([getGameSettings(), listMyBlocks()]);
  const cooldownDays = settingValue(settings, "streak.timezone_cooldown_days", 30);
  const nextChange = nextTimezoneChangeDate(profile.timezone_changed_at, new Date(), cooldownDays);

  return (
    <>
      <PageHeader
        title="Privacy and time zone"
        description="Everything is private until you choose otherwise."
      />
      <div className="grid max-w-2xl gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Visibility</CardTitle>
            <CardDescription>Choose what other people can see.</CardDescription>
          </CardHeader>
          <PrivacyForm leaderboardVisible={privacy?.leaderboard_visible ?? false} />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Time zone</CardTitle>
            <CardDescription>Decides when your day starts for streaks.</CardDescription>
          </CardHeader>
          <TimezoneForm
            current={profile.timezone}
            timeZones={supportedTimeZones()}
            nextChange={nextChange}
            cooldownDays={cooldownDays}
          />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Blocked people</CardTitle>
            <CardDescription>
              People you blocked cannot see your portfolio or send you requests, and you do not see
              theirs.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {blocked.length ? (
              <ul className="flex flex-col gap-2">
                {blocked.map((b) => (
                  <li key={b.id} className="flex items-center justify-between gap-3">
                    <span>@{b.username}</span>
                    <ActionButton
                      action={unblockAction}
                      fields={{ userId: b.id }}
                      variant="ghost"
                      aria-label={`Unblock @${b.username}`}
                    >
                      Unblock
                    </ActionButton>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">You have not blocked anyone.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

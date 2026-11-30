import type { Metadata } from "next";
import { GameSettingForm } from "@/components/admin/game-setting-form";
import { PageHeader } from "@/components/app/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { GAME_SETTING_LIMITS } from "@/lib/validation/game";
import { requireAdmin } from "@/server/auth";
import { getGameSettings } from "@/server/game";

export const metadata: Metadata = { title: "Game settings" };

const groups = [
  { prefix: "xp.", title: "XP per event" },
  { prefix: "streak.", title: "Streaks and freezes" },
  { prefix: "points.", title: "Points and levels" },
  { prefix: "level.", title: "" },
  { prefix: "medal.", title: "Medals" },
  { prefix: "premium.", title: "Premium prices (US cents, new checkouts only)" },
  { prefix: "ai.", title: "AI Tutor Plus limits (budget in US cents)" },
  { prefix: "leads.", title: "Business leads" },
];

export default async function GameSettingsPage() {
  await requireAdmin();
  const settings = await getGameSettings();

  return (
    <>
      <PageHeader
        title="Game settings"
        description="XP values apply to new awards only. Changing points, levels or medals recalculates every learner from the XP ledger. Every change is in the audit log."
      />
      {settings.length === 0 ? (
        <EmptyState
          title="No game settings found"
          description="The gamification migration has not been applied."
        />
      ) : (
        <div className="flex flex-col gap-6">
          {groups
            .filter((g) => g.title)
            .map((g) => {
              const prefixes = g.prefix === "points." ? ["points.", "level."] : [g.prefix];
              const rows = settings.filter((s) => prefixes.some((p) => s.key.startsWith(p)));
              return (
                <section
                  key={g.prefix}
                  aria-labelledby={`group-${g.prefix}`}
                  className="rounded-xl border border-border bg-card px-5 py-2"
                >
                  <h2 id={`group-${g.prefix}`} className="pt-3 font-semibold">
                    {g.title}
                  </h2>
                  <div className="divide-y divide-border">
                    {rows.map((s) => {
                      const limits = GAME_SETTING_LIMITS[s.key] ?? { min: 0, max: 100000 };
                      return (
                        <GameSettingForm
                          key={s.key}
                          settingKey={s.key}
                          value={s.value}
                          description={s.description || s.key}
                          min={limits.min}
                          max={limits.max}
                        />
                      );
                    })}
                  </div>
                </section>
              );
            })}
        </div>
      )}
    </>
  );
}

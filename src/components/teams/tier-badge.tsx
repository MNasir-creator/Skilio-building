import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TeamTier } from "@/server/teams";

const styles: Record<TeamTier, string> = {
  none: "bg-muted text-muted-foreground",
  bronze: "bg-bronze/15 text-bronze",
  silver: "bg-silver/15 text-silver",
  gold: "bg-gold/15 text-gold",
};
const labels: Record<TeamTier, string> = {
  none: "No tier yet",
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
};

export function TierBadge({ tier }: { tier: TeamTier }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[tier],
      )}
    >
      <Shield className="size-3.5" aria-hidden="true" />
      {labels[tier]}
    </span>
  );
}

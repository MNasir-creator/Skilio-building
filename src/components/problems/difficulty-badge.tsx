import { cn } from "@/lib/utils";
import type { Difficulty } from "@/server/problems";

const styles: Record<Difficulty, string> = {
  easy: "text-success-foreground bg-success/12",
  medium: "text-warning-foreground bg-warning/15",
  hard: "text-destructive bg-destructive/10",
};
const labels: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        styles[difficulty],
      )}
    >
      {labels[difficulty]}
    </span>
  );
}

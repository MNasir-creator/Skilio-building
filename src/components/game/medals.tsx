import { Lock, Medal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MedalView {
  medal: "bronze" | "silver" | "gold";
  earned: boolean;
  requirement: string;
}

const tone: Record<MedalView["medal"], string> = {
  bronze: "bg-bronze/15 text-bronze",
  silver: "bg-silver/15 text-silver",
  gold: "bg-gold/15 text-gold",
};
const names = { bronze: "Bronze", silver: "Silver", gold: "Gold" } as const;

export function Medals({ medals }: { medals: MedalView[] }) {
  return (
    <section
      aria-labelledby="medals-title"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <h2 id="medals-title" className="text-sm font-medium text-muted-foreground">
        Medals
      </h2>
      <ul className="flex flex-col gap-3">
        {medals.map((m) => (
          <li key={m.medal} className="flex items-center gap-3">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full",
                m.earned ? tone[m.medal] : "bg-muted text-muted-foreground",
              )}
            >
              {m.earned ? (
                <Medal className="size-5" aria-hidden="true" />
              ) : (
                <Lock className="size-4" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="font-medium">
                {names[m.medal]}
                <span className="sr-only">{m.earned ? ": earned" : ": not earned yet"}</span>
              </p>
              <p className="text-sm text-muted-foreground">{m.requirement}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

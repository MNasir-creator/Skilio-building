import { CalendarClock, Medal, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { HackathonPhase } from "@/lib/validation/hackathons";

const phaseLabel: Record<HackathonPhase, string> = {
  upcoming: "Opens soon",
  registration: "Registration open",
  building: "Building",
  judging: "Judging",
  results: "Results out",
  cancelled: "Cancelled",
  unpublished: "Not public yet",
};

const phaseVariant: Record<
  HackathonPhase,
  "default" | "secondary" | "outline" | "success" | "danger" | "warning"
> = {
  upcoming: "outline",
  registration: "success",
  building: "default",
  judging: "warning",
  results: "secondary",
  cancelled: "danger",
  unpublished: "outline",
};

export function PhaseBadge({ phase }: { phase: HackathonPhase }) {
  return <Badge variant={phaseVariant[phase]}>{phaseLabel[phase]}</Badge>;
}

const statusLabel = {
  draft: "Draft",
  pending_review: "Waiting for admin approval",
  published: "Published",
  results_published: "Results published",
  cancelled: "Cancelled",
} as const;

export function StatusBadge({ status }: { status: keyof typeof statusLabel }) {
  const variant =
    status === "published" || status === "results_published"
      ? "success"
      : status === "pending_review"
        ? "warning"
        : status === "cancelled"
          ? "danger"
          : "outline";
  return <Badge variant={variant}>{statusLabel[status]}</Badge>;
}

export function formatWhen(at: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
    timeZoneName: "short",
  }).format(new Date(at));
}

/** The three dates that the database enforces, with the current step marked. */
export function Timeline({
  opens,
  closes,
  deadline,
  phase,
  timeZone,
}: {
  opens: string;
  closes: string;
  deadline: string;
  phase: HackathonPhase;
  timeZone: string;
}) {
  const steps = [
    { label: "Registration opens", at: opens, active: phase === "upcoming" },
    { label: "Registration closes", at: closes, active: phase === "registration" },
    { label: "Submission deadline", at: deadline, active: phase === "building" },
  ];
  return (
    <ol className="grid gap-3 sm:grid-cols-3">
      {steps.map((s) => (
        <li
          key={s.label}
          className={cn(
            "flex flex-col gap-1 rounded-xl border bg-card p-4",
            s.active ? "border-primary/50 ring-1 ring-primary/30" : "border-border",
          )}
          aria-current={s.active ? "step" : undefined}
        >
          <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <CalendarClock className="size-3.5" aria-hidden="true" />
            {s.label}
          </span>
          <time dateTime={s.at} className="font-medium tabular-nums">
            {formatWhen(s.at, timeZone)}
          </time>
        </li>
      ))}
    </ol>
  );
}

const medalStyle = {
  gold: "bg-warning/20 text-warning-foreground border-warning/40",
  silver: "bg-secondary text-secondary-foreground border-border",
  bronze: "bg-accent text-accent-foreground border-primary/30",
} as const;

export function MedalBadge({ medal }: { medal: "gold" | "silver" | "bronze" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
        medalStyle[medal],
      )}
    >
      {medal === "gold" ? (
        <Trophy className="size-3.5" aria-hidden="true" />
      ) : (
        <Medal className="size-3.5" aria-hidden="true" />
      )}
      {medal}
    </span>
  );
}

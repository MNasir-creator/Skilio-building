import { ArrowRight, Box, Code2, Database, ListChecks, ShieldCheck } from "lucide-react";

/** How Submit is graded: one input, one sandbox, three outcomes. Still, no motion. */

const lanes = [
  {
    Icon: ListChecks,
    title: "Hidden tests",
    text: "Checked against answers your browser never sees.",
  },
  {
    Icon: ShieldCheck,
    title: "Pass or fail decided by us",
    text: "Our server compares the output, not your code.",
  },
  {
    Icon: Database,
    title: "XP recorded once",
    text: "An append-only ledger. Solving twice earns nothing extra.",
  },
] as const;

function Node({
  Icon,
  title,
  text,
  strong = false,
}: {
  Icon: typeof Box;
  title: string;
  text: string;
  strong?: boolean;
}) {
  return (
    <div
      className={
        strong
          ? "rounded-xl border border-primary/40 bg-accent p-5 text-accent-foreground"
          : "rounded-xl border border-border bg-card p-5"
      }
    >
      <Icon className="size-5" aria-hidden="true" />
      <p className="mt-3 font-medium">{title}</p>
      <p className={strong ? "mt-1 text-sm opacity-80" : "mt-1 text-sm text-muted-foreground"}>
        {text}
      </p>
    </div>
  );
}

export function GradingDiagram() {
  return (
    <ol className="grid items-center gap-4 lg:grid-cols-[1fr_auto_1.15fr_auto_1.4fr]">
      <li>
        <Node
          Icon={Code2}
          title="You press Submit"
          text="Your Python code is sent to our server."
        />
      </li>
      <li aria-hidden="true" className="flex justify-center text-muted-foreground">
        <ArrowRight className="size-5 rotate-90 lg:rotate-0" />
      </li>
      <li>
        <Node
          Icon={Box}
          strong
          title="Isolated sandbox"
          text="No network, no secrets, strict time and memory limits."
        />
      </li>
      <li aria-hidden="true" className="flex justify-center text-muted-foreground">
        <ArrowRight className="size-5 rotate-90 lg:rotate-0" />
      </li>
      <li>
        <ul className="grid gap-3">
          {lanes.map((lane) => (
            <li key={lane.title} className="flex gap-3 rounded-xl border border-border bg-card p-4">
              <lane.Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">{lane.title}</p>
                <p className="text-sm text-muted-foreground">{lane.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </li>
    </ol>
  );
}

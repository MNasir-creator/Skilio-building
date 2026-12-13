import Link from "next/link";
import { CheckCircle2, Circle, CircleDashed, CircleDot } from "lucide-react";
import { ProgressBar } from "@/components/learn/progress-bar";
import { Badge } from "@/components/ui/badge";
import type { TrackStatus, TrackTreeNode } from "@/lib/tracks";
import { cn } from "@/lib/utils";

const STATUS_TEXT: Record<TrackStatus, string> = {
  done: "Completed",
  "in-progress": "In progress",
  "not-started": "Not started",
  "coming-soon": "Coming soon",
};

function StatusIcon({ status }: { status: TrackStatus }) {
  const common = "size-6 shrink-0";
  if (status === "done")
    return <CheckCircle2 className={cn(common, "text-primary")} aria-hidden="true" />;
  if (status === "in-progress")
    return <CircleDot className={cn(common, "text-primary")} aria-hidden="true" />;
  if (status === "coming-soon")
    return <CircleDashed className={cn(common, "text-muted-foreground")} aria-hidden="true" />;
  return <Circle className={cn(common, "text-muted-foreground")} aria-hidden="true" />;
}

function CourseCard({ node, signedIn }: { node: TrackTreeNode; signedIn: boolean }) {
  return (
    <div
      data-testid="track-course"
      data-status={node.status}
      className={cn(
        "relative flex gap-4 rounded-2xl border bg-card p-4 transition-colors sm:p-5",
        node.isNext ? "border-primary ring-2 ring-primary/25" : "border-border",
        node.available && "hover:border-primary/60",
      )}
    >
      <StatusIcon status={node.status} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-lg font-bold">
            {node.available ? (
              <Link
                href={`/learn/${node.path}`}
                className="after:absolute after:inset-0 after:rounded-2xl hover:text-primary focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
              >
                {node.title}
              </Link>
            ) : (
              node.title
            )}
          </h3>
          {node.isNext ? <Badge>Next step</Badge> : null}
          <span className="sr-only">
            {STATUS_TEXT[node.status]}
            {node.after ? `, after ${node.after}` : ", start here"}
          </span>
          {node.status === "done" ? <Badge variant="success">Completed</Badge> : null}
          {node.status === "coming-soon" ? <Badge variant="outline">Coming soon</Badge> : null}
        </div>
        <p className="text-sm text-muted-foreground">{node.why}</p>
        {node.available ? (
          signedIn ? (
            <ProgressBar
              done={node.done}
              total={node.total}
              label={`${node.title} progress`}
              className="max-w-sm"
            />
          ) : (
            <p className="text-xs text-muted-foreground">{node.total} lessons</p>
          )
        ) : null}
      </div>
    </div>
  );
}

function Branches({ nodes, signedIn }: { nodes: TrackTreeNode[]; signedIn: boolean }) {
  if (nodes.length === 0) return null;
  return (
    <ol className="mt-4 ml-3 sm:ml-6">
      {nodes.map((node) => {
        const reached = node.status === "done" || node.status === "in-progress";
        return (
          <li
            key={node.path}
            className={cn(
              // The connector: a vertical line down the branch and an elbow into each card.
              "relative pb-4 pl-6 last:pb-0 sm:pl-8",
              "before:absolute before:top-0 before:left-0 before:h-full before:w-0.5 last:before:h-9",
              "after:absolute after:top-9 after:left-0 after:h-0.5 after:w-6 sm:after:w-8",
              reached
                ? "before:bg-primary after:bg-primary"
                : "before:bg-muted-foreground/40 after:bg-muted-foreground/40",
            )}
          >
            <CourseCard node={node} signedIn={signedIn} />
            <Branches nodes={node.children} signedIn={signedIn} />
          </li>
        );
      })}
    </ol>
  );
}

/** A career track drawn as a tree of courses: each branch builds on the course above it. */
export function TrackTree({
  root,
  label,
  signedIn,
}: {
  root: TrackTreeNode;
  label: string;
  signedIn: boolean;
}) {
  return (
    <ol aria-label={label} className="max-w-3xl">
      <li>
        <CourseCard node={root} signedIn={signedIn} />
        <Branches nodes={root.children} signedIn={signedIn} />
      </li>
    </ol>
  );
}

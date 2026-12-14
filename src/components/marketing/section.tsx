import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared section scaffold: one wrap, the h2 first, the same rhythm everywhere. */
export function Section({
  id,
  title,
  lead,
  children,
  className,
  tone = "plain",
}: {
  id: string;
  title: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
  className?: string;
  tone?: "plain" | "muted";
}) {
  const headingId = `${id}-title`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "scroll-mt-20",
        tone === "muted" && "border-y border-border bg-muted",
        className,
      )}
    >
      <div className="m-reveal mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 sm:py-32">
        <div className="max-w-2xl">
          <h2 id={headingId} className="text-4xl font-bold text-balance sm:text-5xl">
            {title}
          </h2>
          {lead ? <p className="mt-4 text-lg text-pretty text-muted-foreground">{lead}</p> : null}
        </div>
        <div className="mt-12 sm:mt-16">{children}</div>
      </div>
    </section>
  );
}

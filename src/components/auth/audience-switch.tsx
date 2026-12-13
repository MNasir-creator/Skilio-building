import Link from "next/link";
import { Briefcase, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export type Audience = "learn" | "hire";

export const audienceOf = (value: unknown): Audience => (value === "hire" ? "hire" : "learn");

/**
 * "I want to learn / I want to hire" at the top of sign-in and sign-up.
 * Hiring switches the window to the Hire portal look and sends people to /hire.
 */
export function AudienceSwitch({
  active,
  path,
}: {
  active: Audience;
  path: "/sign-in" | "/sign-up";
}) {
  const options = [
    { value: "learn" as const, label: "I want to learn", href: path, Icon: GraduationCap },
    { value: "hire" as const, label: "I want to hire", href: `${path}?as=hire`, Icon: Briefcase },
  ];
  return (
    <nav
      aria-label="Choose how you will use the site"
      className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted p-1"
    >
      {options.map(({ value, label, href, Icon }) => {
        const on = value === active;
        return (
          <Link
            key={value}
            href={href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              on
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-card hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

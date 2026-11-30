import Link from "next/link";
import { tutorialCourses } from "@/config/courses";
import { cn } from "@/lib/utils";

/** Tab bar across the top of the Courses section. */
export function CourseTabs({ active }: { active?: string }) {
  return (
    <nav aria-label="Courses" className="border-b border-border bg-card/60">
      <ul className="mx-auto flex w-full max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
        <li>
          <Link
            href="/courses"
            aria-current={active === undefined ? "page" : undefined}
            className={cn(
              "flex min-h-12 items-center border-b-2 border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              active === undefined && "border-primary text-foreground",
            )}
          >
            All courses
          </Link>
        </li>
        {tutorialCourses.map((c) => {
          const isActive = active === c.slug;
          return (
            <li key={c.slug} className={`accent-${c.accent}`}>
              <Link
                href={`/courses/${c.slug}`}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-12 items-center gap-2 border-b-2 border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  isActive && "border-[var(--course)] text-foreground",
                )}
              >
                <span className="size-2 rounded-full bg-[var(--course)]" aria-hidden="true" />
                {c.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

import Link from "next/link";
import { tutorialCourses } from "@/config/courses";
import { cn } from "@/lib/utils";

/** The green course bar across the top of the Courses section. */
export function CourseTabs({ active }: { active?: string }) {
  const tab = (isActive: boolean) =>
    cn(
      "flex min-h-12 items-center px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground/90 transition-colors hover:bg-black/15 hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:outline-none focus-visible:ring-inset",
      isActive &&
        "bg-secondary text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground",
    );
  return (
    <nav aria-label="Courses" className="bg-primary">
      <ul className="mx-auto flex w-full max-w-7xl overflow-x-auto px-4 sm:px-6">
        <li>
          <Link
            href="/courses"
            aria-current={active === undefined ? "page" : undefined}
            className={tab(active === undefined)}
          >
            All courses
          </Link>
        </li>
        {tutorialCourses.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/courses/${c.slug}`}
              aria-current={active === c.slug ? "page" : undefined}
              className={tab(active === c.slug)}
            >
              {c.short}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

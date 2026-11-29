import Link from "next/link";
import { Check } from "lucide-react";
import type { Tutorial } from "@/server/tutorials";
import { cn } from "@/lib/utils";

/** Left-hand table of contents. On phones it collapses into a "Course menu". */
export function CourseSidebar({
  tutorial,
  activeSlug,
  completed,
}: {
  tutorial: Tutorial;
  activeSlug: string;
  completed: Set<string>;
}) {
  const list = (
    <div className="flex flex-col gap-5">
      {tutorial.chapters.map((chapter) => (
        <div key={chapter.id} className="flex flex-col gap-1">
          <p className="px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {chapter.title}
          </p>
          <ul className="flex flex-col">
            {chapter.pages.map((page) => {
              const active = page.slug === activeSlug;
              const done = completed.has(page.id);
              return (
                <li key={page.id}>
                  <Link
                    href={`/courses/${tutorial.slug}/${page.slug}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center gap-2 border-l-2 border-transparent px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active && "border-[var(--course)] bg-accent font-medium text-foreground",
                    )}
                  >
                    <span className="flex-1">{page.title}</span>
                    {done ? (
                      <Check
                        className="size-3.5 shrink-0 text-primary"
                        aria-label="completed"
                        role="img"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <details className="rounded-lg border border-border bg-card lg:hidden">
        <summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-medium">
          {tutorial.title}: course menu
        </summary>
        <div className="border-t border-border py-3">{list}</div>
      </details>
      <nav
        aria-label={`${tutorial.title} pages`}
        className="sticky top-16 hidden max-h-[calc(100svh-5rem)] overflow-y-auto pr-2 pb-8 lg:block"
      >
        {list}
      </nav>
    </>
  );
}

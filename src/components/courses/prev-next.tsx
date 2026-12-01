import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Big Previous and Next buttons, at the top and bottom of every course page. */
export function PrevNext({
  courseSlug,
  prev,
  next,
}: {
  courseSlug: string;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      {prev ? (
        <Link
          href={`/courses/${courseSlug}/${prev.slug}`}
          className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full pr-5 pl-3")}
          aria-label={`Previous: ${prev.title}`}
        >
          <ChevronLeft aria-hidden="true" className="size-5" /> Previous
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={`/courses/${courseSlug}/${next.slug}`}
          className={cn(buttonVariants(), "h-11 rounded-full pr-3 pl-5")}
          aria-label={`Next: ${next.title}`}
        >
          Next <ChevronRight aria-hidden="true" className="size-5" />
        </Link>
      ) : null}
    </div>
  );
}

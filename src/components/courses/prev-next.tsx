import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          aria-label={`Previous: ${prev.title}`}
        >
          <ArrowLeft aria-hidden="true" /> Previous
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          href={`/courses/${courseSlug}/${next.slug}`}
          className={cn(buttonVariants({ size: "sm" }))}
          aria-label={`Next: ${next.title}`}
        >
          Next <ArrowRight aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

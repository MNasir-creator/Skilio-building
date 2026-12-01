import Link from "next/link";
import { LogoMark } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-center gap-2">
          <LogoMark className="size-6" />
          <span>{siteConfig.name} · early preview. Sample content is labelled as sample.</span>
        </p>
        <ThemeToggle className="w-fit md:hidden" />
        <Link
          href="/remove-my-data"
          className="m-link w-fit py-2 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
        >
          Remove a business listing
        </Link>
        <Link
          href="/credits"
          className="m-link w-fit py-2 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
        >
          Picture credits
        </Link>
        <Link
          href="/styleguide"
          className="m-link w-fit py-2 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
        >
          UI states
        </Link>
      </div>
    </footer>
  );
}

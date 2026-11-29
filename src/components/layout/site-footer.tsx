import Link from "next/link";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{siteConfig.name} — early development preview.</p>
        <p>
          Nothing here is live yet. No real users or data.{" "}
          <Link href="/styleguide" className="underline underline-offset-4 hover:text-foreground">
            UI states
          </Link>
        </p>
      </div>
    </footer>
  );
}

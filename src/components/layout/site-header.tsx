import { Suspense } from "react";
import Link from "next/link";
import { HeaderAccount } from "@/components/layout/header-account";
import { Logo } from "@/components/layout/logo";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { QuickSearch } from "@/components/layout/quick-search";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { siteConfig } from "@/config/site";

const nav = [
  { href: "/courses", label: "Courses" },
  { href: "/learn", label: "Learning paths" },
  { href: "/problems", label: "Problems" },
  { href: "/hackathons", label: "Hackathons" },
  { href: "/premium", label: "Premium" },
  { href: "/talent", label: "Hire talent" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link
          href="/"
          className="rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          aria-label={`${siteConfig.name} home`}
        >
          <Logo />
        </Link>
        <nav aria-label="Main" className="mr-auto hidden md:block">
          <ul className="flex items-center gap-6 text-sm text-muted-foreground">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="m-link rounded-sm py-1 transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <QuickSearch pages={nav} />
          <ThemeToggle className="hidden md:inline-flex" />
          <Suspense fallback={<div className="h-8 w-20" aria-hidden="true" />}>
            <HeaderAccount />
          </Suspense>
          <MobileMenu items={nav} />
        </div>
      </div>
    </header>
  );
}

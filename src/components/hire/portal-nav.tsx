"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Compass, MessagesSquare, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/hire", label: "Discover talent", Icon: Compass, exact: true },
  { href: "/hire/needs", label: "Hiring needs", Icon: SlidersHorizontal },
  { href: "/hire/requests", label: "Invitations & chats", Icon: MessagesSquare },
  { href: "/settings/company", label: "Company profile", Icon: Building2 },
];

/** The Hire portal menu: a row of tabs that scrolls sideways on phones. */
export function PortalNav() {
  const path = usePathname();
  return (
    <nav aria-label="Hire portal" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1">
        {items.map(({ href, label, Icon, exact }) => {
          // Profiles opened from Discover keep "Discover talent" highlighted.
          const current = exact
            ? path === href || path.startsWith("/hire/talent/")
            : path === href || path.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 items-center gap-2 rounded-t-lg px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-portal-highlight focus-visible:outline-none",
                  current
                    ? "text-portal-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-portal-highlight"
                    : "text-portal-muted hover:text-portal-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

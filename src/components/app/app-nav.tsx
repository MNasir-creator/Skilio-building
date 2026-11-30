"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function AppNav({
  items,
}: {
  /** `section`: the item is current anywhere under this path (e.g. all of /settings). */
  items: { href: string; label: string; exact?: boolean; section?: string }[];
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="Account">
      <ul className="flex flex-wrap gap-1 md:flex-col md:flex-nowrap">
        {items.map((item) => {
          const active =
            pathname === item.href ||
            (!item.exact && pathname.startsWith(`${item.href}/`)) ||
            (item.section !== undefined &&
              (pathname === item.section || pathname.startsWith(`${item.section}/`)));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-md px-3 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:min-h-9",
                  active && "bg-accent font-medium text-accent-foreground",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

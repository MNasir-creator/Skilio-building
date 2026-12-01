"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BadgeCheck,
  BookOpenCheck,
  Briefcase,
  ChevronDown,
  ClipboardCheck,
  FileBadge,
  FolderKanban,
  Gavel,
  Inbox,
  LayoutDashboard,
  MessagesSquare,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  Trophy,
  UserSearch,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/** Icons by name, so the server layout can pass plain data to this client component. */
const icons = {
  dashboard: LayoutDashboard,
  admin: ShieldCheck,
  leaderboard: Trophy,
  certificates: FileBadge,
  projects: FolderKanban,
  teams: UsersRound,
  review: ClipboardCheck,
  organise: Award,
  judging: Gavel,
  community: Users,
  messages: MessagesSquare,
  talent: UserSearch,
  requests: Inbox,
  leads: Store,
  premium: Sparkles,
  settings: Settings,
  content: BookOpenCheck,
  verified: BadgeCheck,
  hire: Briefcase,
} satisfies Record<string, LucideIcon>;

export type NavIcon = keyof typeof icons;

export interface NavItem {
  href: string;
  label: string;
  icon: NavIcon;
  /** Heading of the group the item sits under; items without one come first. */
  group?: string;
  exact?: boolean;
  /** The item is current anywhere under this path (e.g. all of /settings). */
  section?: string;
}

function isActive(item: NavItem, pathname: string) {
  return (
    pathname === item.href ||
    (!item.exact && pathname.startsWith(`${item.href}/`)) ||
    (item.section !== undefined &&
      (pathname === item.section || pathname.startsWith(`${item.section}/`)))
  );
}

function groupsOf(items: NavItem[]) {
  const groups: { title: string | null; items: NavItem[] }[] = [];
  for (const item of items) {
    const title = item.group ?? null;
    const last = groups.at(-1);
    if (last && last.title === title) last.items.push(item);
    else groups.push({ title, items: [item] });
  }
  return groups;
}

function NavList({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const prefix = useId();
  return (
    <div className="flex flex-col gap-5">
      {groupsOf(items).map((group, index) => {
        const headingId = group.title ? `${prefix}-group-${index}` : undefined;
        return (
          <div key={`${group.title ?? "top"}-${index}`} className="flex flex-col gap-1">
            {group.title ? (
              <p id={headingId} className="px-3 pb-1 text-xs font-semibold text-muted-foreground">
                {group.title}
              </p>
            ) : null}
            <ul aria-labelledby={headingId} className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isActive(item, pathname);
                const Icon = icons[item.icon];
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:min-h-9",
                        active && "bg-secondary font-semibold text-secondary-foreground",
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn("size-4 shrink-0", active && "text-primary")}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function AppNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const current = items.find((item) => isActive(item, pathname));
  // Admin tools never hide behind the phone menu.
  const pinned = items.filter((item) => item.group === "Admin");
  return (
    <>
      {pinned.length > 0 ? (
        <nav aria-label="Admin" className="md:hidden">
          <ul className="flex flex-wrap gap-2">
            {pinned.map((item) => {
              const active = isActive(item, pathname);
              const Icon = icons[item.icon];
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      active && "border-primary bg-secondary text-secondary-foreground",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-4 text-primary" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
      {/* Small screens: one tidy button that opens the whole menu. */}
      <details ref={menu} className="group rounded-2xl border border-border bg-card md:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
          <span>
            <span className="text-muted-foreground">Menu: </span>
            {current?.label ?? "Your account"}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-5 text-muted-foreground transition-transform group-open:rotate-180"
          />
        </summary>
        <nav aria-label="Account" className="border-t border-border p-2 pb-3">
          <NavList
            items={items.filter((item) => item.group !== "Admin")}
            pathname={pathname}
            onNavigate={() => {
              if (menu.current) menu.current.open = false;
            }}
          />
        </nav>
      </details>
      <nav aria-label="Account" className="hidden md:block">
        <NavList items={items} pathname={pathname} />
      </nav>
    </>
  );
}

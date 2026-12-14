"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { tutorialCourses } from "@/config/courses";

interface Entry {
  href: string;
  label: string;
  kind: "Page" | "Course";
}

/**
 * Jump to a page or course from anywhere: the header button, or Ctrl+K / Cmd+K.
 * It lists only what is already public in the navigation, so it needs no server call.
 */
export function QuickSearch({ pages }: { pages: readonly { href: string; label: string }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const entries: Entry[] = [
    ...pages.map((p) => ({ href: p.href, label: p.label, kind: "Page" as const })),
    ...tutorialCourses.map((c) => ({
      href: `/courses/${c.slug}`,
      label: c.short,
      kind: "Course" as const,
    })),
  ];
  const needle = query.trim().toLowerCase();
  const matches = entries.filter((e) => `${e.label} ${e.kind}`.toLowerCase().includes(needle));

  const change = (next: boolean) => {
    setOpen(next);
    if (!next) setQuery("");
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey)) return;
      // The code editor has its own Ctrl+K shortcuts.
      if (event.target instanceof Element && event.target.closest(".monaco-editor")) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** Up and Down walk between the box and the results. */
  const onArrows = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [input.current, ...(list.current?.querySelectorAll("a") ?? [])];
    const at = items.indexOf(document.activeElement as HTMLInputElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    items[(at + step + items.length) % items.length]?.focus();
  };

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Trigger asChild>
        <Button type="button" variant="ghost" size="sm" aria-keyshortcuts="Control+K Meta+K">
          <Search aria-hidden="true" className="size-4" />
          <span className="sr-only">Quick search</span>
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={onArrows}
          className="fixed top-24 left-1/2 z-50 flex max-h-[70dvh] w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-3 rounded-2xl border border-border bg-popover p-4 shadow-xl"
        >
          <Dialog.Title className="sr-only">Quick search</Dialog.Title>
          <input
            ref={input}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || !matches[0]) return;
              change(false);
              router.push(matches[0].href);
            }}
            aria-label="Find a page or course"
            placeholder="Find a page or course…"
            className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          />
          {matches.length > 0 ? (
            <ul ref={list} className="flex flex-col overflow-y-auto">
              {matches.map((e) => (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    onClick={() => change(false)}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <span className="font-medium">{e.label}</span>
                    <span className="text-xs text-muted-foreground">{e.kind}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="px-3 py-2 text-sm text-muted-foreground">
              Nothing matches.
            </p>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

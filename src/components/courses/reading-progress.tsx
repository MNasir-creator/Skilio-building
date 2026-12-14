"use client";

import { useSyncExternalStore } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/** How far down the page the reader is, as a whole percentage. */
function percentRead() {
  const room = document.documentElement.scrollHeight - window.innerHeight;
  if (room <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((100 * window.scrollY) / room)));
}

const farDown = () => window.scrollY > 600;

/** For long lessons: a thin bar under the header, and a way back to the top. */
export function ReadingProgress() {
  const percent = useSyncExternalStore(subscribe, percentRead, () => 0);
  const showTop = useSyncExternalStore(subscribe, farDown, () => false);

  const toTop = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <>
      {/* Decoration: screen readers already know where they are in the page. */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-16 z-30 h-1">
        <div
          data-testid="reading-bar"
          className="h-full bg-primary"
          style={{ width: `${percent}%` }}
        />
      </div>
      {showTop ? (
        <Button
          type="button"
          variant="secondary"
          onClick={toTop}
          className="fixed right-4 bottom-4 z-30 size-11 rounded-full p-0 shadow-lg"
        >
          <ArrowUp aria-hidden="true" className="size-5" />
          <span className="sr-only">Back to top</span>
        </Button>
      ) : null}
    </>
  );
}

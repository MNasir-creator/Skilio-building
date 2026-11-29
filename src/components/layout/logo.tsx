import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Three rising steps: learn → practise → get hired. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6", className)}>
      <rect width="24" height="24" rx="6" className="fill-primary" />
      <rect x="5" y="13" width="3.5" height="6" rx="1" className="fill-primary-foreground/70" />
      <rect x="10.25" y="9" width="3.5" height="10" rx="1" className="fill-primary-foreground/85" />
      <rect x="15.5" y="5" width="3.5" height="14" rx="1" className="fill-primary-foreground" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <LogoMark />
      <span>{siteConfig.name}</span>
    </span>
  );
}

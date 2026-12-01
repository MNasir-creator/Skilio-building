import { cn } from "@/lib/utils";

/** A labelled bar for "how far to the next level". */
export function Meter({
  value,
  max,
  label,
  valueText,
  className,
}: {
  value: number;
  max: number;
  label: string;
  valueText: string;
  className?: string;
}) {
  const percent = max <= 0 ? 0 : Math.max(0, Math.min(100, Math.floor((100 * value) / max)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={valueText}
      className={cn("h-2 overflow-hidden rounded-full bg-border/70", className)}
    >
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

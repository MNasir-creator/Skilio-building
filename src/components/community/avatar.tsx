import Image from "next/image";
import { initials } from "@/lib/validation/community";
import { cn } from "@/lib/utils";

const sizes = { sm: 32, md: 48, lg: 96, xl: 128 } as const;

/**
 * A profile picture, or initials when there is none. The picture comes from
 * /api/avatars/<username>, which checks that the viewer may see it.
 */
export function Avatar({
  username,
  name,
  hasAvatar,
  size = "md",
  version,
  className,
}: {
  username: string;
  name: string;
  hasAvatar: boolean;
  size?: keyof typeof sizes;
  /** Changes when the picture changes, so browsers fetch the new one. */
  version?: string;
  className?: string;
}) {
  const px = sizes[size];
  const box = cn(
    "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-accent text-accent-foreground",
    className,
  );
  if (!hasAvatar) {
    return (
      <span className={box} style={{ width: px, height: px }} aria-hidden="true">
        <span className="font-semibold" style={{ fontSize: Math.round(px * 0.36) }}>
          {initials(name)}
        </span>
      </span>
    );
  }
  return (
    <span className={box} style={{ width: px, height: px }}>
      <Image
        src={`/api/avatars/${username}${version ? `?v=${encodeURIComponent(version)}` : ""}`}
        alt=""
        width={px}
        height={px}
        unoptimized
        className="size-full object-cover"
      />
    </span>
  );
}

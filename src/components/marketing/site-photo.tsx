import Image from "next/image";
import type { PhotoCredit } from "@/config/photos";
import { cn } from "@/lib/utils";

/** A licensed photograph in a rounded frame that zooms slightly on hover. Credits live on /credits. */
export function SitePhoto({
  photo,
  sizes,
  className,
  priority,
}: {
  photo: PhotoCredit;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={cn("group overflow-hidden rounded-3xl border border-border bg-muted", className)}
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        priority={priority}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
      />
    </div>
  );
}

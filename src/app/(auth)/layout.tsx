import { SitePhoto } from "@/components/marketing/site-photo";
import { photos } from "@/config/photos";

// Auth pages read the request (search params, session), so they render per request.
export const instant = false;

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
      <div className="mx-auto w-full max-w-md lg:mx-0">{children}</div>
      <SitePhoto
        photo={photos.learning}
        sizes="(min-width: 1024px) 600px, 0px"
        className="for-learners hidden aspect-[4/5] lg:block"
      />
      <SitePhoto
        photo={photos.hiring}
        sizes="(min-width: 1024px) 600px, 0px"
        className="for-hirers hidden aspect-[4/5] lg:block"
      />
    </div>
  );
}

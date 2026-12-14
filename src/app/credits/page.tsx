import type { Metadata } from "next";
import { logoCredits, photos } from "@/config/photos";

export const metadata: Metadata = {
  title: "Picture credits",
  description: "Where the photographs and logos on this site come from, and their licences.",
};

export default function CreditsPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <header className="flex flex-col gap-3">
        <h1 className="text-4xl font-bold">Picture credits</h1>
        <p className="text-lg text-muted-foreground">
          The photographs and logos on this site come from Wikimedia Commons. We thank the people
          who shared them. Course covers and profile banners are drawn by our own code.
        </p>
      </header>

      <section aria-labelledby="photos-title" className="flex flex-col gap-4">
        <h2 id="photos-title" className="text-2xl font-bold">
          Photographs
        </h2>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {Object.values(photos).map((p) => (
            <li key={p.src} className="flex flex-col gap-1 p-5">
              <p className="font-semibold">{p.title}</p>
              <p className="text-sm text-muted-foreground">
                By {p.author}. Licence:{" "}
                {p.licenseUrl ? (
                  <a href={p.licenseUrl} className="m-link text-primary" rel="license noopener">
                    {p.license}
                  </a>
                ) : (
                  p.license
                )}
                . Resized for this site.
              </p>
              <a href={p.source} className="m-link w-fit text-sm text-primary" rel="noopener">
                View the original on Wikimedia Commons
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="logos-title" className="flex flex-col gap-4">
        <h2 id="logos-title" className="text-2xl font-bold">
          Logos
        </h2>
        <p className="text-muted-foreground">
          The logos name the course they belong to. Each logo and name belongs to its project; this
          site is not endorsed by them.
        </p>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {logoCredits.map((l) => (
            <li key={l.name} className="flex flex-col gap-1 p-5">
              <p className="font-semibold">{l.name}</p>
              <p className="text-sm text-muted-foreground">
                {l.owner}. {l.license}.
              </p>
              <a href={l.source} className="m-link w-fit text-sm text-primary" rel="noopener">
                View on Wikimedia Commons
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="banners-title" className="flex flex-col gap-4">
        <h2 id="banners-title" className="text-2xl font-bold">
          Course banners
        </h2>
        <p className="text-muted-foreground">
          All banners on the course cards (Python, NumPy, Pandas, C++, Statistics, SQL, Data
          visualization and Machine learning) were made for this site. The logos shown in the
          Python, NumPy, Pandas and C++ banners belong to their projects, as listed above; the other
          four use simple drawn icons.
        </p>
      </section>
    </div>
  );
}

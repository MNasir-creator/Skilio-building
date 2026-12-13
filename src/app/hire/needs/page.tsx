import type { Metadata } from "next";
import { HiringNeedsForm } from "@/components/hire/hiring-needs-form";
import { getHiringNeeds } from "@/server/hire-portal";
import { listSkills } from "@/server/portfolio";

export const metadata: Metadata = { title: "Hiring needs" };

export default async function HiringNeedsPage() {
  const [skills, needs] = await Promise.all([listSkills(), getHiringNeeds()]);
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="m-enter text-3xl font-bold sm:text-4xl">What talent do you need?</h1>
        <p
          className="m-enter max-w-2xl text-muted-foreground"
          style={{ "--d": 1 } as React.CSSProperties}
        >
          Tell us the skills and level you are looking for. Discover then shows matching people
          first. Only you can see these settings.
        </p>
      </header>
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <HiringNeedsForm skills={skills} initial={needs} />
      </div>
    </div>
  );
}

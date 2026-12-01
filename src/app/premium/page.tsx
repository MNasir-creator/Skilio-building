import type { Metadata } from "next";
import Link from "next/link";
import { Award, BadgeCheck, Check, FlaskConical, Sparkles } from "lucide-react";
import { ChoosePlanButton } from "@/components/premium/premium-forms";
import { CourseCover } from "@/components/learn/course-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/payments/webhook";
import { getSessionUser } from "@/server/auth";
import { getGameSettings, settingValue } from "@/server/game";
import { getMyPremium, getPrices, paymentsReady } from "@/server/premium";

export const metadata: Metadata = {
  title: "Premium",
  description: "AI Tutor Plus and verifiable certificates, on top of everything that stays free.",
};

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function PremiumPage() {
  const user = await getSessionUser();
  const [prices, premium, settings] = await Promise.all([
    getPrices(),
    user ? getMyPremium() : null,
    getGameSettings(),
  ]);
  const ready = paymentsReady();
  const daily = settingValue(settings, "ai.daily_messages", 30);
  const monthly = settingValue(settings, "ai.monthly_messages", 300);
  const yearlySaving = Math.max(0, prices.monthly * 12 - prices.yearly);

  const features = [
    {
      icon: Sparkles,
      title: "AI Tutor Plus",
      text: `Hints on any lesson or problem, then a full walkthrough. Up to ${daily} messages a day and ${monthly} a month. Off for hackathons.`,
    },
    {
      icon: Award,
      title: "Verifiable certificates",
      text: "Claim a certificate for each finished course or mentor-verified project. Anyone can check its code on a public page.",
    },
    {
      icon: BadgeCheck,
      title: "Everything free stays free",
      text: "Courses, problems, projects, teams, hackathons and your portfolio never need Premium.",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
      <header className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex max-w-2xl flex-col gap-4">
          <Badge variant="warning" className="w-fit">
            <FlaskConical className="size-3.5" aria-hidden="true" /> Test mode: no real payments
          </Badge>
          <h1 className="text-4xl font-bold text-balance sm:text-5xl">
            Premium for learners who want a tutor and proof of their work
          </h1>
          <p className="text-lg text-muted-foreground">
            {formatPrice(prices.monthly)} a month, or {formatPrice(prices.yearly)} a year. Cancel
            any time; you keep Premium until the end of the period you paid for.
          </p>
        </div>
        <div className="hidden aspect-[4/3] overflow-hidden rounded-3xl border border-border lg:block">
          <CourseCover slug="premium" />
        </div>
      </header>

      {premium?.isPremium ? (
        <section
          aria-labelledby="yours-title"
          className="flex flex-col gap-3 rounded-2xl border border-primary/40 bg-secondary p-6 text-secondary-foreground"
        >
          <h2 id="yours-title" className="text-lg font-semibold">
            You have Premium
          </h2>
          <p className="text-sm">
            {premium.plan === "yearly" ? "Yearly" : "Monthly"} plan ·{" "}
            {premium.cancelAtPeriodEnd ? "ends" : "renews"} on{" "}
            {dateFmt.format(new Date(premium.currentPeriodEnd!))}
          </p>
          <Button asChild variant="outline" size="sm" className="w-fit">
            <Link href="/settings/billing">Manage billing</Link>
          </Button>
        </section>
      ) : null}

      <section aria-labelledby="plans-title" className="flex flex-col gap-6">
        <h2 id="plans-title" className="text-3xl font-bold">
          Plans
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {(
            [
              {
                plan: "monthly",
                name: "Monthly",
                price: prices.monthly,
                per: "per month",
                note: "Billed every month.",
              },
              {
                plan: "yearly",
                name: "Yearly",
                price: prices.yearly,
                per: "per year",
                note: yearlySaving
                  ? `Billed once a year. Saves ${formatPrice(yearlySaving)} compared with monthly.`
                  : "Billed once a year.",
              },
            ] as const
          ).map((p) => (
            <li
              key={p.plan}
              className={
                p.plan === "yearly"
                  ? "flex flex-col gap-4 rounded-3xl border-2 border-primary bg-card p-7 shadow-[0_24px_48px_-28px_rgb(8_116_76/0.45)]"
                  : "flex flex-col gap-4 rounded-3xl border border-border bg-card p-7"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-bold">{p.name}</h3>
                {p.plan === "yearly" && yearlySaving ? (
                  <Badge variant="success">Best value</Badge>
                ) : null}
              </div>
              <p>
                <span className="font-display text-5xl font-bold tabular-nums">
                  {formatPrice(p.price)}
                </span>{" "}
                <span className="text-muted-foreground">{p.per}</span>
              </p>
              <p className="text-sm text-muted-foreground">{p.note}</p>
              <ul className="flex flex-col gap-1.5 text-sm">
                {["AI Tutor Plus", "Verifiable certificates", "Cancel any time"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="size-4 text-primary" aria-hidden="true" /> {f}
                  </li>
                ))}
              </ul>
              <div className="mt-auto">
                {premium?.isPremium ? null : !user ? (
                  <Button
                    asChild
                    className="w-full"
                    variant={p.plan === "yearly" ? "default" : "outline"}
                  >
                    <Link href={`/sign-in?next=${encodeURIComponent("/premium")}`}>
                      Sign in to choose {p.name.toLowerCase()}
                    </Link>
                  </Button>
                ) : ready ? (
                  <ChoosePlanButton
                    plan={p.plan}
                    label={`Choose ${p.name.toLowerCase()}`}
                    primary={p.plan === "yearly"}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Payments are not set up on this server yet.
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="features-title" className="flex flex-col gap-6">
        <h2 id="features-title" className="text-3xl font-bold">
          What Premium adds
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {features.map((f) => (
            <li
              key={f.title}
              className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-5"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-secondary">
                <f.icon className="size-5 text-primary" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-bold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

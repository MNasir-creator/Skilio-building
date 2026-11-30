import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { RemovalForm } from "@/components/leads/lead-forms";

export const metadata: Metadata = {
  title: "Remove a business listing",
  description: "Ask us to remove your business from our leads. No account needed.",
};

export default function RemoveMyDataPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-16 sm:px-6">
      <ShieldCheck className="size-8 text-primary" aria-hidden="true" />
      <h1 className="text-4xl font-semibold tracking-tight text-balance">
        Remove a business listing
      </h1>
      <p className="text-muted-foreground">
        If your business appears in our business leads and you want it removed, tell us here. You do
        not need an account. A listing that matches your email or website is hidden straight away,
        and a person confirms the removal within 7 days.
      </p>
      <RemovalForm />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AudienceSwitch, audienceOf } from "@/components/auth/audience-switch";
import { AuthCard, OrDivider } from "@/components/auth/auth-card";
import { GoogleButton } from "@/components/auth/google-button";
import { SignInForm } from "@/components/auth/sign-in-form";
import { FormMessage } from "@/components/forms/form-message";
import { safeNextPath } from "@/lib/redirect";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Sign in" };

const errors: Record<string, string> = {
  link: "That link is invalid or has expired. Please try again.",
  google:
    "Google sign-in did not finish. Try again, or sign in with your email and password instead.",
};

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const audience = audienceOf(params.as);
  const hire = audience === "hire";
  const next = safeNextPath(params.next, hire ? "/hire" : "/dashboard");
  if (await getSessionUser()) redirect(next);
  const error = typeof params.error === "string" ? errors[params.error] : undefined;

  return (
    <div data-portal={hire ? "hire" : undefined} className="flex flex-col gap-6">
      <AudienceSwitch active={audience} path="/sign-in" />
      <AuthCard
        title={hire ? "Sign in to hire" : "Sign in"}
        description={
          hire
            ? "Open your Hire portal: find skilled people, invite them, then message and video call."
            : "Welcome back. Continue where you left off."
        }
        footer={
          <>
            New here?{" "}
            <Link
              href={hire ? "/sign-up?as=hire" : "/sign-up"}
              className="m-link font-medium text-primary"
            >
              {hire ? "Create a hiring account" : "Create an account"}
            </Link>
          </>
        }
      >
        {error ? <FormMessage state={{ status: "error", message: error }} /> : null}
        <GoogleButton next={next} label="Continue with Google" />
        <OrDivider />
        <SignInForm next={next} />
      </AuthCard>
    </div>
  );
}

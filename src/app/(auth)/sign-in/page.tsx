import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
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
  const next = safeNextPath(params.next);
  if (await getSessionUser()) redirect(next);
  const error = typeof params.error === "string" ? errors[params.error] : undefined;

  return (
    <AuthCard
      title="Sign in"
      description="Welcome back. Continue where you left off."
      footer={
        <>
          New here?{" "}
          <Link href="/sign-up" className="m-link font-medium text-primary">
            Create an account
          </Link>
        </>
      }
    >
      {error ? <FormMessage state={{ status: "error", message: error }} /> : null}
      <GoogleButton next={next} label="Continue with Google" />
      <OrDivider />
      <SignInForm next={next} />
    </AuthCard>
  );
}

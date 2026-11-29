import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard, OrDivider } from "@/components/auth/auth-card";
import { GoogleButton } from "@/components/auth/google-button";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { FormMessage } from "@/components/forms/form-message";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const params = await searchParams;
  if (await getSessionUser()) redirect("/dashboard");
  const blocked = params.blocked === "age";

  return (
    <AuthCard
      title="Create your account"
      description="Free to learn and practise. You need to be 13 or older."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="m-link font-medium text-primary">
            Sign in
          </Link>
        </>
      }
    >
      {blocked ? (
        <FormMessage
          state={{
            status: "error",
            message:
              "You need to be 13 or older to use this site. We did not keep any of your details.",
          }}
        />
      ) : null}
      <GoogleButton next="/onboarding" label="Sign up with Google" />
      <OrDivider />
      <SignUpForm />
    </AuthCard>
  );
}

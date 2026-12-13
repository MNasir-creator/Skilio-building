import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AudienceSwitch, audienceOf } from "@/components/auth/audience-switch";
import { AuthCard, OrDivider } from "@/components/auth/auth-card";
import { GoogleButton } from "@/components/auth/google-button";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { FormMessage } from "@/components/forms/form-message";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const params = await searchParams;
  const audience = audienceOf(params.as);
  const hire = audience === "hire";
  if (await getSessionUser()) redirect(hire ? "/hire" : "/dashboard");
  const blocked = params.blocked === "age";

  return (
    <div data-portal={hire ? "hire" : undefined} className="flex flex-col gap-6">
      <AudienceSwitch active={audience} path="/sign-up" />
      <AuthCard
        title={hire ? "Start hiring" : "Create your account"}
        description={
          hire
            ? "Free to search skilled people and invite them. Hiring accounts are for adults (18+)."
            : "Free to learn and practise. You need to be 13 or older."
        }
        footer={
          <>
            Already have an account?{" "}
            <Link
              href={hire ? "/sign-in?as=hire" : "/sign-in"}
              className="m-link font-medium text-primary"
            >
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
        <GoogleButton
          next={hire ? "/onboarding?as=hire" : "/onboarding"}
          label="Sign up with Google"
        />
        <OrDivider />
        <SignUpForm audience={audience} />
      </AuthCard>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { FormMessage } from "@/components/forms/form-message";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage() {
  const user = await getSessionUser();
  return (
    <AuthCard title="Choose a new password">
      {user ? (
        <ResetPasswordForm />
      ) : (
        <>
          <FormMessage
            state={{
              status: "error",
              message: "This reset link has expired or was opened in another browser.",
            }}
          />
          <Link href="/forgot-password" className="m-link text-sm font-medium text-primary">
            Request a new link
          </Link>
        </>
      )}
    </AuthCard>
  );
}

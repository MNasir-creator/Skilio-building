import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description: "Check that a certificate is real.",
};

export default async function VerifyPage({ searchParams }: PageProps<"/verify">) {
  const { code } = await searchParams;
  const value = typeof code === "string" ? code.trim().toUpperCase() : "";
  if (/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(value)) redirect(`/verify/${value}`);
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-16 sm:px-6">
      <ShieldCheck className="size-8 text-primary" aria-hidden="true" />
      <h1 className="text-4xl font-semibold tracking-tight">Verify a certificate</h1>
      <p className="text-muted-foreground">
        Enter the 12-character code printed on the certificate.
      </p>
      <form method="get" className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <Field
            id="verify-code"
            label="Certificate code"
            error={value ? "Codes look like ABCD-EFGH-JKLM." : undefined}
          >
            {(p) => (
              <Input
                {...p}
                name="code"
                placeholder="ABCD-EFGH-JKLM"
                autoCapitalize="characters"
                defaultValue={value}
                className="font-mono"
              />
            )}
          </Field>
        </div>
        <Button type="submit">Check code</Button>
      </form>
    </div>
  );
}

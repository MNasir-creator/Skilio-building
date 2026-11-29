import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Flame, Trophy } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { FormMessage } from "@/components/forms/form-message";
import { EmptyState } from "@/components/states/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireOnboardedUser } from "@/server/auth";
import { signOutAction } from "@/server/actions/auth";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const { profile } = await requireOnboardedUser("/dashboard");
  const params = await searchParams;
  const name = profile.display_name ?? profile.username;

  return (
    <>
      <PageHeader
        title={params.welcome ? `Welcome, ${name}` : `Hello, ${name}`}
        description={`Time zone: ${profile.timezone.replaceAll("_", " ")}`}
      />
      {params.password === "updated" ? (
        <div className="mb-6">
          <FormMessage state={{ status: "success", message: "Your password was changed." }} />
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { Icon: Trophy, title: "Level", text: "Starts with your first lesson." },
          { Icon: Flame, title: "Streak", text: "Pass a quiz or solve a problem each day." },
          { Icon: BookOpen, title: "Lessons", text: "None completed yet." },
        ].map(({ Icon, title, text }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <CardTitle>{title}</CardTitle>
              <CardDescription>{text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <EmptyState
        className="mt-8"
        title="Lessons are not available yet"
        description="The Python path arrives in the next milestone. Your account is ready for it."
        action={
          <Button asChild variant="outline" size="sm">
            <Link href="/settings/profile">Edit your profile</Link>
          </Button>
        }
      />

      <form action={signOutAction} className="mt-8 md:hidden">
        <Button type="submit" variant="ghost" className="w-full">
          Sign out
        </Button>
      </form>
    </>
  );
}

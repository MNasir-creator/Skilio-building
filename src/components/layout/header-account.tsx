import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getSessionUser } from "@/server/auth";

/** Reads the session, so it streams in behind a Suspense boundary. */
export async function HeaderAccount() {
  const user = await getSessionUser();
  if (user) {
    return (
      <Button asChild size="sm">
        <Link href="/dashboard">Dashboard</Link>
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Button asChild size="sm" variant="ghost" className="min-h-11 sm:min-h-8">
        <Link href="/sign-in">Sign in</Link>
      </Button>
      <Button asChild size="sm" className="hidden sm:inline-flex">
        <Link href="/sign-up">Create account</Link>
      </Button>
    </div>
  );
}

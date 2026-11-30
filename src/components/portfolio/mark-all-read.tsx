"use client";

import { useTransition } from "react";
import { CheckCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { markAllReadAction } from "@/server/actions/portfolio";

export function MarkAllRead({ count }: { count: number }) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => start(async () => void (await markAllReadAction()))}
    >
      {pending ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <CheckCheck className="size-4" aria-hidden="true" />
      )}
      Mark {count} as read
    </Button>
  );
}

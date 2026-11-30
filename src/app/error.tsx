"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/states/error-state";
import { Button } from "@/components/ui/button";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // Phase 1+: send to error monitoring. Never show error details to users.
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
      <ErrorState
        description="This page could not load. Please try again."
        action={
          <Button variant="outline" onClick={() => retry()}>
            Try again
          </Button>
        }
      />
    </div>
  );
}

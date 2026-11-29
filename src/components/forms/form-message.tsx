import { CircleCheck, TriangleAlert } from "lucide-react";
import type { FormState } from "@/components/forms/form-state";
import { cn } from "@/lib/utils";

export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null;
  const ok = state.status === "success";
  return (
    <div
      role={ok ? "status" : "alert"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm",
        ok
          ? "border-primary/30 bg-accent text-accent-foreground"
          : "border-destructive/30 bg-destructive/5 text-foreground",
      )}
    >
      {ok ? (
        <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      ) : (
        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
      )}
      <p>{state.message}</p>
    </div>
  );
}

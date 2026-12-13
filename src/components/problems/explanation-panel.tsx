import { BookOpenCheck, Lock } from "lucide-react";
import { Markdown } from "@/components/content/markdown";
import type { Explanation } from "@/server/problems";

/**
 * The "Explanation" tab. The text only arrives from the server after the
 * learner passed the problem, so the locked state has nothing to hide.
 */
export function ExplanationPanel({
  explanation,
  signedIn,
}: {
  explanation: Explanation;
  signedIn: boolean;
}) {
  if (explanation.state === "unlocked") {
    return (
      <div className="flex flex-col gap-4">
        <p className="flex items-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
          <BookOpenCheck className="size-4 shrink-0" aria-hidden="true" />
          You solved this one. Here is a full walkthrough to compare with your own answer.
        </p>
        <Markdown source={explanation.markdown} />
      </div>
    );
  }
  if (explanation.state === "none") {
    return (
      <p className="text-sm text-muted-foreground">
        There is no written explanation for this problem yet.
      </p>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3 px-2 py-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-muted">
        <Lock className="size-5 text-muted-foreground" aria-hidden="true" />
      </span>
      <h2 className="font-semibold">Solve it to unlock the explanation</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {signedIn
          ? "Pass every test with Submit, and a detailed walkthrough appears here: the idea, the steps, how fast it runs, common mistakes and a worked answer."
          : "Sign in and pass every test with Submit, and a detailed walkthrough appears here."}
      </p>
    </div>
  );
}

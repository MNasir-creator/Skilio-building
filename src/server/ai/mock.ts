import "server-only";
import type { AiProvider, TutorContext, TutorMode } from "@/server/ai/types";

/**
 * Stand-in tutor until an AI provider is chosen. Deterministic, free, and
 * built only from what it is given (the task as the learner sees it).
 */
export class MockAiProvider implements AiProvider {
  readonly id = "mock";

  estimateCostCents({ context, question }: { context: TutorContext; question: string }) {
    // Roughly what a small model would cost for this much text (kept for the cap).
    const chars = context.material.length + context.code.length + question.length;
    return Math.round((0.05 + chars / 40_000) * 10_000) / 10_000;
  }

  async reply({
    mode,
    hintNumber,
    context,
    question,
  }: {
    mode: TutorMode;
    hintNumber: number;
    context: TutorContext;
    question: string;
  }) {
    const topic = context.title;
    const asked = question.trim() ? ` You asked: “${question.trim().slice(0, 200)}”.` : "";
    const codeNote = context.code.trim()
      ? " Look at your code line by line and check what each variable holds after each step."
      : " Start by writing down the input and the output you expect for the first example.";
    const text =
      mode === "hint"
        ? hintNumber <= 1
          ? `Hint 1 for “${topic}”: restate the task in one sentence and list what goes in and what must come out.${asked}${codeNote}`
          : hintNumber === 2
            ? `Hint 2 for “${topic}”: work through the first example by hand, then turn each hand step into one line of code.${asked}`
            : `Hint ${hintNumber} for “${topic}”: check the edge cases (empty input, one item, repeated values) against your approach.${asked}`
        : `Walkthrough for “${topic}” (test tutor): 1) restate the goal; 2) solve the first example by hand; 3) write one line per step; 4) run the examples; 5) fix the first difference you see.${asked} A real AI model will give a full worked answer here once one is connected.`;
    return { text, costCents: this.estimateCostCents({ context, question }) };
  }
}

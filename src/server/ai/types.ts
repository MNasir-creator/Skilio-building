import "server-only";

export type TutorMode = "hint" | "answer";

/** What the tutor may see: the task as a learner sees it, and their own code. Never hidden tests. */
export interface TutorContext {
  kind: "lesson" | "problem";
  title: string;
  /** Lesson text, or the problem statement with its sample tests. */
  material: string;
  /** The learner's own code, if any. */
  code: string;
}

export interface TutorReply {
  text: string;
  /** Estimated cost of this call in US cents (for the site-wide cap). */
  costCents: number;
}

/** The AI provider behind AI Tutor Plus (mock now; a real model later, name from AI_MODEL). */
export interface AiProvider {
  readonly id: string;
  estimateCostCents(input: { context: TutorContext; question: string }): number;
  reply(input: {
    mode: TutorMode;
    hintNumber: number;
    context: TutorContext;
    question: string;
  }): Promise<TutorReply>;
}

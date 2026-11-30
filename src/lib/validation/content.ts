import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter a short web address.")
  .max(80, "Use at most 80 characters.")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");

const titleSchema = z
  .string()
  .trim()
  .min(1, "Enter a title.")
  .max(120, "Use at most 120 characters.");
const summarySchema = z.string().trim().max(500, "Use at most 500 characters.");

export const statusSchema = z.enum(["draft", "published"]);
export type ContentStatus = z.infer<typeof statusSchema>;

export const pathSchema = z.object({
  title: titleSchema,
  slug: slugSchema,
  summary: summarySchema,
});
export const courseSchema = z.object({
  pathId: z.uuid(),
  title: titleSchema,
  slug: slugSchema,
  summary: summarySchema,
});
export const moduleSchema = z.object({ courseId: z.uuid(), title: titleSchema });

export const lessonSchema = z.object({
  title: titleSchema,
  slug: slugSchema,
  summary: z.string().trim().max(300, "Use at most 300 characters."),
  bodyMd: z.string().max(50_000, "The lesson is too long (50,000 characters at most)."),
  estimatedMinutes: z.coerce.number().int().min(1).max(240),
});

export const newLessonSchema = z.object({
  moduleId: z.uuid(),
  title: titleSchema,
  slug: slugSchema,
});

export const OPTION_IDS = ["a", "b", "c", "d", "e", "f"] as const;

export const questionSchema = z
  .object({
    prompt: z.string().trim().min(1, "Enter the question.").max(1000),
    kind: z.enum(["single", "multiple"]),
    options: z
      .array(z.string().trim().max(300))
      .length(OPTION_IDS.length)
      .transform((texts) =>
        texts.map((text, i) => ({ id: OPTION_IDS[i]!, text })).filter((o) => o.text.length > 0),
      ),
    correct: z.array(z.enum(OPTION_IDS)),
    explanation: z.string().trim().max(2000),
  })
  .superRefine((v, ctx) => {
    if (v.options.length < 2) {
      ctx.addIssue({ code: "custom", path: ["options"], message: "Give at least two options." });
    }
    const ids = new Set(v.options.map((o) => o.id));
    const correct = v.correct.filter((c) => ids.has(c));
    if (correct.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["correct"],
        message: "Mark at least one filled-in option as correct.",
      });
    }
    if (v.kind === "single" && correct.length > 1) {
      ctx.addIssue({
        code: "custom",
        path: ["correct"],
        message: "A single-answer question has one correct option.",
      });
    }
  });

/** Answers submitted by a learner: { questionId: optionIds[] }. */
export const quizAnswersSchema = z.record(
  z.uuid(),
  z.array(z.enum(OPTION_IDS)).max(OPTION_IDS.length),
);

export const passPercentSchema = z.coerce.number().int().min(1).max(100);

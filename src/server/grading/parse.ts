import "server-only";
import { z } from "zod";
import { jsonValueSchema } from "@/lib/grading/values";
import { MAX_SANDBOX_STDOUT } from "@/server/grading/types";

const resultSchema = z.discriminatedUnion("status", [
  z.object({ id: z.string(), status: z.literal("ok"), value: jsonValueSchema, ms: z.number() }),
  z.object({
    id: z.string(),
    status: z.literal("runtime_error"),
    error: z.string().max(80),
    message: z.string().max(500).optional(),
    ms: z.number(),
  }),
  z.object({ id: z.string(), status: z.literal("time_limit"), ms: z.number() }),
  z.object({ id: z.string(), status: z.literal("output_limit"), ms: z.number() }),
]);
export type RunnerResult = z.infer<typeof resultSchema>;

/**
 * Reads the runner's result block. Sandbox output is untrusted: it must be
 * framed with this job's nonce, valid JSON, match the schema, and contain
 * exactly one result per test we sent. Anything else is null (not graded).
 */
export function parseRunnerOutput(
  stdout: string,
  nonce: string,
  testIds: string[],
): RunnerResult[] | null {
  if (stdout.length > MAX_SANDBOX_STDOUT) return null;
  const begin = `===SKILIO-BEGIN-${nonce}===`;
  const end = `===SKILIO-END-${nonce}===`;
  const start = stdout.lastIndexOf(begin);
  const stop = stdout.lastIndexOf(end);
  if (start < 0 || stop < start) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(stdout.slice(start + begin.length, stop));
  } catch {
    return null;
  }
  const parsed = z.object({ results: z.array(resultSchema) }).safeParse(raw);
  if (!parsed.success) return null;
  const results = parsed.data.results;
  if (results.length !== testIds.length) return null;
  if (results.some((r, i) => r.id !== testIds[i])) return null;
  return results;
}

import "server-only";
import { z } from "zod";
import { DockerGrader } from "@/server/grading/docker";
import { E2BGrader } from "@/server/grading/e2b";
import type { Grader } from "@/server/grading/types";

const graderEnvSchema = z.object({
  GRADER_BACKEND: z.enum(["e2b", "docker"]).optional(),
  E2B_API_KEY: z.string().min(1).optional(),
  E2B_TEMPLATE: z.string().min(1).default("code-interpreter-v1"),
  GRADER_DOCKER_IMAGE: z.string().min(1).default("skilio-grader"),
});

const blank = (v: string | undefined) => (v?.trim() ? v.trim() : undefined);

/** The configured sandbox, or null when none is set up (Submit then says so). */
export function getGrader(): Grader | null {
  const env = graderEnvSchema.safeParse({
    GRADER_BACKEND: blank(process.env.GRADER_BACKEND),
    E2B_API_KEY: blank(process.env.E2B_API_KEY),
    E2B_TEMPLATE: blank(process.env.E2B_TEMPLATE),
    GRADER_DOCKER_IMAGE: blank(process.env.GRADER_DOCKER_IMAGE),
  });
  if (!env.success) return null;
  const backend = env.data.GRADER_BACKEND ?? (env.data.E2B_API_KEY ? "e2b" : undefined);
  if (backend === "e2b") {
    return env.data.E2B_API_KEY ? new E2BGrader(env.data.E2B_API_KEY, env.data.E2B_TEMPLATE) : null;
  }
  if (backend === "docker") return new DockerGrader(env.data.GRADER_DOCKER_IMAGE);
  return null;
}

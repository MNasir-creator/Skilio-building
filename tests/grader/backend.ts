import { spawn } from "node:child_process";
import { join } from "node:path";
import { DockerGrader } from "@/server/grading/docker";
import type { Grader, RunnerJob } from "@/server/grading/types";

/**
 * TEST ONLY. Runs the real runner as a local process inside a new network
 * namespace with no interfaces (`unshare -rn`), so network calls fail exactly
 * as in the sandbox. The app itself never runs code outside a sandbox.
 */
class NoNetworkProcessGrader implements Grader {
  readonly name = "unshare";
  run(job: RunnerJob): Promise<{ stdout: string }> {
    return new Promise((resolve, reject) => {
      const child = spawn(
        "unshare",
        ["-rn", "python3", join(process.cwd(), "grader", "runner.py"), "-"],
        {
          stdio: ["pipe", "pipe", "inherit"],
          cwd: "/tmp",
          env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } as unknown as NodeJS.ProcessEnv,
        },
      );
      let stdout = "";
      child.stdout.setEncoding("utf8");
      child.stdout.on("data", (c: string) => (stdout += c));
      child.on("error", reject);
      child.on("close", () => resolve({ stdout }));
      child.stdin.end(JSON.stringify(job));
    });
  }
}

export function testGrader(): Grader {
  if (process.env.GRADER_TEST_BACKEND === "docker") {
    return new DockerGrader(process.env.GRADER_DOCKER_IMAGE || "skilio-grader");
  }
  return new NoNetworkProcessGrader();
}

/** Wraps a grader and records every job sent into the sandbox. */
export function recording(grader: Grader) {
  const jobs: RunnerJob[] = [];
  return {
    jobs,
    grader: {
      name: grader.name,
      run(job: RunnerJob) {
        jobs.push(structuredClone(job));
        return grader.run(job);
      },
    } satisfies Grader,
  };
}

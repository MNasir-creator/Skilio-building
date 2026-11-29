import "server-only";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  GraderUnavailableError,
  MAX_SANDBOX_STDOUT,
  type Grader,
  type RunnerJob,
} from "@/server/grading/types";

/**
 * Runs the job in a locked-down local container (used in CI and for
 * self-hosting): no network, read-only filesystem, no capabilities, an
 * unprivileged user, and memory/process limits. Image: grader/Dockerfile.
 */
export class DockerGrader implements Grader {
  readonly name = "docker";

  constructor(private readonly image: string) {}

  run(job: RunnerJob): Promise<{ stdout: string }> {
    const name = `skilio-grade-${randomBytes(6).toString("hex")}`;
    const overallMs = Math.ceil(job.tests.length * (job.limits.timeout_s + 1.5) * 1000) + 20_000;
    const memory = `${job.limits.memory_mb + 256}m`;
    const args = [
      "run",
      "--rm",
      "-i",
      "--name",
      name,
      "--network",
      "none",
      "--memory",
      memory,
      "--memory-swap",
      memory,
      "--pids-limit",
      "256",
      "--cpus",
      "1",
      "--read-only",
      "--tmpfs",
      "/tmp:rw,size=16m,nosuid,nodev",
      "--cap-drop",
      "ALL",
      "--security-opt",
      "no-new-privileges",
      "--user",
      "65534:65534",
      this.image,
      "python3",
      "/grader/runner.py",
      "-",
    ];
    return new Promise((resolve, reject) => {
      const child = spawn("docker", args, { stdio: ["pipe", "pipe", "ignore"] });
      let stdout = "";
      let tooBig = false;
      const timer = setTimeout(() => {
        spawn("docker", ["kill", name], { stdio: "ignore" });
      }, overallMs);
      child.stdout.setEncoding("utf8");
      child.stdout.on("data", (chunk: string) => {
        if (stdout.length + chunk.length > MAX_SANDBOX_STDOUT) {
          tooBig = true;
          child.stdout.destroy();
          spawn("docker", ["kill", name], { stdio: "ignore" });
          return;
        }
        stdout += chunk;
      });
      child.on("error", (error) => {
        clearTimeout(timer);
        reject(new GraderUnavailableError(`docker is not available: ${error.message}`));
      });
      child.on("close", () => {
        clearTimeout(timer);
        resolve({ stdout: tooBig ? "" : stdout });
      });
      child.stdin.end(JSON.stringify(job));
    });
  }
}

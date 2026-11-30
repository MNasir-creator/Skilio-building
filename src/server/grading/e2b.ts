import "server-only";
import { CommandExitError, Sandbox } from "e2b";
import { CHILD_PY, HARNESS_PY, RUNNER_PY } from "@/generated/grader-files";
import { GraderUnavailableError, type Grader, type RunnerJob } from "@/server/grading/types";

const DIR = "/home/user/skilio";

/**
 * Runs the job in a fresh E2B sandbox (a Firecracker micro-VM) that is
 * created for this one submission and destroyed afterwards. Internet access
 * is switched off and no app secrets are passed in.
 */
export class E2BGrader implements Grader {
  readonly name = "e2b";

  constructor(
    private readonly apiKey: string,
    private readonly template: string,
  ) {}

  async run(job: RunnerJob) {
    const overallMs = Math.ceil(job.tests.length * (job.limits.timeout_s + 1.5) * 1000) + 20_000;
    let sandbox: Sandbox;
    try {
      sandbox = await Sandbox.create(this.template, {
        apiKey: this.apiKey,
        timeoutMs: overallMs + 30_000,
        allowInternetAccess: false,
        envs: {},
        metadata: { purpose: "grading" },
      });
    } catch (error) {
      throw new GraderUnavailableError(`could not start sandbox: ${String(error)}`);
    }
    try {
      await sandbox.files.write([
        { path: `${DIR}/harness.py`, data: HARNESS_PY },
        { path: `${DIR}/child.py`, data: CHILD_PY },
        { path: `${DIR}/runner.py`, data: RUNNER_PY },
        { path: `${DIR}/job.json`, data: JSON.stringify(job) },
      ]);
      try {
        const result = await sandbox.commands.run(`python3 ${DIR}/runner.py ${DIR}/job.json`, {
          timeoutMs: overallMs,
          cwd: "/tmp",
          envs: {},
        });
        return { stdout: result.stdout };
      } catch (error) {
        // A non-zero exit still carries whatever was printed; the parser decides.
        if (error instanceof CommandExitError) return { stdout: error.stdout };
        throw error;
      }
    } finally {
      await sandbox.kill().catch(() => undefined);
    }
  }
}

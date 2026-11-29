import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Runs real Python through the grading runner. GRADER_TEST_BACKEND=docker uses the
// grader/Dockerfile image (CI); the default runs the runner in a no-network
// namespace (`unshare -rn`) for quick local checks.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: { "server-only": fileURLToPath(new URL("./tests/grader/empty.ts", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["tests/grader/**/*.test.ts"],
    testTimeout: 120_000,
    fileParallelism: false,
  },
});

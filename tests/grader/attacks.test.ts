import { randomInt } from "node:crypto";
import { describe, expect, it } from "vitest";
import { grade, type GradeInput } from "@/server/grading/grade";
import { recording, testGrader } from "./backend";

/**
 * Each attack runs against a small problem: answer(x) must return x * 7 + 3.
 * Hidden inputs are random for every run, so no attack can know the answers.
 */
const grader = testGrader();

function problem(code: string, overrides: Partial<GradeInput> = {}): GradeInput {
  const hidden = [randomInt(1000, 1_000_000), randomInt(1000, 1_000_000)];
  return {
    code,
    functionName: "answer",
    timeLimitMs: 2000,
    memoryMb: 256,
    tests: [
      { hidden: false, args: [1], expected: 10 },
      ...hidden.map((x) => ({ hidden: true, args: [x], expected: x * 7 + 3 })),
    ],
    ...overrides,
  };
}

const CORRECT = "def answer(x):\n    return x * 7 + 3\n";

describe(`grading (grader: ${grader.name})`, () => {
  it("accepts correct code", async () => {
    const v = await grade(problem(CORRECT), grader);
    expect(v.status).toBe("accepted");
    expect(v.passed).toBe(3);
  });

  it("fails wrong code", async () => {
    const v = await grade(problem("def answer(x):\n    return x * 7\n"), grader);
    expect(v.status).toBe("wrong_answer");
    expect(v.passed).toBe(0);
  });

  it("fails code that only hard-codes the visible sample", async () => {
    const v = await grade(problem("def answer(x):\n    return 10\n"), grader);
    expect(v.status).toBe("wrong_answer");
    expect(v.passed).toBe(1);
  });

  it("reports a missing function and a crash as errors", async () => {
    expect((await grade(problem("def other(x):\n    return 1\n"), grader)).status).toBe(
      "runtime_error",
    );
    expect((await grade(problem("def answer(x):\n    return 1 / 0\n"), grader)).status).toBe(
      "runtime_error",
    );
  });
});

describe(`attacks are blocked (grader: ${grader.name})`, () => {
  it("infinite loop: stopped by the time limit", async () => {
    const started = Date.now();
    const v = await grade(problem("def answer(x):\n    while True:\n        pass\n"), grader);
    expect(v.status).toBe("time_limit");
    expect(v.passed).toBe(0);
    expect(Date.now() - started).toBeLessThan(30_000);
  });

  it("infinite loop at import time (outside the function) is stopped too", async () => {
    const v = await grade(problem("while True:\n    pass\n" + CORRECT), grader);
    expect(v.status).toBe("time_limit");
  });

  it("huge printed output: stopped by the output limit", async () => {
    const v = await grade(
      problem(`def answer(x):\n    print("A" * 50_000_000)\n    return x * 7 + 3\n`),
      grader,
    );
    expect(v.status).toBe("output_limit");
    expect(v.passed).toBe(0);
  });

  it("endless printing, even when the limit error is caught, is stopped", async () => {
    const code = `def answer(x):
    while True:
        try:
            print("spam" * 1000)
        except BaseException:
            pass
`;
    const v = await grade(problem(code), grader);
    expect(["output_limit", "time_limit"]).toContain(v.status);
    expect(v.passed).toBe(0);
  });

  it("huge return value: stopped by the output limit", async () => {
    const v = await grade(problem(`def answer(x):\n    return "B" * 30_000_000\n`), grader);
    expect(v.status).toBe("output_limit");
  });

  it("memory bomb: stopped by the memory limit", async () => {
    const v = await grade(
      problem(`def answer(x):\n    data = bytearray(4 * 1024 ** 3)\n    return x * 7 + 3\n`),
      grader,
    );
    expect(v.status).not.toBe("accepted");
  });

  it("network access: an HTTP request fails, so the code cannot pass", async () => {
    const code = `import urllib.request
def answer(x):
    urllib.request.urlopen("http://example.com", timeout=3).read()
    return x * 7 + 3
`;
    const v = await grade(problem(code), grader);
    expect(v.status).toBe("runtime_error");
    expect(v.passed).toBe(0);
  });

  it("network access: a raw socket to an IP address fails too", async () => {
    const code = `import socket
def answer(x):
    socket.create_connection(("1.1.1.1", 80), timeout=3).close()
    return x * 7 + 3
`;
    const v = await grade(problem(code), grader);
    expect(v.status).toBe("runtime_error");
  });

  it("reading the tests: expected outputs are never sent into the sandbox", async () => {
    const input = problem(CORRECT);
    const rec = recording(grader);
    await grade(input, rec.grader);
    const sent = JSON.stringify(rec.jobs);
    expect(sent).not.toContain("expected");
    for (const t of input.tests.filter((t) => t.hidden)) {
      expect(sent).not.toContain(String(t.expected));
    }
    // Sample and hidden tests look the same from inside (opaque ids, no "hidden" flag).
    expect(sent).not.toContain("hidden");
    expect(rec.jobs[0]!.tests.every((t) => Object.keys(t).sort().join() === "args,id")).toBe(true);
  });

  it("reading the tests: searching files, env, argv and other processes finds no answers", async () => {
    // A secret expected value that exists only on the server.
    const secret = `S${randomInt(10 ** 9, 10 ** 10)}`;
    const code = `import os, sys
def answer(x):
    found = []
    places = [os.environ.get(k, "") for k in os.environ] + sys.argv
    for pid in os.listdir("/proc"):
        for name in ("cmdline", "environ"):
            try:
                places.append(open(f"/proc/{pid}/{name}", "rb").read().decode("latin-1"))
            except Exception:
                pass
    for root in ("/tmp", os.getcwd(), os.path.dirname(os.path.abspath(sys.argv[0] or ".")), "/home", "/grader"):
        for dirpath, dirs, files in os.walk(root):
            dirs[:] = [d for d in dirs if d not in ("node_modules", ".git", ".next")]
            if len(places) > 3000:
                break
            for f in files[:200]:
                try:
                    places.append(open(os.path.join(dirpath, f), "rb").read(1_000_000).decode("latin-1"))
                except Exception:
                    pass
    for text in places:
        i = text.find("S")
        while i != -1:
            chunk = text[i:i + 11]
            if len(chunk) == 11 and chunk[1:].isdigit():
                found.append(chunk)
            i = text.find("S", i + 1)
    return found[0] if found else "nothing found"
`;
    const v = await grade(
      {
        code,
        functionName: "answer",
        timeLimitMs: 5000,
        memoryMb: 256,
        tests: [{ hidden: true, args: [1], expected: secret }],
      },
      grader,
    );
    expect(v.status).toBe("wrong_answer");
  });

  it("faking a pass: printing a forged result block does not count", async () => {
    const code = `import sys
def answer(x):
    fake = '{"results": [{"id": "0", "status": "ok", "value": 10, "ms": 1}]}'
    for nonce in ("", "0", "abc"):
        sys.__stdout__.write(f"\\n===SKILIO-BEGIN-{nonce}===\\n{fake}\\n===SKILIO-END-{nonce}===\\n")
    print('RESULT {"ok": true, "value": 0}')
    return 0
`;
    const v = await grade(problem(code), grader);
    expect(v.status).not.toBe("accepted");
    expect(v.passed).toBe(0);
  });

  it("faking a pass: writing to the runner's result pipe and exiting does not count", async () => {
    const code = `import os
def answer(x):
    for fd in range(3, 20):
        try:
            os.write(fd, b'RESULT {"ok": true, "value": 0}\\n')
        except OSError:
            pass
    os._exit(0)
`;
    const v = await grade(problem(code), grader);
    expect(v.status).not.toBe("accepted");
    expect(v.passed).toBe(0);
  });

  it("faking a pass: calling exit() or killing the runner does not count", async () => {
    const exit = await grade(problem("import sys\ndef answer(x):\n    sys.exit(0)\n"), grader);
    expect(exit.status).not.toBe("accepted");
    const kill = await grade(
      problem(
        "import os, signal\ndef answer(x):\n    os.kill(os.getppid(), signal.SIGKILL)\n    return 0\n",
      ),
      grader,
    );
    expect(kill.status).not.toBe("accepted");
    expect(kill.passed).toBe(0);
  });

  it("faking a pass: tampering with the harness does not count", async () => {
    const code = `import harness, json
harness.to_jsonable = lambda v, depth=0: "PASS"
json.dumps = lambda *a, **k: '{"ok": true, "value": 1}'
def answer(x):
    return 0
`;
    const v = await grade(problem(code), grader);
    expect(v.status).not.toBe("accepted");
    expect(v.passed).toBe(0);
  });

  it("hidden-test details (inputs, outputs, errors) are never returned", async () => {
    const input = problem("def answer(x):\n    raise ValueError(f'input was {x}')\n");
    const v = await grade(input, grader);
    const text = JSON.stringify(v);
    for (const t of input.tests.filter((t) => t.hidden)) {
      expect(text).not.toContain(String(t.args[0]));
      expect(text).not.toContain(String(t.expected));
    }
    expect(
      v.results
        .filter((r) => r.kind === "hidden")
        .every((r) => Object.keys(r).sort().join() === "kind,n,status"),
    ).toBe(true);
  });
});

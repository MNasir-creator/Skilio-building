import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const run = vi.fn();
vi.mock("@/components/problems/use-python-runner", () => ({
  usePythonRunner: () => ({ phase: "idle", run, stop: vi.fn() }),
}));

const { TryIt, asScript, describeOutcome, TRY_IT_FUNCTION } =
  await import("@/components/content/try-it");

describe("Try it yourself", () => {
  it("runs the example as a script with an empty helper function", () => {
    const script = asScript('print("hi")');
    expect(script.startsWith('print("hi")\n')).toBe(true);
    expect(script).toContain(`def ${TRY_IT_FUNCTION}():`);
  });

  it("shows printed output, errors with their output, and timeouts", () => {
    expect(
      describeOutcome({ kind: "results", results: [{ ok: true, stdout: "3\n", ms: 1 }] }),
    ).toEqual({ kind: "ok", text: "3\n" });
    expect(
      describeOutcome({
        kind: "results",
        results: [
          {
            ok: false,
            error: "NameError",
            message: "name 'x' is not defined",
            stdout: "a\n",
            ms: 1,
          },
        ],
      }),
    ).toEqual({ kind: "error", text: "NameError: name 'x' is not defined", stdout: "a\n" });
    expect(describeOutcome({ kind: "timeout", seconds: 5 }).kind).toBe("error");
  });

  it("runs the edited code in the browser and shows the result", async () => {
    run.mockResolvedValueOnce({ kind: "results", results: [{ ok: true, stdout: "5\n", ms: 2 }] });
    render(<TryIt initialCode={"x = 2\nprint(x + 3)"} />);
    const box = screen.getByLabelText("Your code");
    fireEvent.change(box, { target: { value: "print(5)" } });
    fireEvent.click(screen.getByRole("button", { name: "Run code" }));
    expect(run).toHaveBeenCalledWith(asScript("print(5)"), TRY_IT_FUNCTION, [{ args: [] }]);
    expect(await screen.findByText("5")).toBeTruthy();
    // Reset brings the original example back.
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect((box as HTMLTextAreaElement).value).toBe("x = 2\nprint(x + 3)");
  });
});

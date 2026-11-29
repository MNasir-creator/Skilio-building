# Runs ONE test in its own process. Reads {"code","function","args"} as JSON
# on stdin and writes one line "RESULT <json>" to the original stdout.
# Everything the learner prints is captured (capped) and never returned for
# hidden tests.
import io
import json
import os
import sys

MAX_CAPTURE = 64 * 1024


class OutputLimit(BaseException):
    pass


class CappedIO(io.TextIOBase):
    """Counts what the learner prints and throws it away (hidden-test output is never shown)."""

    def __init__(self, limit):
        self.limit = limit
        self.size = 0

    def write(self, s):
        self.size += len(s)
        if self.size > self.limit:
            raise OutputLimit()
        return len(s)

    def writable(self):
        return True


def main():
    job = json.loads(sys.stdin.read())
    result_fd = os.dup(1)
    devnull = os.open(os.devnull, os.O_WRONLY)
    os.dup2(devnull, 1)
    os.dup2(devnull, 2)
    cap_out, cap_err = CappedIO(MAX_CAPTURE), CappedIO(MAX_CAPTURE)
    sys.stdout, sys.stderr = cap_out, cap_err
    sys.stdin = io.StringIO("")

    import harness

    try:
        ok, payload = harness.call_solution(job["code"], job["function"], job["args"])
        result = {"ok": ok, **payload}
    except OutputLimit:
        result = {"ok": False, "error": "OutputLimit", "message": "Too much output."}
    except MemoryError:
        result = {"ok": False, "error": "MemoryError", "message": "Memory limit exceeded."}
    except RecursionError:
        result = {"ok": False, "error": "RecursionError", "message": "Too much recursion."}
    except BaseException as e:  # includes SystemExit from the learner's code
        result = {"ok": False, "error": type(e).__name__, "message": str(e)[:500]}
    # Even if the learner's code caught OutputLimit, too much output still fails.
    if cap_out.size > MAX_CAPTURE or cap_err.size > MAX_CAPTURE:
        result = {"ok": False, "error": "OutputLimit", "message": "Too much output."}
    try:
        line = "RESULT " + json.dumps(result, allow_nan=False) + "\n"
    except (TypeError, ValueError) as e:
        line = "RESULT " + json.dumps({"ok": False, "error": "TypeError", "message": str(e)[:500]}) + "\n"
    os.write(result_fd, line.encode("utf-8", "replace"))
    os._exit(0)


main()

/* Run in the browser: executes the learner's code against the SAMPLE tests in
 * Pyodide, inside this Web Worker. It awards nothing and never sees hidden
 * tests. The page stops it with worker.terminate() on timeout or Stop. */
/* global importScripts, loadPyodide */
let pyodide = null;

const RUN_PY = `
import io, json, sys
import harness

class _Limit(BaseException):
    pass

class _Cap(io.TextIOBase):
    def __init__(self, limit):
        self.limit = limit
        self.parts = []
        self.size = 0
    def write(self, s):
        self.size += len(s)
        if self.size > self.limit:
            raise _Limit()
        self.parts.append(s)
        return len(s)
    def writable(self):
        return True

def _skilio_run(code, fn, args_json, limit):
    cap = _Cap(limit)
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = cap
    try:
        ok, payload = harness.call_solution(code, fn, json.loads(args_json))
        res = {"ok": ok, **payload}
    except _Limit:
        res = {"ok": False, "error": "OutputLimit", "message": f"Too much output (over {limit:,} characters)."}
    except BaseException as e:
        res = {"ok": False, "error": type(e).__name__, "message": str(e)[:500]}
    finally:
        sys.stdout, sys.stderr = old_out, old_err
    if cap.size > limit:
        res = {"ok": False, "error": "OutputLimit", "message": f"Too much output (over {limit:,} characters)."}
    res["stdout"] = "".join(cap.parts)
    try:
        return json.dumps(res, allow_nan=False)
    except (TypeError, ValueError) as e:
        return json.dumps({"ok": False, "error": "TypeError", "message": str(e)[:500], "stdout": res["stdout"]})
`;

async function init(indexURL, harness) {
  importScripts(indexURL + "pyodide.js");
  pyodide = await loadPyodide({ indexURL });
  pyodide.setStdin({ error: true });
  pyodide.FS.writeFile("/home/pyodide/harness.py", harness);
  await pyodide.runPythonAsync("import sys\nsys.path.insert(0, '/home/pyodide')\n" + RUN_PY);
}

self.onmessage = async (event) => {
  const msg = event.data;
  try {
    if (msg.type === "init") {
      await init(msg.indexURL, msg.harness);
      self.postMessage({ type: "ready" });
      return;
    }
    if (msg.type === "run") {
      const needsPandas =
        JSON.stringify(msg.tests).includes("__dataframe__") ||
        JSON.stringify(msg.tests).includes("__series__");
      await pyodide.loadPackagesFromImports(msg.code);
      if (needsPandas) await pyodide.loadPackage("pandas");
      self.postMessage({ type: "started", id: msg.id });
      const run = pyodide.globals.get("_skilio_run");
      const results = [];
      for (const test of msg.tests) {
        const started = performance.now();
        const raw = run(msg.code, msg.functionName, JSON.stringify(test.args), msg.maxStdout);
        const ms = Math.round(performance.now() - started);
        if (raw.length > 1_000_000) {
          results.push({
            ok: false,
            error: "OutputLimit",
            message: "The returned value is too large.",
            stdout: "",
            ms,
          });
        } else {
          results.push({ ...JSON.parse(raw), ms });
        }
      }
      run.destroy();
      self.postMessage({ type: "results", id: msg.id, results });
    }
  } catch (error) {
    self.postMessage({
      type: "error",
      id: msg.id,
      message: String((error && error.message) || error),
    });
  }
};

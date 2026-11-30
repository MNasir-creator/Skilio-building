# Sandbox runner: runs each test in a separate, limited child process and
# prints one JSON result block. It receives test INPUTS only; expected
# outputs never enter the sandbox, so pass/fail is decided by the server.
import json
import os
import resource
import select
import signal
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
# The result block is framed with a one-time nonce chosen by the server, so a
# stray "result" printed by anything else is ignored. (Even a forged block
# would only contain return values: the server compares them with expected
# outputs that never enter the sandbox, so forging a pass means solving it.)


def limits(memory_mb, cpu_s):
    def apply():
        os.setsid()
        mem = memory_mb * 1024 * 1024
        resource.setrlimit(resource.RLIMIT_AS, (mem, mem))
        resource.setrlimit(resource.RLIMIT_CPU, (cpu_s, cpu_s + 1))
        resource.setrlimit(resource.RLIMIT_FSIZE, (1024 * 1024, 1024 * 1024))
        resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
        resource.setrlimit(resource.RLIMIT_NOFILE, (64, 64))
        if os.geteuid() != 0:
            # Stops fork bombs. (Root ignores this limit, so the sandbox never runs us as root.)
            resource.setrlimit(resource.RLIMIT_NPROC, (128, 128))

    return apply


def run_one(job, test):
    lim = job["limits"]
    payload = json.dumps({"code": job["code"], "function": job["function"], "args": test["args"]})
    env = {
        "PATH": "/usr/local/bin:/usr/bin:/bin",
        "HOME": "/tmp",
        "LANG": "C.UTF-8",
        "PYTHONDONTWRITEBYTECODE": "1",
        "PYTHONHASHSEED": "0",
        "OPENBLAS_NUM_THREADS": "1",
        "OMP_NUM_THREADS": "1",
        "MKL_NUM_THREADS": "1",
    }
    start = time.monotonic()
    proc = subprocess.Popen(
        [sys.executable, os.path.join(HERE, "child.py")],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        cwd="/tmp",
        env=env,
        preexec_fn=limits(lim["memory_mb"], int(lim["timeout_s"]) + 1),
        close_fds=True,
    )
    try:
        proc.stdin.write(payload.encode())
        proc.stdin.close()
    except BrokenPipeError:
        pass

    deadline = start + lim["timeout_s"]
    out = bytearray()
    status = None
    fd = proc.stdout.fileno()
    while True:
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            status = "time_limit"
            break
        ready, _, _ = select.select([fd], [], [], min(remaining, 0.25))
        if ready:
            chunk = os.read(fd, 65536)
            if not chunk:
                break
            out.extend(chunk)
            if len(out) > lim["output_bytes"]:
                status = "output_limit"
                break
    try:
        os.killpg(proc.pid, signal.SIGKILL)
    except (ProcessLookupError, PermissionError):
        pass
    proc.wait()
    ms = int((time.monotonic() - start) * 1000)
    if status:
        return {"id": test["id"], "status": status, "ms": ms}

    result_line = None
    for line in out.decode("utf-8", "replace").splitlines():
        if line.startswith("RESULT "):
            result_line = line[7:]
    if result_line is None:
        # Killed by a limit (memory/CPU/file size) or crashed before reporting.
        sig = -proc.returncode if proc.returncode and proc.returncode < 0 else None
        if sig in (signal.SIGXCPU, signal.SIGKILL):
            return {"id": test["id"], "status": "time_limit", "ms": ms}
        return {"id": test["id"], "status": "runtime_error", "error": "Crash", "ms": ms}
    try:
        data = json.loads(result_line)
    except ValueError:
        return {"id": test["id"], "status": "runtime_error", "error": "BadResult", "ms": ms}
    if data.get("error") == "OutputLimit":
        return {"id": test["id"], "status": "output_limit", "ms": ms}
    if data.get("ok"):
        return {"id": test["id"], "status": "ok", "value": data.get("value"), "ms": ms}
    return {
        "id": test["id"],
        "status": "runtime_error",
        "error": str(data.get("error", "Error"))[:80],
        "message": str(data.get("message", ""))[:500],
        "ms": ms,
    }


def main():
    if len(sys.argv) > 1 and sys.argv[1] != "-":
        with open(sys.argv[1]) as f:
            job = json.load(f)
        try:
            os.unlink(sys.argv[1])  # learner code never sees the job file
        except OSError:
            pass
    else:
        job = json.loads(sys.stdin.read())
    nonce = str(job["nonce"])
    results = [run_one(job, t) for t in job["tests"]]
    sys.stdout.write(
        "\n===SKILIO-BEGIN-" + nonce + "===\n"
        + json.dumps({"results": results})
        + "\n===SKILIO-END-" + nonce + "===\n"
    )
    sys.stdout.flush()


main()

"""Runs every Python example in content/tutorials and checks the shown output.

A ```python block is run on its own in a fresh interpreter (with a time limit).
If the next block is ```text, the printed output must match it exactly
(trailing spaces ignored). ```python-error blocks are skipped on purpose.

Usage: npm run content:check                        (all courses)
       npm run content:check -- python              (one course folder)
       npm run content:check -- 05-python-variables.md  (one page)
"""

import pathlib
import re
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent / "content" / "tutorials"
FENCE = re.compile(r"^```([\w+-]*)\n(.*?)^```\s*$", re.S | re.M)
RUNNABLE = {"python"}


def blocks(text: str):
    body = text.split("\n---\n", 1)[1] if text.startswith("---") else text
    return [(m.group(1), m.group(2)) for m in FENCE.finditer(body)]


def norm(s: str) -> str:
    return "\n".join(line.rstrip() for line in s.strip("\n").splitlines())


def main() -> int:
    args = sys.argv[1:]
    only = [a for a in args if not a.endswith(".md")]
    pages = {pathlib.Path(a).name for a in args if a.endswith(".md")}
    folders = [p for p in sorted(ROOT.iterdir()) if p.is_dir() and (not only or p.name in only)]
    failures = 0
    checked = 0
    for folder in folders:
        for page in sorted(folder.glob("*.md")):
            if pages and page.name not in pages:
                continue
            found = blocks(page.read_text(encoding="utf8"))
            for i, (lang, code) in enumerate(found):
                if lang not in RUNNABLE:
                    continue
                expected = found[i + 1][1] if i + 1 < len(found) and found[i + 1][0] == "text" else None
                with tempfile.TemporaryDirectory() as tmp:
                    try:
                        run = subprocess.run(
                            [sys.executable, "-c", code],
                            capture_output=True,
                            text=True,
                            timeout=20,
                            cwd=tmp,
                        )
                    except subprocess.TimeoutExpired:
                        print(f"FAIL {page.name} block {i + 1}: timed out")
                        failures += 1
                        continue
                checked += 1
                where = f"{folder.name}/{page.name} block {i + 1}"
                if run.returncode != 0:
                    failures += 1
                    print(f"FAIL {where}: exited {run.returncode}\n{run.stderr.strip()[-600:]}\n")
                elif expected is not None and norm(run.stdout) != norm(expected):
                    failures += 1
                    print(f"FAIL {where}: output differs\n--- shown\n{expected}--- real\n{run.stdout}")
    print(f"{checked} examples run, {failures} failed")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())

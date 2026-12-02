"""Runs every Python and C++ example in content/tutorials and checks the shown output.

A ```python block is run on its own in a fresh interpreter (with a time limit).
A ```cpp block that contains a main function is compiled with g++ (C++20,
warnings are errors) and run. Shorter C++ fragments without main are skipped,
and so are files of multi-file examples (blocks that include a local "header.h").
If the next block is ```text, the printed output must match it exactly
(trailing spaces ignored). ```python-error blocks are skipped on purpose;
a ```cpp-error program must fail to compile. ```console blocks show sample
runs with typed input and are not checked.

Usage: npm run content:check                        (all courses)
       npm run content:check -- cpp                 (one course folder)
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
RUNNABLE = {"python", "cpp", "cpp-error"}
CXX = ["g++", "-std=c++20", "-Wall", "-Wextra", "-Werror", "-O1"]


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
                if lang.startswith("cpp") and ("int main" not in code or '#include "' in code):
                    continue
                expected = found[i + 1][1] if i + 1 < len(found) and found[i + 1][0] == "text" else None
                where = f"{folder.name}/{page.name} block {i + 1}"
                with tempfile.TemporaryDirectory() as tmp:
                    try:
                        if lang.startswith("cpp"):
                            src = pathlib.Path(tmp) / "main.cpp"
                            src.write_text(code, encoding="utf8")
                            built = subprocess.run(
                                [*CXX, str(src), "-o", str(pathlib.Path(tmp) / "main")],
                                capture_output=True,
                                text=True,
                                timeout=60,
                                cwd=tmp,
                            )
                            if lang == "cpp-error" or built.returncode != 0:
                                checked += 1
                                if lang == "cpp-error" and built.returncode == 0:
                                    failures += 1
                                    print(f"FAIL {where}: expected a compile error but it compiled\n")
                                elif lang == "cpp":
                                    failures += 1
                                    print(f"FAIL {where}: does not compile\n{built.stderr.strip()[-900:]}\n")
                                continue
                            command = [str(pathlib.Path(tmp) / "main")]
                        else:
                            command = [sys.executable, "-c", code]
                        run = subprocess.run(
                            command,
                            capture_output=True,
                            text=True,
                            timeout=20,
                            cwd=tmp,
                            stdin=subprocess.DEVNULL,
                        )
                    except subprocess.TimeoutExpired:
                        print(f"FAIL {where}: timed out")
                        failures += 1
                        continue
                checked += 1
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

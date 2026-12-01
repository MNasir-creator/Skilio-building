---
title: Getting started with Python
summary: Install Python, run code in the interactive shell and in a script file, and choose a code editor.
chapter: Getting started
minutes: 10
quiz:
  - q: "What is the interactive shell (the >>> prompt) good for?"
    kind: single
    options: ["Writing long programs you want to keep", "Trying small pieces of code and seeing the result at once", "Installing Python", "Drawing pictures"]
    correct: [1]
    explain: "The shell runs each line as soon as you press Enter, which is perfect for quick experiments."
  - q: "Which file extension do Python script files use?"
    kind: single
    options: [".python", ".pt", ".py", ".exe"]
    correct: [2]
    explain: "Python files end in .py, for example hello.py."
  - q: "How do you run a script called report.py from a terminal?"
    kind: single
    options: ["run report", "python report.py", "open report.py", "report.py --python"]
    correct: [1]
    explain: "Type python (or python3 on some systems) followed by the file name."
  - q: "In the shell, typing `3 * 4` and pressing Enter shows 12. What happens if the same line is in a script without print()?"
    kind: single
    options: ["It also shows 12", "Nothing is shown", "It is an error"]
    correct: [1]
    explain: "Only the interactive shell echoes values automatically. In a script you must call print() to see a result."
  - q: "How can you check which version of Python is installed?"
    kind: single
    options: ["python --version", "python --help-me", "version python", "print(version)"]
    correct: [0]
    explain: "python --version (or python3 --version) prints the installed version, such as Python 3.12.4."
---
Before you write bigger programs, it helps to know **where** Python code runs and **how** to run it. This page shows the three places you will use most: the **Try it yourself** box on this site, the **interactive shell** on your own computer, and **script files** that you save and run again and again. None of this is hard, and you only need to set it up once.

If you just want to learn, you can skip installing anything for now: every Python example on this site runs in your browser with **Try it yourself**. Come back to this page when you want Python on your own computer.

## Python versions

There have been two big families of Python: Python 2 and Python 3. Python 2 is retired and no longer updated. **Always use Python 3.** This course uses features from Python 3.10 and newer.

From Python itself you can ask for the version that is running your code:

```python
import sys

print(sys.version_info.major)
```

```text
3
```

`import sys` loads a built-in **module** (a toolbox of extra features). You will learn about modules later; for now, notice that the major version is 3.

## Installing Python

- **Windows**: download the installer from python.org. On the first screen, tick **"Add python.exe to PATH"**, then click Install. Ticking that box lets you type `python` in a terminal.
- **macOS**: download the installer from python.org, or install it with Homebrew (`brew install python`). On macOS the command is usually `python3`.
- **Linux**: Python 3 is usually already installed. Try `python3 --version` in a terminal.

To check that it worked, open a terminal (Command Prompt or PowerShell on Windows, Terminal on macOS and Linux) and type:

```text
python --version
```

You should see something like `Python 3.12.4`. If the command is not found, try `python3 --version`.

## The interactive shell

Type `python` (or `python3`) in a terminal and press Enter. You will see a prompt with three arrows, `>>>`. This is the **interactive shell**, also called the REPL (read, evaluate, print, loop). Type a line, press Enter, and Python runs it immediately:

```text
>>> 2 + 3
5
>>> "data" * 3
'datadatadata'
>>> print("Hi there")
Hi there
```

The shell is ideal for quick experiments: checking how a function behaves, doing a calculation or testing a small idea. To leave it, type `exit()` and press Enter.

One special thing about the shell: it **shows the value** of each expression automatically, even without `print()`. A script does not do that, as you will see below.

## Script files

For anything longer than a few lines, write your code in a **script file**: a plain text file whose name ends in `.py`, such as `hello.py`. Save it, then run it from a terminal in the same folder:

```text
python hello.py
```

A script runs from top to bottom, exactly like the examples on this site. It is how real programs are written, because you can save the file, change it, share it and run it again.

Here is a small script that prints a short report:

```python
student = "Hassan"
lessons_done = 12
lessons_total = 50

percent = lessons_done / lessons_total * 100
print("Student:", student)
print("Progress:", percent, "%")
```

```text
Student: Hassan
Progress: 24.0 %
```

## Why print() matters in scripts

In the shell, typing `3 * 4` shows `12`. In a script, a line such as `3 * 4` is calculated and then thrown away, because nobody asked to show it. You must use `print()` to see results:

```python
3 * 4          # calculated, but nothing is shown
print(3 * 4)   # this line shows the result
```

```text
12
```

This is one of the most common surprises for beginners who move from the shell to a script. If your program runs without errors but shows nothing, check that you used `print()`.

## Choosing a code editor

You can write Python in any plain text editor, but a **code editor** makes life easier. It colours your code, points out mistakes and can run your program with one key. Popular free choices:

- **Visual Studio Code** with the Python extension: works on every system and is the most common choice.
- **PyCharm Community**: an editor made specially for Python.
- **Thonny**: very simple, designed for beginners, with Python built in.
- **Jupyter notebooks**: popular in data science; you run code in small cells and see tables and charts right below. You will meet notebook-style work in the Pandas course.

Avoid word processors such as Microsoft Word: they change straight quotes into curly ones and add hidden formatting that Python cannot read.

## Organising your work

A few habits that save trouble later:

- Make one folder for this course, for example `python-course`, and keep your scripts there.
- Give files short, clear names with no spaces: `budget.py`, `word_count.py`.
- Never call your own file `random.py`, `math.py` or another name that Python already uses for a module. Python may load your file instead of the real module and give strange errors.
- Save before you run. Many "my change did nothing" moments are just an unsaved file.

## Running code on this site

Every Python example in this course has a **Try it yourself** button. It opens an editor right on the page where you can change the code and press **Run code**. It runs a real Python interpreter inside your browser, so the first run takes a few seconds while Python loads.

Try it now with the program below. Change the name and the number of lessons, then run it again:

```python
name = "Layla"
lessons_per_week = 4
weeks = 6

print(name, "will finish", lessons_per_week * weeks, "lessons in", weeks, "weeks.")
```

```text
Layla will finish 24 lessons in 6 weeks.
```

## Common mistakes

- **Typing Python code into the terminal prompt instead of the shell.** If you see an error like `'print' is not recognized`, you are talking to the terminal, not Python. Start the shell with `python` first, or put the code in a `.py` file.
- **Typing `python hello.py` inside the shell.** The `>>>` prompt only understands Python code. Exit the shell first, then run the script from the terminal.
- **Forgetting `print()` in scripts.** Values are only shown automatically in the shell.
- **Running the script from the wrong folder.** If Python says it cannot find `hello.py`, move to the folder that contains the file (with `cd`) or give the full path.

## Summary

- Use Python 3. Check your version with `python --version` (or `python3 --version`).
- The interactive shell (`>>>`) runs one line at a time and shows values automatically.
- Scripts are `.py` files you run with `python file.py`; in a script you need `print()` to see results.
- A code editor such as VS Code, PyCharm or Thonny makes writing Python easier.
- On this site, **Try it yourself** runs Python in your browser for practice.

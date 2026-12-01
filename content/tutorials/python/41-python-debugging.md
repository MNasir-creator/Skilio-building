---
title: Debugging Python code
summary: A calm, repeatable way to find bugs - reproduce, read the error, print and inspect values, use breakpoints, logging and tests.
chapter: Files and errors
minutes: 11
quiz:
  - q: "What is the first step when you find a bug?"
    kind: single
    options: ["Rewrite the whole program", "Reproduce it reliably with a small example", "Ask someone else immediately"]
    correct: [1]
    explain: "If you can make the bug happen on demand, you can test every idea about its cause."
  - q: "What does `breakpoint()` do?"
    kind: single
    options: ["Ends the program", "Pauses the program and opens the debugger at that line", "Prints all variables"]
    correct: [1]
    explain: "breakpoint() starts pdb, where you can inspect values and step through code."
  - q: "Which logging level is meant for detailed information that you only need while debugging?"
    kind: single
    options: ["DEBUG", "WARNING", "ERROR", "CRITICAL"]
    correct: [0]
    explain: "DEBUG is the most detailed level and is usually switched off in production."
  - q: "What does `print(f\"{total=}\")` show when total is 42?"
    kind: single
    options: ["42", "total=42", "{total=}"]
    correct: [1]
    explain: "The = in an f-string prints the expression and its value."
  - q: "What is 'rubber duck debugging'?"
    kind: single
    options: ["Using a special debugger", "Explaining your code line by line out loud, which often reveals the bug", "Deleting code until it works"]
    correct: [1]
    explain: "Explaining what each line should do forces you to notice where reality differs."
---
Every programmer, at every level, writes bugs. What separates experienced developers from beginners is not fewer bugs, but a calm, systematic way of finding them. **Debugging** is detective work: you gather evidence, form a theory, test it, and narrow down where the program's behaviour differs from what you expected. This page gives you a step-by-step method and the tools Python provides, from simple `print` calls to the built-in debugger and the logging module.

## A method that works

1. **Reproduce** the bug. Find the smallest input that makes it happen every time.
2. **Read** the error message and traceback, from the bottom up.
3. **Locate**: find the first place where a value is not what you expected.
4. **Explain** why it is wrong. Do not change code until you can.
5. **Fix** it, then **test**: run the failing case again, plus the cases that already worked.

Guessing and changing random lines ("maybe if I add +1 here...") wastes time and often adds new bugs. Each step above is about **evidence**.

## Read the message first

Many bugs are solved by reading the error carefully. Common messages and what they usually mean:

| Message | Usually means |
|---|---|
| `NameError: name 'totl' is not defined` | a typo, or a variable used before it was assigned |
| `TypeError: can only concatenate str (not "int") to str` | text and a number joined with `+` |
| `TypeError: 'NoneType' object is not subscriptable` | a function returned `None` (often a missing `return`) |
| `IndexError: list index out of range` | an off-by-one error or an empty list |
| `KeyError: 'email'` | the dictionary has no such key; check spelling or use `get()` |
| `AttributeError: 'list' object has no attribute 'split'` | calling a string method on a list |

## Logic bugs: no error, wrong answer

The trickiest bugs give no error at all; the result is just wrong. This function should average the marks above 50, but the answer looks too low:

```python
def average_passing(marks):
    total = 0
    for m in marks:
        if m > 50:
            total += m
    return total / len(marks)

print(average_passing([40, 60, 80]))
```

```text
46.666666666666664
```

The expected answer is 70 (the average of 60 and 80). To find out why, look at the values the program is really using.

## Print debugging

The quickest tool is a well-placed `print`. The f-string `=` trick shows names and values together:

```python
def average_passing(marks):
    total = 0
    for m in marks:
        if m > 50:
            total += m
    print(f"{total=} {len(marks)=}")
    return total / len(marks)

average_passing([40, 60, 80])
```

```text
total=140 len(marks)=3
```

The total is right, but it is divided by **all** marks (3) instead of only the passing ones (2). Now the fix is obvious:

```python
def average_passing(marks):
    passing = [m for m in marks if m > 50]
    if not passing:
        return 0
    return sum(passing) / len(passing)

print(average_passing([40, 60, 80]))
print(average_passing([10, 20]))
```

```text
70.0
0
```

Notice the extra test with no passing marks: fixing one bug is a good moment to check the edge cases around it.

## Check types and shapes

Many bugs come from a value being a different **type** than you think: a number stored as text, a list where you expected one item, `None` instead of a result. `type()` and `repr()` reveal it, including hidden spaces and new lines:

```python
row = "Amina, 88 \n"
name, score = row.split(",")
print(repr(name), repr(score), type(score).__name__)
print(score.strip() == "88")
```

```text
'Amina' ' 88 \n' str
True
```

`repr` showed that `score` still contains a space and a new line, which would make `score == "88"` false.

## The debugger: breakpoint()

Python has a built-in debugger called **pdb**. Put `breakpoint()` on a line, run the program in a terminal, and it pauses there. You can then type commands:

| Command | Does |
|---|---|
| `p name` | print a variable |
| `n` | run the next line |
| `s` | step into a function call |
| `c` | continue until the next breakpoint |
| `l` | list the code around the current line |
| `q` | quit |

```text
def apply_discount(price, percent):
    breakpoint()
    return price - price * percent / 100
```

Code editors such as VS Code and PyCharm offer the same features with buttons: click in the margin to set a breakpoint, then step through the code and watch variables change. Learning your editor's debugger is one of the best investments you can make. (The debugger needs an interactive terminal, so it does not run in Try it yourself.)

## Logging instead of print

`print` statements are fine while you investigate, but in real programs you want messages that can be switched on and off, and that record when and where they happened. That is what the **logging** module is for:

```python
import logging
import sys

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s", stream=sys.stdout)
log = logging.getLogger("shop")

def checkout(cart):
    log.debug("cart contents: %s", cart)        # hidden at INFO level
    total = sum(cart.values())
    log.info("checkout total %.2f", total)
    if total > 1000:
        log.warning("large order: %.2f", total)
    return total

checkout({"pen": 3.0, "laptop": 1200.0})
```

```text
INFO checkout total 1203.00
WARNING large order: 1203.00
```

The levels, from most to least detailed, are `DEBUG`, `INFO`, `WARNING`, `ERROR` and `CRITICAL`. Setting the level to `DEBUG` would also show the cart contents; in production you would usually keep it at `INFO` or `WARNING`.

## Rubber duck debugging

Explain your code, line by line, to someone else, or to a rubber duck on your desk. Saying "this line adds the mark to the total, and then we divide by the number of marks" out loud is often exactly when you notice the problem. It sounds silly, and it works remarkably often.

## Shrink the problem

If a big program fails, cut it down. Comment out parts, use smaller data, and test one function at a time, until you find the smallest piece of code that still shows the bug. A small example is also exactly what you should share when asking for help online or from a mentor.

## Prevent bugs with tests

Once you have fixed a bug, write a small test that would have caught it, so it can never come back unnoticed:

```python
def average_passing(marks):
    passing = [m for m in marks if m > 50]
    return sum(passing) / len(passing) if passing else 0

assert average_passing([40, 60, 80]) == 70
assert average_passing([]) == 0
assert average_passing([100]) == 100
print("tests passed")
```

```text
tests passed
```

## Common mistakes

- **Changing code before understanding the bug.** Find the cause first.
- **Changing several things at once**, so you cannot tell which change helped.
- **Ignoring the traceback** or reading it from the top.
- **Leaving debug prints in finished code.** Remove them, or use logging.
- **Not re-testing the cases that worked before**, so the fix breaks something else.

## Summary

- Debug with a method: reproduce, read, locate, explain, fix, test.
- Read error messages carefully; logic bugs need you to inspect real values.
- `print(f"{value=}")`, `repr()` and `type()` reveal what the program is really working with.
- `breakpoint()` and your editor's debugger let you pause and step through code.
- Use the `logging` module for messages in real programs.
- Turn every fixed bug into a test.

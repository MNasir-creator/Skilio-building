---
title: Python output with print()
summary: Show values clearly with print() - several values at once, separators, line endings and neat number formatting.
chapter: Getting started
minutes: 10
quiz:
  - q: "What does `print(\"a\", \"b\", \"c\")` show?"
    kind: single
    options: ["abc", "a b c", "a,b,c", "a\\nb\\nc"]
    correct: [1]
    explain: "print() puts a space between values by default."
  - q: "What does `print(\"a\", \"b\", sep=\"-\")` show?"
    kind: single
    options: ["a b", "a-b", "ab-", "-a-b"]
    correct: [1]
    explain: "sep changes what goes between the values."
  - q: "Which argument stops print() from starting a new line at the end?"
    kind: single
    options: ["sep=\"\"", "end=\"\"", "newline=False", "line=0"]
    correct: [1]
    explain: "end is what print() adds after the last value. It is a new line by default."
  - q: "What does `\\n` inside a string mean?"
    kind: single
    options: ["The letter n", "A new line", "A tab", "Nothing"]
    correct: [1]
    explain: "\\n is an escape sequence for a line break."
  - q: "What is shown by `print(f\"{3.14159:.2f}\")`?"
    kind: single
    options: ["3.14159", "3.1", "3.14", "3"]
    correct: [2]
    explain: ":.2f formats the number with exactly 2 digits after the decimal point."
---
Almost every program needs to **show** something: a result, a message, a table or a warning. In Python the everyday tool for this is `print()`. You have already used it, but it can do much more than print one piece of text. This page shows how to print several values, control what goes between them and at the end of the line, and make numbers look neat. These skills make your programs' output clear and professional.

## Printing several values

Give `print()` several values separated by commas. It prints them on one line with a **space** between each:

```python
name = "Bilal"
age = 27
print("Name:", name, "Age:", age)
```

```text
Name: Bilal Age: 27
```

You can mix text and numbers freely; `print()` converts each value to text for you. This is the easiest way to label a result.

## Printing an empty line

`print()` with nothing inside prints a blank line, which is useful to separate parts of your output:

```python
print("Report")
print()
print("Total: 42")
```

```text
Report

Total: 42
```

## Changing the separator with sep

By default the separator is a space. The `sep` argument changes it:

```python
print("2026", "12", "01", sep="-")
print("red", "green", "blue", sep=", ")
print("a", "b", "c", sep="")
```

```text
2026-12-01
red, green, blue
abc
```

`sep=""` (an empty string) puts nothing at all between the values.

## Changing the line ending with end

After the last value, `print()` normally adds a **new line**, so the next `print()` starts on a fresh line. The `end` argument changes what is added:

```python
print("Loading", end="")
print("...", end="")
print(" done")
```

```text
Loading... done
```

This is handy when you want to build up one line step by step, for example in a loop:

```python
for number in [1, 2, 3, 4, 5]:
    print(number, end=" ")
print()
```

```text
1 2 3 4 5
```

The final `print()` ends the line, so any later output starts on a new line.

## Special characters: escape sequences

Inside a string, a backslash `\` starts an **escape sequence**: a way to write characters you cannot easily type.

| Sequence | Meaning |
|---|---|
| `\n` | new line |
| `\t` | tab (a wide gap, useful for columns) |
| `\\` | a real backslash |
| `\"` | a double quote inside double quotes |

```python
print("Line one\nLine two")
print("Item\tPrice")
print("Pen\t1.20")
print("She said \"hello\".")
```

```text
Line one
Line two
Item	Price
Pen	1.20
She said "hello".
```

## Printing with f-strings

An **f-string** is a string with the letter `f` before the opening quote. Inside it, anything in curly braces `{ }` is replaced by its value. It is the clearest way to mix text and values:

```python
product = "Notebook"
price = 3.5
quantity = 4
print(f"{quantity} x {product} costs {price * quantity}")
```

```text
4 x Notebook costs 14.0
```

You can put any expression inside the braces, including calculations. F-strings get their own page later in this course; here are the formatting tricks you will use most often in output.

## Formatting numbers neatly

Add a colon and a **format specification** after the value inside the braces.

**Fixed decimal places** with `.2f` (two digits after the point), very useful for money:

```python
price = 4.5
tax = price * 0.175
print(f"Tax: {tax:.2f}")
print(f"Total: {price + tax:.2f}")
```

```text
Tax: 0.79
Total: 5.29
```

**Thousands separators** with `,`:

```python
population = 13000000
print(f"Population: {population:,}")
```

```text
Population: 13,000,000
```

**Percentages** with `%`, which multiplies by 100 and adds the sign:

```python
completed = 0.4567
print(f"Completed: {completed:.1%}")
```

```text
Completed: 45.7%
```

## Lining up columns

A number after the colon sets a **width**. Text lines up on the left by default and numbers on the right. Use `<`, `>` or `^` to choose left, right or centre:

```python
print(f"{'Item':<10}{'Qty':>5}{'Price':>8}")
print(f"{'Apples':<10}{3:>5}{1.2:>8.2f}")
print(f"{'Bread':<10}{1:>5}{2.5:>8.2f}")
print(f"{'Milk':<10}{2:>5}{0.99:>8.2f}")
```

```text
Item        Qty   Price
Apples        3    1.20
Bread         1    2.50
Milk          2    0.99
```

With widths, a few lines of code produce a tidy table that is easy to read.

## Printing to make debugging easier

When a program does something unexpected, printing values is the quickest way to see what is going on. An f-string with `=` after the name prints both the name and the value:

```python
width = 12
height = 7
area = width * height
print(f"{width=} {height=} {area=}")
```

```text
width=12 height=7 area=84
```

This trick is perfect for checking your work; remember to remove such lines once the problem is solved.

## Common mistakes

- **Joining text and numbers with +.** `"Age: " + 27` is an error, because Python will not add text and a number. Use a comma (`print("Age:", 27)`) or an f-string (`f"Age: {27}"`).
- **Forgetting the f** before an f-string. `"{name}"` prints the braces literally; `f"{name}"` prints the value.
- **Using a single backslash in Windows paths**, such as `"C:\new"`: `\n` becomes a new line. Write `"C:\\new"` or use forward slashes.
- **Expecting `round()` style output from `.2f`.** `.2f` changes how the number is **shown**, not the number itself.

## Summary

- `print(a, b, c)` prints values separated by spaces and ends with a new line.
- `sep` sets the separator; `end` sets what comes after the last value.
- Escape sequences such as `\n` and `\t` insert new lines and tabs.
- F-strings (`f"...{value}..."`) mix text and values cleanly.
- Format specifications like `:.2f`, `:,`, `:.1%` and `:>8` make numbers and tables neat.
- `f"{name=}"` is a quick way to print a variable while debugging.

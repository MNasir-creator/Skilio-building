---
title: C++ syntax and output
summary: The structure of a C++ program, statements and blocks, printing with cout, new lines with \n and endl, escape sequences, and the std namespace.
chapter: Getting started
minutes: 9
quiz:
  - q: "Which line prints Hi and moves to a new line?"
    kind: single
    options: ["std::cout << \"Hi\\n\";", "print(\"Hi\")", "std::cout >> \"Hi\";"]
    correct: [0]
    explain: "<< sends text to cout; \\n ends the line."
  - q: "What is the difference between \\n and std::endl?"
    kind: single
    options: ["None at all", "Both end the line; endl also flushes the output, which is slower", "endl adds two lines"]
    correct: [1]
    explain: "Prefer \\n; use endl only when you need the output to appear immediately."
  - q: "How do you print a double quote inside a string?"
    kind: single
    options: ["\"\"", "\\\"", "'\"'"]
    correct: [1]
    explain: "The backslash escapes the quote so it does not end the string."
  - q: "What does `using namespace std;` do?"
    kind: single
    options: ["Makes the program faster", "Lets you write cout instead of std::cout", "Includes iostream"]
    correct: [1]
    explain: "It brings the names of the std namespace into scope. Avoid it in headers and large programs."
---
Every C++ program follows the same basic shape, and almost every program prints something. This page looks closely at the structure you saw on the introduction page, then explores printing in detail: combining text and numbers, line breaks, special characters, and what the `std::` in front of `cout` means.

## The structure of a program

```cpp
#include <iostream>

int main() {
    std::cout << "Line one\n";
    std::cout << "Line two\n";
    return 0;
}
```

```text
Line one
Line two
```

- **`#include <iostream>`** is a **preprocessor directive**. Before compiling, the preprocessor pastes in the declarations of the input/output library. Directives start with `#` and do not end with a semicolon.
- **`int main()`** is the function where the program starts. The `int` means it returns a whole number to the operating system: `0` means success. (If you leave out `return 0;` in `main`, C++ assumes it.)
- **Braces `{ }`** group statements into a **block**: here, the body of `main`.
- **Statements** such as `std::cout << ...;` end with a **semicolon**.

C++ ignores most whitespace, so indentation is for humans. Indent the contents of every block by four spaces (or consistently by two) to keep code readable.

## Printing with cout

`std::cout` (character output) is the standard output stream. The `<<` operator **inserts** values into it, and you can chain as many as you like:

```cpp
#include <iostream>

int main() {
    int apples = 5;
    double price = 0.45;
    std::cout << "Apples: " << apples << "\n";
    std::cout << "Price each: " << price << "\n";
    std::cout << "Total: " << apples * price << "\n";
    std::cout << "Done" << "!" << '\n';
    return 0;
}
```

```text
Apples: 5
Price each: 0.45
Total: 2.25
Done!
```

`cout` prints text, whole numbers, decimals and the results of calculations. Text in double quotes is a **string literal**; a single character in single quotes, such as `'\n'`, is a **character literal**.

Without a line break, output continues on the same line:

```cpp
#include <iostream>

int main() {
    std::cout << "Hello ";
    std::cout << "world";
    std::cout << "!\n";
    return 0;
}
```

```text
Hello world!
```

## New lines: \n and endl

There are two ways to end a line:

```cpp
#include <iostream>

int main() {
    std::cout << "Using backslash n\n";
    std::cout << "Using endl" << std::endl;
    std::cout << "Two lines\nin one string\n";
    return 0;
}
```

```text
Using backslash n
Using endl
Two lines
in one string
```

Both produce a line break. The difference: `std::endl` also **flushes** the output buffer, forcing the text out immediately. Output is normally collected in a buffer and written in larger chunks, which is much faster. Flushing after every line can make programs that print a lot noticeably slower, so prefer `\n` and use `std::endl` only when output must appear at once (for example, before a long calculation).

## Escape sequences

A backslash inside a string starts an **escape sequence**, a way to write characters that are hard to type:

```cpp
#include <iostream>

int main() {
    std::cout << "Name:\tAmina\n";
    std::cout << "Score:\t95\n";
    std::cout << "She said \"hello\"\n";
    std::cout << "Path: C:\\Users\\amina\n";
    std::cout << "It\'s fine\n";
    return 0;
}
```

```text
Name:	Amina
Score:	95
She said "hello"
Path: C:\Users\amina
It's fine
```

| Sequence | Meaning |
|---|---|
| `\n` | new line |
| `\t` | tab (aligns text in columns) |
| `\"` | double quote |
| `\'` | single quote |
| `\\` | backslash |

For text with many backslashes or quotes, a **raw string** `R"(...)"` takes everything literally:

```cpp
#include <iostream>

int main() {
    std::cout << R"(C:\Users\amina\notes.txt)" << "\n";
    std::cout << R"(He said "no \n escapes here")" << "\n";
    return 0;
}
```

```text
C:\Users\amina\notes.txt
He said "no \n escapes here"
```

## The std namespace

`cout` belongs to the **standard library**, whose names live in a **namespace** called `std`. A namespace is like a surname that prevents clashes: your own `count` function cannot be confused with `std::count`. The `::` is the **scope operator**: `std::cout` means "the `cout` from `std`".

Many tutorials put `using namespace std;` near the top so they can write `cout` instead of `std::cout`:

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Shorter to type\n";
    return 0;
}
```

```text
Shorter to type
```

That is fine in small programs and exercises. In larger programs and in header files it is discouraged, because it pulls hundreds of names into your code and can cause confusing clashes. A good middle ground is to bring in only the names you use:

```cpp
#include <iostream>
using std::cout;

int main() {
    cout << "Only cout was brought in\n";
    return 0;
}
```

```text
Only cout was brought in
```

This course mostly writes `std::` in full, which is what professional codebases do.

## Formatting numbers

`cout` prints numbers in a sensible default format. To control decimals, use `<iomanip>`:

```cpp
#include <iomanip>
#include <iostream>

int main() {
    double price = 3.14159;
    std::cout << price << "\n";
    std::cout << std::fixed << std::setprecision(2) << price << "\n";
    std::cout << std::setw(8) << 42 << "|\n";
    std::cout << std::left << std::setw(8) << 42 << "|\n";
    return 0;
}
```

```text
3.14159
3.14
      42|
42      |
```

- `std::fixed` with `std::setprecision(2)` shows exactly two decimals (and stays in effect for later numbers).
- `std::setw(8)` pads the **next** value to 8 characters, right-aligned by default; `std::left` aligns left. This is how you print neat tables.

C++20 also adds `std::format`, a Python-style formatting function covered on the strings pages.

## Printing errors: cerr

`std::cerr` is a second output stream meant for **error messages**. It appears on the screen like `cout`, but it can be separated from normal output (for example when output is saved to a file):

```cpp
#include <iostream>

int main() {
    std::cout << "Normal output\n";
    std::cerr << "Something went wrong\n";
    return 0;
}
```

```text
Normal output
```

(The Output box shows only `cout`; the error message goes to the error stream.)

## Common mistakes

- **Missing semicolon** at the end of a statement.
- **Using `>>` with `cout`**: output uses `<<` (think of the arrows pointing toward `cout`).
- **Forgetting `#include <iostream>`**, which gives "cout was not declared".
- **Single quotes around text**: `'Hello'` is an error; strings use double quotes.
- **Using `std::endl` everywhere**, which slows down programs that print a lot.

## Summary

- A program has includes, a `main` function, blocks in `{ }` and statements ending with `;`.
- `std::cout << value` prints; chain several values with `<<`.
- `\n` ends a line; `std::endl` also flushes, which is slower.
- Escape sequences such as `\t`, `\"` and `\\` write special characters; raw strings `R"(...)"` avoid escaping.
- `std::` names the standard library namespace; `<iomanip>` controls number formatting; `std::cerr` prints errors.

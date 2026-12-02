---
title: Debugging, testing and good habits
summary: Find bugs with compiler warnings, sanitizers, assertions and a debugger, write simple tests, and follow the modern C++ habits that prevent most bugs in the first place.
chapter: Advanced C++
minutes: 11
quiz:
  - q: "What does `assert(x > 0);` do?"
    kind: single
    options: ["Sets x to a positive value", "Stops the program with a message if x > 0 is false (in debug builds)", "Prints x"]
    correct: [1]
    explain: "Assertions check assumptions while developing; they are removed when NDEBUG is defined."
  - q: "Which tool reports out-of-bounds accesses and use-after-free as they happen?"
    kind: single
    options: ["AddressSanitizer (-fsanitize=address)", "-O2", "cout"]
    correct: [0]
    explain: "Sanitizers instrument the program to catch memory errors at run time."
  - q: "What is a breakpoint?"
    kind: single
    options: ["A crash", "A place where the debugger pauses the program so you can inspect variables", "A compile error"]
    correct: [1]
    explain: "From there you can step line by line."
  - q: "Which habit prevents most memory bugs in modern C++?"
    kind: single
    options: ["Using raw new and delete carefully", "Letting containers, smart pointers and RAII objects own resources", "Avoiding functions"]
    correct: [1]
    explain: "Ownership by objects means clean-up cannot be forgotten."
---
Every programmer writes bugs; good programmers find them quickly and build habits that stop most of them from happening. C++ gives you powerful tools for both: a strict compiler that can warn about suspicious code, **sanitizers** that catch memory errors the moment they occur, **assertions** that check your assumptions, and **debuggers** that let you pause a program and look inside. This page collects these tools and the everyday habits of experienced C++ developers.

## 1. Let the compiler find bugs

The cheapest bug is the one the compiler finds. Always compile with warnings, and treat them as errors while learning:

```bash
g++ -std=c++20 -Wall -Wextra -Wpedantic -Wshadow -Wconversion -Werror main.cpp -o app
```

Every example in this course compiles cleanly with `-Wall -Wextra -Werror`. Along the way you have seen warnings catch:

- using a variable before giving it a value;
- `if (x = 5)` instead of `if (x == 5)`;
- comparing signed and unsigned numbers;
- forgetting a `case` for an enum value;
- returning a reference to a local variable;
- `2 ^ 10` when `std::pow(2, 10)` was meant.

**Static analysers** such as clang-tidy and cppcheck go further, flagging risky patterns across whole projects. Many editors run them as you type.

## 2. Sanitizers: catch errors as they happen

Some bugs only appear while the program runs, and in C++ they often cause no immediate crash, just silently wrong results. **Sanitizers** are compiler options that add checks to your program:

```bash
g++ -std=c++20 -g -fsanitize=address,undefined main.cpp -o app
./app
```

- **AddressSanitizer** (`address`) stops at out-of-bounds reads and writes, use after free, double free, and reports memory leaks at exit, with the exact file and line.
- **UndefinedBehaviorSanitizer** (`undefined`) catches signed integer overflow, invalid shifts, null pointer use and more.

For example, this program reads one element past the end of a vector. Without a sanitizer it prints garbage, or nothing unusual at all; with `-fsanitize=address` it stops with a "heap-buffer-overflow" report pointing at the faulty line:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3};
    int sum = 0;
    for (std::size_t i = 0; i < v.size(); i++) {   // the buggy version used i <= v.size()
        sum += v[i];
    }
    std::cout << sum << "\n";
    return 0;
}
```

```text
6
```

Run your tests with sanitizers regularly; they make C++ almost as forgiving as a managed language while you develop.

## 3. Assertions: check your assumptions

`assert` from `<cassert>` checks a condition that **must** be true if your code is correct. If it is false, the program stops with the file, line and failed condition:

```cpp
#include <cassert>
#include <iostream>
#include <vector>

double average(const std::vector<double>& values) {
    assert(!values.empty() && "average() needs at least one value");
    double sum = 0;
    for (double v : values) sum += v;
    return sum / static_cast<double>(values.size());
}

int main() {
    std::cout << average({4, 8, 6}) << "\n";
    return 0;
}
```

```text
6
```

- Use assertions for **programming errors**: conditions that can only fail if there is a bug.
- Use exceptions or return values for **expected** problems such as bad user input or missing files.
- Assertions are removed when compiling with `-DNDEBUG` (typical for release builds), so never put necessary work inside them.

`static_assert` checks conditions at **compile time**, for example `static_assert(sizeof(int) == 4);`.

## 4. Use a debugger

A **debugger** runs your program under control: you set **breakpoints** where it should pause, then inspect variables, step through code line by line and see the call stack. It is far faster than adding print statements for anything beyond tiny problems.

- **Visual Studio** and **CLion** have built-in graphical debuggers.
- **VS Code** debugs C++ with the C/C++ extension (using gdb or lldb underneath).
- On the command line: `gdb ./app` (GCC) or `lldb ./app` (clang/macOS).

Compile with `-g` (and ideally without optimisation, `-O0`) so the debugger can map machine code back to your source lines. Essential commands in gdb:

| Command | Does |
|---|---|
| `break main.cpp:42` | pause at line 42 |
| `run` | start the program |
| `next` / `step` | run the next line / step into a function |
| `print total` | show a variable |
| `backtrace` | show the call stack (great after a crash) |
| `continue` | run to the next breakpoint |

## 5. Write tests

A test is code that checks your code. Even simple tests catch regressions when you change things later:

```cpp
#include <iostream>
#include <string>

std::string grade(int score) {
    if (score >= 90) return "A";
    if (score >= 75) return "B";
    if (score >= 50) return "C";
    return "F";
}

int failures = 0;

void check(bool condition, const std::string& name) {
    if (!condition) {
        failures++;
        std::cout << "FAIL: " << name << "\n";
    }
}

int main() {
    check(grade(95) == "A", "high score is A");
    check(grade(90) == "A", "boundary 90 is A");
    check(grade(89) == "B", "89 is B");
    check(grade(50) == "C", "boundary 50 is C");
    check(grade(0) == "F", "zero is F");
    std::cout << (failures == 0 ? "all tests passed" : "some tests failed") << "\n";
    return failures == 0 ? 0 : 1;
}
```

```text
all tests passed
```

Test the **boundaries** (89, 90, 50) where off-by-one bugs live. Real projects use a testing framework such as **GoogleTest**, **Catch2** or **doctest**, which add clear reports, test discovery and integration with CMake and editors.

## 6. Debugging strategy

When something is wrong:

1. **Reproduce** the bug reliably, with the smallest input that shows it.
2. **Read** the error message or sanitizer report carefully; it usually names the line.
3. **Form a hypothesis** ("the index goes one too far") and test it with the debugger or a quick print to `std::cerr`.
4. **Fix the cause**, not the symptom, then add a test so the bug cannot return.
5. If stuck, explain the problem out loud to someone (or a rubber duck): it works surprisingly often.

## Habits of modern C++

Most C++ bugs come from a handful of patterns. These habits avoid them:

| Habit | Prevents |
|---|---|
| Initialise every variable; use `{}` | garbage values |
| Use `std::vector`, `std::string`, `std::array` instead of raw arrays | out-of-bounds writes, leaks |
| Use RAII and smart pointers; avoid raw `new`/`delete` | leaks, double frees, dangling pointers |
| Use `.at()` or range-based `for` when indexes may be wrong | out-of-range access |
| Mark read-only things `const` | accidental changes |
| Prefer references to pointers; use `std::optional` for "maybe" | null dereferences |
| Use `enum class`, `std::variant`, strong types | mixing up values |
| Keep functions short and focused | hidden logic errors |
| Use standard algorithms instead of hand-written loops | off-by-one errors |
| Compile with warnings, sanitizers and tests | everything else |

The **C++ Core Guidelines** (maintained by Bjarne Stroustrup and Herb Sutter) collect these practices in detail and are worth browsing as you grow.

## Common mistakes

- **Ignoring warnings** because "it compiles".
- **Debugging optimised builds** without `-g`, so the debugger shows confusing jumps.
- **Using assertions for user input**, which disappear in release builds.
- **Fixing symptoms** (adding a special case) instead of the root cause.
- **Not writing a test** after fixing a bug.

## Summary

- Compile with strict warnings; use clang-tidy for deeper static checks.
- Sanitizers (`-fsanitize=address,undefined`) catch memory and undefined-behaviour bugs at run time.
- `assert` documents and checks assumptions; `static_assert` checks at compile time.
- A debugger with breakpoints, stepping and backtraces beats print statements.
- Write tests for boundaries, debug methodically, and follow modern habits: RAII, containers, `const`, and initialised variables.

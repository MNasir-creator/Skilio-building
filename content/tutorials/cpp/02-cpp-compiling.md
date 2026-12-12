---
title: Setting up and compiling C++
summary: Install a compiler on Windows, macOS or Linux, compile and run programs from the terminal, use compiler flags, read error messages and choose an editor.
chapter: Getting started
minutes: 9
quiz:
  - q: "What does `g++ hello.cpp -o hello` do?"
    kind: single
    options: ["Runs hello.cpp", "Compiles hello.cpp into a program called hello", "Deletes hello"]
    correct: [1]
    explain: "-o names the output program."
  - q: "What does the -Wall flag do?"
    kind: single
    options: ["Makes the program faster", "Turns on most warnings", "Builds for Windows"]
    correct: [1]
    explain: "Warnings point at code that is legal but probably wrong. Always turn them on."
  - q: "Which flag selects the C++20 standard?"
    kind: single
    options: ["-std=c++20", "--cpp20", "-v20"]
    correct: [0]
    explain: "-std picks the language version."
  - q: "A compile error says `expected ';' before 'return'`. Where is the mistake usually?"
    kind: single
    options: ["On the line before the one named", "In a different file", "In the compiler"]
    correct: [0]
    explain: "The compiler notices the missing ; when it reaches the next token."
---
Before you can run C++ programs on your own computer, you need a **compiler**: the tool that turns your source code into a program. This page explains how to install one on each operating system, how to compile and run from a terminal, which options (flags) to use, and how to read the error messages you will inevitably meet. You only need to do the setup once.

## Installing a compiler

The three main compilers are **g++** (part of GCC), **clang++** (part of LLVM) and **MSVC** (Microsoft Visual C++). They all follow the same C++ standard, so the code in this course works with any of them.

**Windows**

- The easiest option is **Visual Studio Community** (free). Choose the "Desktop development with C++" workload. It includes the MSVC compiler and an editor with a debugger.
- Alternatively install **MSYS2** and then GCC (`pacman -S mingw-w64-ucrt-x86_64-gcc`), which gives you `g++` in a terminal.

**macOS**

- Run `xcode-select --install` in the Terminal. It installs Apple's clang compiler, available as `clang++` (and as `g++`, which is really clang).

**Linux**

- Ubuntu or Debian: `sudo apt install g++`. Fedora: `sudo dnf install gcc-c++`.

Check it worked by asking for the version:

```bash
g++ --version
```

Any version from the last few years supports the C++20 features used in this course (GCC 11+, clang 14+, Visual Studio 2022).

## Compiling and running

Save this program as `hello.cpp`:

```cpp
#include <iostream>

int main() {
    std::cout << "Hello from a compiled program!\n";
    return 0;
}
```

```text
Hello from a compiled program!
```

In a terminal, in the same folder, compile it and run the result:

```bash
g++ hello.cpp -o hello
./hello
```

- `g++ hello.cpp` compiles the source file.
- `-o hello` names the output program `hello` (on Windows it becomes `hello.exe`, run as `hello` or `.\hello.exe`).
- `./hello` runs it. The `./` means "in this folder".

If you leave out `-o`, the program is called `a.out` (or `a.exe` on Windows).

## Recommended flags

Compiler **flags** change how the compiler works. Use these for every program while learning:

```bash
g++ -std=c++20 -Wall -Wextra -g hello.cpp -o hello
```

| Flag | Meaning |
|---|---|
| `-std=c++20` | use the C++20 language standard |
| `-Wall -Wextra` | turn on warnings about suspicious code |
| `-g` | include debugging information |
| `-O2` | optimise for speed (for finished programs) |
| `-Werror` | treat warnings as errors |

**Warnings** are messages about code that compiles but is probably wrong. For example, this program compiles, but with `-Wall` the compiler warns that `count` is used before it has a value:

```cpp-error
int main() {
    int count;
    count = count + 1;
    return count;
}
```

Reading and fixing warnings catches many bugs before they happen. The examples in this course all compile with no warnings at all, using `-Wall -Wextra -Werror`.

## Reading compile errors

When the compiler finds a mistake, it stops and prints a message with the **file, line and column**. Here is a program with two classic mistakes:

```cpp-error
#include <iostream>

int main() {
    int score = 10
    std::cout << "Score: " << scor << "\n";
    return 0;
}
```

The compiler reports something like:

```text
hello.cpp: In function 'int main()':
hello.cpp:4:19: error: expected ',' or ';' before 'std'
    4 |     int score = 10
      |                   ^
hello.cpp:5:31: error: 'scor' was not declared in this scope; did you mean 'score'?
```

How to read it:

- `hello.cpp:4:19` means file `hello.cpp`, line 4, column 19.
- The first error is a missing `;` at the end of line 4. The compiler only notices when it reaches `std` on the next line, so **look at the line before** when the message mentions "expected".
- The second error is a misspelled name; the compiler even suggests the right one.

Tips:

- **Fix the first error first.** One mistake can cause a cascade of confusing follow-on errors.
- Read the message slowly; modern compilers give helpful hints.
- Recompile after each fix.

## Compile errors, runtime errors and logic errors

| Kind | When | Example |
|---|---|---|
| Compile error | while compiling; no program is produced | missing `;`, wrong type, unknown name |
| Runtime error | while the program runs; it crashes | dividing an integer by zero, reading past the end of an array |
| Logic error | the program runs but gives wrong results | using `<` instead of `<=` in a loop |

The compiler catches only the first kind. Testing your program with different inputs catches the others.

## Several source files

Larger programs are split into several `.cpp` files, compiled together:

```bash
g++ -std=c++20 -Wall main.cpp shapes.cpp -o app
```

The "organising code" page later in the course explains headers and how files fit together. Real projects use a **build system** such as **CMake** to manage this automatically.

## Editors and IDEs

You can write C++ in any text editor, but a good editor helps with colours, completion and showing errors as you type:

- **Visual Studio Code** with the C/C++ extension: free, all platforms, popular.
- **Visual Studio** (Windows): a complete IDE with an excellent debugger.
- **CLion** (paid, free for students): a powerful cross-platform IDE.
- **Xcode** (macOS).

Online compilers such as Compiler Explorer (godbolt.org) are handy for quick experiments without installing anything.

## Common mistakes

- **Running the source file** instead of the compiled program: run `./hello`, not `hello.cpp`.
- **Forgetting to recompile** after editing, so the old program runs.
- **Ignoring warnings.** Turn on `-Wall -Wextra` and fix every warning.
- **Fixing errors from the bottom up.** Start with the first error.
- **Using `gcc` instead of `g++`** for C++ files, which leads to strange "undefined reference" errors.

## Summary

- Install g++, clang++ or Visual Studio to get a C++ compiler.
- Compile with `g++ -std=c++20 -Wall -Wextra file.cpp -o program`, then run `./program`.
- Warnings point at probably-wrong code; treat them seriously.
- Error messages give the file, line and column; start with the first error and check the line before.
- Use an editor such as VS Code or Visual Studio to make writing C++ easier.

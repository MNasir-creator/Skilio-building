---
title: C++ introduction
summary: What C++ is, where it is used, how it differs from Python, what a C++ program looks like and what this course covers.
chapter: Getting started
minutes: 8
quiz:
  - q: "Is C++ compiled or interpreted?"
    kind: single
    options: ["Interpreted line by line", "Compiled to machine code before it runs"]
    correct: [1]
    explain: "A compiler turns the source code into a program the processor runs directly."
  - q: "Where does every C++ program start running?"
    kind: single
    options: ["At the first line of the file", "In the main function", "In a function called start"]
    correct: [1]
    explain: "Execution begins in int main()."
  - q: "Which of these is a typical use of C++?"
    kind: multiple
    options: ["Game engines", "Web browsers", "Operating systems and embedded devices"]
    correct: [0, 1, 2]
    explain: "C++ is used wherever speed and control over hardware matter."
  - q: "What does a C++ statement end with?"
    kind: single
    options: ["A full stop", "A semicolon ;", "A new line"]
    correct: [1]
    explain: "Statements end with ; - forgetting it is the most common beginner error."
---
**C++** is one of the most powerful and widely used programming languages in the world. It was created by Bjarne Stroustrup in the 1980s as an extension of the C language, adding classes and many other features, and it has been updated regularly ever since (C++11, 14, 17, 20 and 23). Today C++ runs inside web browsers, game engines, databases, operating systems, cars, medical devices, trading systems and the libraries that make Python's NumPy and machine-learning tools fast.

## Why learn C++?

- **Speed.** C++ compiles to machine code that runs directly on the processor, with very little overhead. Programs are often 10 to 100 times faster than the same logic in Python.
- **Control.** You decide how memory is used, which matters for games, embedded devices and large systems.
- **Wide use.** Unreal Engine, Chrome, Firefox, MySQL, Adobe software, robotics and much of the financial industry are built with C++.
- **A foundation.** Learning C++ teaches you how computers really work: memory, types, compilation. Java, C#, Rust and Go all borrow ideas from it, so they become easier afterwards.
- **Interviews and competitions.** C++ is the most popular language in competitive programming and is common in technical interviews.

The trade-off is that C++ asks more of you than Python: you declare types, manage some memory yourself, and compile before running. This course takes it step by step.

## Your first program

Here is a complete C++ program:

```cpp
#include <iostream>

int main() {
    std::cout << "Hello, world!\n";
    return 0;
}
```

```text
Hello, world!
```

Line by line:

- `#include <iostream>` brings in the **input/output library**, which provides `std::cout` for printing.
- `int main() { ... }` defines the **main function**. Every C++ program starts running here.
- `std::cout << "Hello, world!\n";` sends text to the screen. `\n` starts a new line.
- `return 0;` tells the operating system the program finished successfully.
- Every **statement** ends with a semicolon `;`, and the body of a function sits between braces `{ }`.

## Compiled, not interpreted

Python reads and runs your code line by line. C++ works in two separate steps:

1. **Compile:** a **compiler** (such as g++, clang++ or Microsoft Visual C++) reads your source file, checks it for errors, and translates it into a program file of machine code.
2. **Run:** you run the program file. The compiler is no longer involved.

This has consequences you will notice quickly:

- Many mistakes (a misspelled name, the wrong type) are caught **before** the program runs, as **compile errors**.
- After compiling, the program runs very fast.
- You must compile again after every change.

The next page shows how to install a compiler and run your programs.

## C++ compared with Python

The same small program in both languages makes the differences clear:

```python
total = 0
for i in range(1, 6):
    total += i
print("Total:", total)
```

```text
Total: 15
```

```cpp
#include <iostream>

int main() {
    int total = 0;
    for (int i = 1; i <= 5; i++) {
        total += i;
    }
    std::cout << "Total: " << total << "\n";
    return 0;
}
```

```text
Total: 15
```

| Python | C++ |
|---|---|
| Types are decided while running | Every variable has a declared type (`int total`) |
| Indentation defines blocks | Braces `{ }` define blocks |
| Lines end at the line break | Statements end with `;` |
| Runs in an interpreter | Compiled to a program first |
| Memory is managed automatically | Mostly automatic, but you can and sometimes must control it |

The C++ version is longer, but every line is explicit, and the compiler checks types before anything runs.

## A slightly bigger example

Programs combine variables, decisions and loops. This one prints a small multiplication table and marks even results:

```cpp
#include <iostream>

int main() {
    int number = 7;
    for (int i = 1; i <= 5; i++) {
        int result = number * i;
        std::cout << number << " x " << i << " = " << result;
        if (result % 2 == 0) {
            std::cout << " (even)";
        }
        std::cout << "\n";
    }
    return 0;
}
```

```text
7 x 1 = 7
7 x 2 = 14 (even)
7 x 3 = 21
7 x 4 = 28 (even)
7 x 5 = 35
```

Do not worry if some parts are new; each one gets its own page.

## Running the examples on this site

The examples in this course are complete programs that were compiled and run, and the **Output** box below each one shows exactly what they print. Copy an example with the **Copy** button and run it on your own computer, or paste it into an online compiler such as Compiler Explorer (godbolt.org) or an online C++ runner. Changing the examples and seeing what happens is the fastest way to learn.

Some short snippets show only a few lines; they need to go inside `int main() { ... }` (with the right `#include`) to run.

## What you will learn

1. **Getting started:** setting up a compiler, program structure, output.
2. **Basics:** variables, data types, constants, input, operators, maths and strings.
3. **Control flow:** decisions and loops.
4. **Data structures:** arrays and vectors.
5. **Functions:** parameters, overloading, recursion and lambdas.
6. **Memory and pointers:** references, pointers and smart pointers.
7. **Object-oriented programming:** structs, classes, inheritance and polymorphism.
8. **The standard library:** maps, sets, iterators, algorithms and files.
9. **Advanced topics:** exceptions, templates, modern C++ features and organising code.
10. **Projects** that bring everything together.

## Summary

- C++ is a fast, compiled language used for games, browsers, systems and high-performance software.
- A program starts in `int main()`; statements end with `;` and blocks use `{ }`.
- `#include <iostream>` and `std::cout << ...` print to the screen.
- Code is compiled into a program before it runs, so many errors are caught early.
- Compared with Python, C++ is more explicit and much faster.

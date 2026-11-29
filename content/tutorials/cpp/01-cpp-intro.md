---
title: C++ introduction
summary: What C++ is, how it is compiled and your first program.
chapter: Getting started
minutes: 6
quiz:
  - q: "What must happen before a C++ program can run?"
    kind: single
    options: ["Nothing, it runs line by line", "It must be compiled into a program", "It must be uploaded to a server"]
    correct: [1]
    explain: "C++ is compiled: a compiler turns your source code into a program the computer runs."
  - q: "Where does every C++ program start running?"
    kind: single
    options: ["The first line of the file", "The main() function", "Any function called start()"]
    correct: [1]
    explain: "Execution always begins in main()."
---
**C++** is a fast, **compiled** language used for games, browsers, databases, embedded devices and high-performance computing.

## Compiled, not interpreted

You write source code in a `.cpp` file. A **compiler** (such as `g++` or `clang++`) turns it into a program, which you then run:

```bash
g++ hello.cpp -o hello
./hello
```

## Your first program

```cpp
#include <iostream>

int main() {
    std::cout << "Hello, World!";
    return 0;
}
```

```text
Hello, World!
```

Line by line:

- `#include <iostream>` loads the input/output library
- `int main()` is the function where every C++ program **starts**
- `std::cout << ...` prints to the screen
- `return 0;` tells the system the program finished successfully

## Statements end with a semicolon

Every instruction ends with `;`. Forgetting one is the most common beginner error.

## Online compilers

You can practise without installing anything by using any online C++ compiler.

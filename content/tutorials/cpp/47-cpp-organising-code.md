---
title: Organising code - headers, source files and namespaces
summary: Split a program into header and source files, use include guards and pragma once, understand compiling versus linking, fix undefined-reference errors, group code with namespaces and build projects with CMake.
chapter: Advanced C++
minutes: 11
quiz:
  - q: "What normally goes in a header (.h) file?"
    kind: single
    options: ["The main function", "Declarations: function prototypes, class definitions, constants and templates", "Only comments"]
    correct: [1]
    explain: "Headers say what exists; .cpp files contain most function bodies."
  - q: "What does `#pragma once` prevent?"
    kind: single
    options: ["Slow compilation", "The same header being included twice in one source file", "Linking errors"]
    correct: [1]
    explain: "Double inclusion would define the same things twice."
  - q: "An 'undefined reference to area(...)' error usually means what?"
    kind: single
    options: ["A syntax error", "The function was declared but its definition was not compiled or linked in", "A missing semicolon"]
    correct: [1]
    explain: "Add the .cpp file that defines it to the build."
  - q: "Why avoid `using namespace std;` in header files?"
    kind: single
    options: ["It does not compile", "It forces those names on every file that includes the header", "It is slower"]
    correct: [1]
    explain: "Headers should not change the names visible in other files."
---
Small programs fit in one file. Real programs have thousands of lines, worked on by several people, and they are split into many files: one pair per class or module. C++ uses **header files** to share declarations between files and **source files** to hold the implementations. Understanding how the pieces are compiled and linked explains some of the most confusing error messages beginners meet. This page also covers **namespaces**, which keep names from clashing, and introduces **CMake**, the standard tool for building C++ projects.

## A program in three files

Here is a small geometry module split the usual way. The **header** declares what the module offers:

```cpp
// geometry.h
#pragma once

#include <string>

namespace geometry {

struct Rectangle {
    double width = 0;
    double height = 0;
};

double area(const Rectangle& r);
double perimeter(const Rectangle& r);
std::string describe(const Rectangle& r);

}  // namespace geometry
```

The **source file** defines the functions:

```cpp
// geometry.cpp
#include "geometry.h"

#include <sstream>

namespace geometry {

double area(const Rectangle& r) {
    return r.width * r.height;
}

double perimeter(const Rectangle& r) {
    return 2 * (r.width + r.height);
}

std::string describe(const Rectangle& r) {
    std::ostringstream out;
    out << r.width << " x " << r.height << " (area " << area(r) << ")";
    return out.str();
}

}  // namespace geometry
```

And `main.cpp` uses the module by including its header:

```cpp
// main.cpp
#include <iostream>

#include "geometry.h"

int main() {
    geometry::Rectangle room{4.5, 3.0};
    std::cout << geometry::describe(room) << "\n";
    std::cout << "perimeter: " << geometry::perimeter(room) << "\n";
    return 0;
}
```

Compiled together, the program prints:

```console
4.5 x 3 (area 13.5)
perimeter: 15
```

(These three files were compiled and run together for this page; the example boxes cannot run multi-file programs on their own.)

- `#include "geometry.h"` with **quotes** looks for the file in your project first; `#include <iostream>` with **angle brackets** looks in the system and library folders.
- `main.cpp` only needs to know that `describe` **exists** (the declaration in the header), not how it works.

## Compiling and linking

Building a multi-file program has two stages:

1. **Compiling:** each `.cpp` file is compiled **separately** into an **object file** (`.o` or `.obj`). The compiler sees one source file at a time, plus whatever it includes.
2. **Linking:** the **linker** combines the object files and libraries into one program, connecting each function call to the function's actual code.

```bash
g++ -std=c++20 -Wall -c geometry.cpp -o geometry.o
g++ -std=c++20 -Wall -c main.cpp -o main.o
g++ main.o geometry.o -o app
./app
```

Or in one step: `g++ -std=c++20 -Wall main.cpp geometry.cpp -o app`. The benefit of separate compilation is speed: after changing `geometry.cpp`, only that file needs recompiling.

### "Undefined reference": a linker error

If `geometry.cpp` is left out of the build, every file still **compiles** (the header promises the functions exist), but the **linker** cannot find them:

```text
main.cpp:(.text+0x45): undefined reference to `geometry::describe(geometry::Rectangle const&)'
main.cpp:(.text+0xa4): undefined reference to `geometry::perimeter(geometry::Rectangle const&)'
collect2: error: ld returned 1 exit status
```

When you see "undefined reference" (GCC, clang) or "unresolved external symbol" (Visual Studio), the code compiled fine: a definition is missing from the **link**. Check that every `.cpp` file is part of the build, that the definition's signature exactly matches the declaration, and that it is in the same namespace.

## What goes where

| Header (`.h` / `.hpp`) | Source (`.cpp`) |
|---|---|
| Function declarations | Function definitions |
| Class definitions (members and declarations of methods) | Definitions of longer member functions (`Class::method`) |
| Constants (`inline constexpr`) | Implementation details used only in that file |
| Templates (entire definitions) | |
| Short `inline` functions | |

Rules of thumb:

- A header should include everything **it** needs, so it compiles on its own.
- Each `.cpp` file includes its own header **first**, which proves the header is self-contained.
- Never `#include` a `.cpp` file.
- Never put `using namespace std;` in a header: it would leak into every file that includes it.

## Include guards and #pragma once

`#include` simply pastes a file's contents in place. If a header ends up included twice in the same source file (for example, through two other headers), its definitions appear twice and compilation fails. **Include guards** prevent this:

```cpp
// money.h, the classic way
#ifndef MONEY_H
#define MONEY_H

struct Money {
    long long cents = 0;
};

#endif
```

Or the shorter, universally supported `#pragma once` at the top of the header, as in `geometry.h` above. Every header should have one or the other.

## Namespaces

A **namespace** groups related names under a common prefix, so that your `geometry::area` cannot clash with another library's `area`:

```cpp
#include <iostream>

namespace shop {
    double tax_rate = 0.17;
    double with_tax(double price) { return price * (1 + tax_rate); }
}

namespace shop::shipping {
    double cost(double weight_kg) { return weight_kg <= 1 ? 3.0 : 6.0; }
}

namespace {
    int helper_calls = 0;   // visible only in this file
}

int main() {
    helper_calls++;
    std::cout << shop::with_tax(100) << " + " << shop::shipping::cost(2.5) << " shipping\n";
    namespace ship = shop::shipping;
    std::cout << ship::cost(0.5) << " (calls: " << helper_calls << ")\n";
    return 0;
}
```

```text
117 + 6 shipping
3 (calls: 1)
```

- `namespace shop { ... }` puts names inside `shop`; use them as `shop::with_tax`.
- Namespaces can be nested: `shop::shipping`.
- `namespace ship = shop::shipping;` creates a short alias.
- An **anonymous namespace** (`namespace { ... }`) makes names private to the current `.cpp` file, the modern replacement for `static` functions at file level.

The standard library lives in `std`, which is why its names are written `std::vector`, `std::string`.

## Building projects with CMake

Typing compiler commands gets impractical as projects grow. **CMake** is the most widely used build tool for C++: you describe the project once, and it generates build files for your compiler and editor (Make, Ninja, Visual Studio, Xcode). A minimal `CMakeLists.txt` for the example:

```cmake
cmake_minimum_required(VERSION 3.20)
project(Geometry CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(app main.cpp geometry.cpp)
target_compile_options(app PRIVATE -Wall -Wextra)
```

Then build from a terminal:

```bash
cmake -S . -B build
cmake --build build
```

Visual Studio, VS Code (with the CMake Tools extension) and CLion all open CMake projects directly. Libraries are added with `find_package` or downloaded with `FetchContent`, and package managers such as vcpkg and Conan provide thousands of ready-made libraries.

## C++20 modules (a glimpse)

C++20 introduced **modules** (`export module geometry;` and `import geometry;`), designed to replace headers with faster, cleaner builds. Compiler and build-tool support is still maturing, so most code today, and this course, uses headers.

## Common mistakes

- **Forgetting a `.cpp` file in the build**: "undefined reference".
- **Defining non-inline functions in a header** included by several files: "multiple definition" errors. Declare in the header, define in one `.cpp` (or mark the function `inline`).
- **Missing include guards** or `#pragma once`.
- **Headers that rely on being included after another header.**
- **`using namespace` in headers.**

## Summary

- Headers declare what a module offers; source files define it; `#include "file.h"` shares declarations.
- Each `.cpp` file is compiled separately, then the linker joins the object files; "undefined reference" is a linker error.
- Protect headers with `#pragma once` or include guards; never include `.cpp` files.
- Namespaces group names and prevent clashes; anonymous namespaces keep names private to a file.
- CMake builds real projects; C++20 modules are the future replacement for headers.

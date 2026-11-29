---
title: C++ comments and variables
summary: Declare typed variables, constants and comments.
chapter: Basics
minutes: 7
quiz:
  - q: "Which line declares a whole-number variable correctly?"
    kind: single
    options: ["int age = 25;", "age = 25", "integer age = 25;"]
    correct: [0]
    explain: "In C++ you write the type, the name, and usually an initial value, ending with ;"
  - q: "What happens if you change a `const` variable later in the program?"
    kind: single
    options: ["It changes normally", "The compiler reports an error", "It changes only once"]
    correct: [1]
    explain: "const values cannot be changed; trying to do so is a compile-time error."
---
## Comments

```cpp
// A single-line comment

/* A comment
   over several lines */
```

## Variables have a type

Unlike Python, every C++ variable has a **fixed type** that you write when you declare it:

```cpp
#include <iostream>
using namespace std;

int main() {
    int age = 25;
    double price = 99.5;
    char grade = 'A';
    string city = "Lahore";
    bool passed = true;

    cout << city << " " << age << "\n";
    return 0;
}
```

A variable can change its **value**, but never its **type**:

```cpp
int count = 1;
count = 2;        // fine
// count = "two"; // error: a string is not an int
```

## Declaring several variables

```cpp
int x = 5, y = 6, z = 50;
cout << x + y + z;   // 61
```

## Constants

Use `const` for values that must never change:

```cpp
const double PI = 3.14159;
// PI = 3;   // compile error
```

## Naming rules

Names can contain letters, digits and `_`, cannot start with a digit, are case-sensitive, and cannot be keywords like `int` or `return`.

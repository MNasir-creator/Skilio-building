---
title: C++ functions
summary: Declare functions with parameters, return types and references.
chapter: Functions
minutes: 8
quiz:
  - q: "Which return type means a function returns nothing?"
    kind: single
    options: ["null", "void", "none"]
    correct: [1]
    explain: "void means the function does not return a value."
  - q: "What does the `&` in `void addOne(int &x)` do?"
    kind: single
    options: ["Makes x a copy", "Passes x by reference so the function can change the caller's variable", "Makes x constant"]
    correct: [1]
    explain: "A reference parameter refers to the original variable, so changes are visible to the caller."
---
A **function** is a named block of code. In C++ you write the **return type**, the name and the parameters with their types.

```cpp
#include <iostream>
using namespace std;

int area(int width, int height) {
    return width * height;
}

void greet(string name) {
    cout << "Hello, " << name << "!\n";
}

int main() {
    cout << area(4, 5) << "\n";   // 20
    greet("Hina");
    return 0;
}
```

`void` means the function returns nothing.

## Default parameters

```cpp
void greet(string name = "friend") {
    cout << "Hi " << name << "\n";
}

greet();        // Hi friend
greet("Sana");  // Hi Sana
```

## Pass by value vs by reference

By default a function gets a **copy**. With `&` it gets a **reference** to the original:

```cpp
void addOneCopy(int x) { x++; }
void addOneRef(int &x) { x++; }

int n = 5;
addOneCopy(n);   // n is still 5
addOneRef(n);    // n is now 6
```

## Overloading

Several functions can share a name if their parameters differ:

```cpp
int add(int a, int b) { return a + b; }
double add(double a, double b) { return a + b; }
```

## Declare before use

A function must be declared before it is called. Put it above `main()`, or write a declaration first:

```cpp
int area(int width, int height);   // declaration

int main() { cout << area(2, 3); }

int area(int width, int height) { return width * height; }
```

You have finished the C++ tutorial. Next steps: classes and objects, pointers, and the standard library.

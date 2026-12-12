---
title: References
summary: What a reference is, how it differs from a copy, const references, references in loops and function parameters, returning references safely, and the dangling-reference trap.
chapter: Memory and pointers
minutes: 9
quiz:
  - q: "After `int a = 5; int& r = a; r = 9;`, what is a?"
    kind: single
    options: ["5", "9", "Undefined"]
    correct: [1]
    explain: "r is another name for a, so assigning to r changes a."
  - q: "Can a reference be changed to refer to a different variable later?"
    kind: single
    options: ["Yes, with =", "No, it is bound once when created"]
    correct: [1]
    explain: "r = b copies b's value into the referred variable; it does not rebind."
  - q: "Must a reference be initialised when declared?"
    kind: single
    options: ["Yes", "No"]
    correct: [0]
    explain: "int& r; on its own does not compile."
  - q: "Why is returning a reference to a local variable a bug?"
    kind: single
    options: ["It is slow", "The local is destroyed when the function returns, leaving a dangling reference", "References cannot be returned"]
    correct: [1]
    explain: "Using the reference afterwards is undefined behaviour."
---
You have already used references with `&` in function parameters and loops. This page explains what a reference really is, because the same idea underlies pointers, efficient function calls and many standard library functions. In short: a **reference** is another name for an existing variable. It is not a copy; reading or changing the reference reads or changes the original.

## A reference is an alias

```cpp
#include <iostream>

int main() {
    int score = 50;
    int& alias = score;
    alias += 10;
    std::cout << "score: " << score << ", alias: " << alias << "\n";
    score = 99;
    std::cout << "alias now: " << alias << "\n";
    std::cout << std::boolalpha << (&score == &alias) << "\n";
    return 0;
}
```

```text
score: 60, alias: 60
alias now: 99
true
```

`int& alias = score;` declares `alias` as a reference to `score`. From then on, both names refer to the **same** memory: `&score == &alias` (the `&` in front of a variable gives its address, as the pointers page explains) confirms it.

Compare this with a copy:

```cpp
#include <iostream>

int main() {
    int score = 50;
    int copy = score;
    copy += 10;
    std::cout << "score: " << score << ", copy: " << copy << "\n";
    return 0;
}
```

```text
score: 50, copy: 60
```

## Rules for references

- A reference **must** be initialised when declared: `int& r;` does not compile.
- It stays bound to the same variable forever. Assigning to it later changes the **value** of that variable; it does not make the reference refer to something else.
- There is no such thing as a "null reference": a reference always refers to a variable.

```cpp
#include <iostream>

int main() {
    int a = 1, b = 2;
    int& r = a;
    r = b;        // copies b's value into a; r still refers to a
    b = 100;
    std::cout << a << " " << b << " " << r << "\n";
    return 0;
}
```

```text
2 100 2
```

## const references

A `const` reference allows **reading** through it but not changing:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string title = "Report";
    const std::string& view = title;
    std::cout << view << " has " << view.size() << " characters\n";
    title += " 2026";
    std::cout << view << "\n";
    return 0;
}
```

```text
Report has 6 characters
Report 2026
```

`view` cannot change `title`, but it sees changes made to `title` directly. Const references can also bind to **temporary** values, such as a literal or the result of an expression, which ordinary references cannot:

```cpp
#include <iostream>
#include <string>

int main() {
    const std::string& greeting = std::string("Hello, ") + "world";
    const int& answer = 6 * 7;
    std::cout << greeting << " " << answer << "\n";
    return 0;
}
```

```text
Hello, world 42
```

The temporary lives as long as the const reference bound to it. This is exactly why `const T&` parameters accept both variables and temporaries.

## Where references are used

### Function parameters

The most important use, covered on the parameters page:

- `T&` lets a function change the caller's variable;
- `const T&` avoids copying large arguments.

### Range-based for loops

```cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> names = {"amina", "bilal", "chen"};
    for (std::string& name : names) {
        name[0] = static_cast<char>(name[0] - 'a' + 'A');
    }
    for (const std::string& name : names) {
        std::cout << name << " ";
    }
    std::cout << "\n";
    return 0;
}
```

```text
Amina Bilal Chen 
```

`std::string&` changes each element; `const std::string&` reads without copying. Without `&`, the first loop would capitalise copies and the vector would stay unchanged.

### Short names for deeply nested data

A reference can give a convenient name to a part of a bigger structure:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<std::vector<int>> grid(3, std::vector<int>(3, 0));
    std::vector<int>& middle_row = grid[1];
    middle_row[0] = 4;
    middle_row[2] = 6;
    int& centre = grid[1][1];
    centre = 5;
    for (const auto& row : grid) {
        for (int v : row) std::cout << v << " ";
        std::cout << "\n";
    }
    return 0;
}
```

```text
0 0 0 
4 5 6 
0 0 0 
```

## Returning references

A function can return a reference to something that **outlives** the call, such as an element of a container passed in by reference. This lets the caller change that element directly:

```cpp
#include <iostream>
#include <vector>

int& largest(std::vector<int>& values) {
    std::size_t best = 0;
    for (std::size_t i = 1; i < values.size(); i++) {
        if (values[i] > values[best]) best = i;
    }
    return values[best];
}

int main() {
    std::vector<int> v = {4, 17, 9};
    largest(v) = 0;           // change the largest element itself
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}
```

```text
4 0 9 
```

This is how `std::vector::operator[]` and `front()` work: they return references, which is why `v[0] = 5;` changes the vector.

## The dangling reference trap

Never return a reference (or keep one) to a **local** variable. The variable is destroyed when the function returns, leaving a **dangling** reference to memory that no longer belongs to it:

```cpp-error
#include <string>

const std::string& make_title() {
    std::string title = "Untitled";
    return title;  // the compiler warns: reference to local variable returned
}

int main() {
    return static_cast<int>(make_title().size());  // undefined behaviour
}
```

With `-Wall`, compilers warn about this case. Subtler versions, such as keeping a reference to a vector element and then adding elements (which may move the vector's storage), are not always caught. The fix is simple: return by **value** when returning something created inside the function. Returning values is efficient in modern C++.

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3};
    int first_copy = v[0];         // a copy is always safe
    v.push_back(4);                // may move the elements to new memory
    std::cout << first_copy << " " << v[0] << "\n";
    return 0;
}
```

```text
1 1
```

Had we kept `int& first = v[0];` across the `push_back`, using `first` afterwards could read freed memory.

## Common mistakes

- **Forgetting `&`** in a loop or parameter, and changing a copy instead of the original.
- **Thinking `r = b` rebinds a reference**: it assigns the value.
- **Returning a reference to a local variable.**
- **Keeping references to vector elements** across operations that change the vector's size.
- **Using a non-const reference for read-only parameters**, which rejects temporaries.

## Summary

- A reference (`T& r = x;`) is another name for an existing variable; changes go to the original.
- References must be initialised, cannot be rebound and are never null.
- `const T&` reads without copying and can bind to temporaries.
- References power parameters, range-based loops and functions like `operator[]`.
- Never let a reference outlive the variable it refers to: return locals by value.

---
title: Pointers
summary: Memory addresses, declaring and dereferencing pointers, nullptr, pointers and arrays, pointer arithmetic, pointers to const, and when to use pointers versus references.
chapter: Memory and pointers
minutes: 12
quiz:
  - q: "What does `&x` give?"
    kind: single
    options: ["The value of x", "The memory address of x", "A reference to x's type"]
    correct: [1]
    explain: "In an expression, & before a variable is the address-of operator."
  - q: "If `int* p = &x;`, what does `*p = 7;` do?"
    kind: single
    options: ["Changes the address in p", "Sets x to 7", "Creates a new int"]
    correct: [1]
    explain: "*p dereferences the pointer: it means 'the int p points to'."
  - q: "What should a pointer that points to nothing hold?"
    kind: single
    options: ["0 or garbage", "nullptr", "-1"]
    correct: [1]
    explain: "nullptr is the modern null pointer value; always check before dereferencing."
  - q: "For `int arr[5]; int* p = arr;`, what does `p + 2` point to?"
    kind: single
    options: ["The byte 2 after arr", "arr[2]", "arr[0] plus 2"]
    correct: [1]
    explain: "Pointer arithmetic moves by whole elements."
  - q: "What does `const int* p` mean?"
    kind: single
    options: ["p cannot point elsewhere", "The int cannot be changed through p", "p is a constant number"]
    correct: [1]
    explain: "Read it right to left: p is a pointer to a const int."
---
Every variable lives somewhere in memory, at an **address**. A **pointer** is a variable that stores an address: it "points to" another value. Pointers are one of C++'s most powerful features and one of its most notorious sources of bugs. Modern C++ uses them far less directly than older code, thanks to references, containers and smart pointers, but you still need to understand them: they appear in libraries, in C code, in data structures and in interviews.

## Addresses and the & operator

Put `&` in front of a variable to get its address:

```cpp
#include <iostream>

int main() {
    int score = 42;
    int lives = 3;
    double price = 9.99;
    std::cout << std::boolalpha;
    int& alias = score;
    std::cout << "a reference shares the address: " << (&alias == &score) << "\n";
    std::cout << "different variables, different addresses: " << (&score != &lives) << "\n";
    std::cout << "an int takes " << sizeof(score) << " bytes, a double " << sizeof(price) << "\n";
    return 0;
}
```

```text
a reference shares the address: true
different variables, different addresses: true
an int takes 4 bytes, a double 8
```

If you print `&score` directly, you get a hexadecimal number such as `0x7ffd5e8c`, different on every run, so the examples here avoid printing raw addresses.

## Declaring and dereferencing pointers

A pointer type is written with `*` after the type it points to. `*` in front of a pointer **dereferences** it: it means "the value at that address":

```cpp
#include <iostream>

int main() {
    int score = 42;
    int* p = &score;
    std::cout << "*p = " << *p << "\n";
    *p = 50;
    std::cout << "score = " << score << "\n";
    int other = 7;
    p = &other;
    std::cout << "*p = " << *p << ", score still " << score << "\n";
    return 0;
}
```

```text
*p = 42
score = 50
*p = 7, score still 50
```

- `int* p` declares `p` as a pointer to an `int`.
- `p = &score` stores the address of `score` in `p`.
- `*p = 50` writes 50 at that address, changing `score`.
- Unlike a reference, a pointer **can** be changed to point somewhere else.

Note the two meanings of `*` and `&`: in a **declaration**, `int*` and `int&` describe types; in an **expression**, `*p` dereferences and `&x` takes an address.

## nullptr: pointing to nothing

A pointer that does not point to a valid object should hold **`nullptr`**. Dereferencing a null pointer is undefined behaviour (usually a crash), so check first:

```cpp
#include <iostream>
#include <vector>

int* find_first_negative(std::vector<int>& values) {
    for (int& v : values) {
        if (v < 0) return &v;
    }
    return nullptr;
}

int main() {
    std::vector<int> data = {4, 9, -3, 7, -8};
    int* found = find_first_negative(data);
    if (found != nullptr) {
        std::cout << "first negative: " << *found << "\n";
        *found = 0;
    }
    std::vector<int> clean = {1, 2, 3};
    if (int* none = find_first_negative(clean); !none) {
        std::cout << "no negatives\n";
    }
    std::cout << data[2] << "\n";
    return 0;
}
```

```text
first negative: -3
no negatives
0
```

Returning a pointer that may be `nullptr` is a classic way to say "here is the item, or nothing". In conditions, a pointer counts as true when it is not null, so `if (found)` and `if (!none)` are common shorthand.

Never leave a pointer uninitialised: `int* p;` holds a random address, and using it can corrupt memory. Write `int* p = nullptr;` instead. Older code uses `NULL` or `0`; prefer `nullptr`.

## Pointers to structs: the arrow operator

When a pointer points to a struct or class, `->` accesses its members. `p->name` is shorthand for `(*p).name`:

```cpp
#include <iostream>
#include <string>

struct Account {
    std::string owner;
    double balance;
};

void deposit(Account* acc, double amount) {
    if (acc == nullptr) return;
    acc->balance += amount;
}

int main() {
    Account a{"Amina", 100.0};
    deposit(&a, 25.0);
    Account* p = &a;
    std::cout << p->owner << " has " << p->balance << "\n";
    deposit(nullptr, 10.0);
    return 0;
}
```

```text
Amina has 125
```

## Pointers and arrays

The name of a built-in array converts to a pointer to its **first** element. Adding to a pointer moves it by whole **elements**, not bytes:

```cpp
#include <iostream>

int main() {
    int values[] = {10, 20, 30, 40, 50};
    int* p = values;
    std::cout << *p << " " << *(p + 2) << " " << p[3] << "\n";
    p++;
    std::cout << "after p++: " << *p << "\n";
    int* end = values + 5;
    int sum = 0;
    for (int* q = values; q != end; q++) {
        sum += *q;
    }
    std::cout << "sum: " << sum << "\n";
    std::cout << "elements between: " << end - values << "\n";
    return 0;
}
```

```text
10 30 40
after p++: 20
sum: 150
elements between: 5
```

- `*(p + 2)` and `p[2]` mean the same thing: array indexing is defined as pointer arithmetic.
- Subtracting two pointers into the same array gives the number of elements between them.
- `values + 5` points **one past** the last element: a valid position to compare with, but not to dereference. Iterators in the standard library follow exactly this pattern.

Moving a pointer outside its array and dereferencing it is undefined behaviour, like indexing out of range.

## const and pointers

`const` can apply to the value pointed to, to the pointer itself, or both. Read the declaration **right to left**:

```cpp
#include <iostream>

int main() {
    int a = 1, b = 2;

    const int* p1 = &a;   // pointer to const int: *p1 cannot change
    p1 = &b;              // but p1 can point elsewhere

    int* const p2 = &a;   // const pointer to int: p2 cannot point elsewhere
    *p2 = 10;             // but the int can change

    const int* const p3 = &b;  // neither can change
    std::cout << *p1 << " " << a << " " << *p3 << "\n";
    return 0;
}
```

```text
2 10 2
```

The most common form is `const T*`, used for parameters that only read through the pointer, like `const T&` for references.

## C-style strings

Old C code and many libraries represent text as a pointer to characters ending with a zero character `'\0'`. String literals are of this kind:

```cpp
#include <cstring>
#include <iostream>
#include <string>

int main() {
    const char* greeting = "Hello";
    std::cout << greeting << " has " << std::strlen(greeting) << " characters\n";
    std::cout << greeting[1] << "\n";
    std::string modern = greeting;
    modern += ", world";
    std::cout << modern << " (" << modern.c_str() << ")\n";
    return 0;
}
```

```text
Hello has 5 characters
e
Hello, world (Hello, world)
```

Convert C-strings to `std::string` as soon as you get them, and use `.c_str()` when a C function needs one. `std::string` is safer in every way.

## Pointers or references?

| Need | Use |
|---|---|
| Another name for an object that always exists | reference |
| A function parameter that must be changed | reference |
| "Maybe there is an object, maybe not" | pointer (with `nullptr`), or `std::optional` |
| Pointing to different objects over time | pointer |
| Owning memory created with `new` | smart pointer (next pages) |
| Working with C libraries | raw pointer |

Rule of thumb: use references by default, pointers when you need "nothing" or re-pointing, and **never** a raw pointer to own memory in modern code.

## Common mistakes

- **Dereferencing `nullptr`** or an uninitialised pointer.
- **Dangling pointers**: pointing to a local variable or freed memory after it is gone.
- **Pointer arithmetic outside an array.**
- **Confusing `*` and `&`** in declarations and expressions.
- **Reading `const` declarations left to right**: read right to left.

## Summary

- `&x` gives the address of `x`; `T* p = &x;` stores it in a pointer.
- `*p` dereferences the pointer; `p->member` accesses a member through a pointer.
- `nullptr` means "points to nothing": always check before dereferencing.
- Array names convert to pointers; pointer arithmetic moves by whole elements.
- `const T*` protects the value; `T* const` protects the pointer; prefer references unless you need null or re-pointing.

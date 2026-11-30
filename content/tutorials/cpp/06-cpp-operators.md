---
title: C++ operators
summary: Arithmetic, assignment, comparison and logical operators.
chapter: Basics
minutes: 6
quiz:
  - q: "After `int x = 5; x += 3;`, what is x?"
    kind: single
    options: ["3", "8", "53"]
    correct: [1]
    explain: "x += 3 is short for x = x + 3."
  - q: "Which operator means logical AND in C++?"
    kind: single
    options: ["and", "&&", "&"]
    correct: [1]
    explain: "&& is logical AND, || is logical OR and ! is NOT."
---
## Arithmetic

| Operator | Meaning        | Example  |
|----------|----------------|----------|
| `+`      | add            | `a + b`  |
| `-`      | subtract       | `a - b`  |
| `*`      | multiply       | `a * b`  |
| `/`      | divide         | `a / b`  |
| `%`      | remainder      | `a % b`  |
| `++`     | increase by 1  | `x++`    |
| `--`     | decrease by 1  | `x--`    |

## Assignment shortcuts

```cpp
int x = 10;
x += 5;   // x = x + 5  → 15
x -= 3;   // 12
x *= 2;   // 24
x /= 4;   // 6
```

## Comparison

Comparisons return `true` (printed as `1`) or `false` (printed as `0`):

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 5, b = 3;
    cout << (a > b) << "\n";   // 1
    cout << (a == b) << "\n";  // 0
    cout << (a != b) << "\n";  // 1
    return 0;
}
```

## Logical operators

```cpp
int age = 20;
bool hasTicket = true;
cout << (age >= 18 && hasTicket);  // 1  (AND)
cout << (age < 12 || hasTicket);   // 1  (OR)
cout << !hasTicket;                // 0  (NOT)
```

---
title: C++ data types
summary: int, double, char, bool, string and their sizes.
chapter: Basics
minutes: 6
quiz:
  - q: "Which type stores a single character such as 'A'?"
    kind: single
    options: ["string", "char", "bool"]
    correct: [1]
    explain: "char holds one character, written in single quotes."
  - q: "What is `7 / 2` when both are int?"
    kind: single
    options: ["3.5", "3", "4"]
    correct: [1]
    explain: "Dividing two integers gives an integer: the decimal part is dropped."
---
| Type     | Stores                          | Example        | Usual size |
|----------|---------------------------------|----------------|------------|
| `int`    | whole numbers                   | `1000`         | 4 bytes    |
| `double` | decimal numbers                 | `19.99`        | 8 bytes    |
| `float`  | decimal numbers, less precise   | `19.99f`       | 4 bytes    |
| `char`   | one character                   | `'A'`          | 1 byte     |
| `bool`   | `true` or `false`               | `true`         | 1 byte     |
| `string` | text (needs `<string>`)         | `"Hello"`      | varies     |

## Integer division

Dividing two `int` values throws away the decimal part:

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << 7 / 2 << "\n";      // 3
    cout << 7.0 / 2 << "\n";    // 3.5
    cout << 7 % 2 << "\n";      // 1 (remainder)
    return 0;
}
```

## Converting types

```cpp
int whole = 7;
double half = static_cast<double>(whole) / 2;   // 3.5
int cut = static_cast<int>(9.8);                // 9
```

## sizeof

```cpp
cout << sizeof(int) << "\n";     // usually 4
cout << sizeof(double) << "\n";  // usually 8
```

## auto

`auto` lets the compiler work out the type from the value:

```cpp
auto total = 10;     // int
auto rate = 0.15;    // double
```

---
title: C++ arrays
summary: Fixed-size built-in arrays and std::array - declaring, initialising, indexing, looping, finding sizes, out-of-range dangers and passing arrays to functions.
chapter: Data structures
minutes: 10
quiz:
  - q: "With `int nums[3] = {4, 8, 15};`, what is `nums[2]`?"
    kind: single
    options: ["8", "15", "Out of range"]
    correct: [1]
    explain: "Index 2 is the third element: 15."
  - q: "What happens when you read nums[5] on a 3-element built-in array?"
    kind: single
    options: ["You get 0", "An exception is thrown", "Undefined behaviour: garbage or a crash"]
    correct: [2]
    explain: "Built-in arrays do no bounds checking."
  - q: "What does `int a[5] = {};` contain?"
    kind: single
    options: ["Garbage", "Five zeros", "Nothing - it does not compile"]
    correct: [1]
    explain: "Empty braces set every element to zero."
  - q: "Why prefer std::array over a built-in array?"
    kind: single
    options: ["It can grow", "It knows its size, can be copied and assigned, and offers at() with bounds checking", "It is slower but prettier"]
    correct: [1]
    explain: "std::array is a safer wrapper with the same speed."
  - q: "Can the size of a built-in array change after it is created?"
    kind: single
    options: ["Yes, with push_back", "No, it is fixed"]
    correct: [1]
    explain: "Use std::vector when the size must change."
---
An **array** stores a fixed number of values of the same type, side by side in memory: the seven daily temperatures of a week, the 64 squares of a chessboard, the scores of a team of five. Arrays are the simplest collection in C++ and very fast, because the position of every element can be calculated directly. This page covers built-in arrays and the safer modern `std::array`. When the number of elements must change while the program runs, use `std::vector` (next page).

## Declaring and initialising

A built-in array has a type, a name and a **size** in square brackets. The size must be a constant known at compile time:

```cpp
#include <iostream>

int main() {
    int scores[4] = {72, 95, 58, 81};
    double temps[] = {21.5, 23.0, 19.8};
    int zeros[5] = {};
    int partial[5] = {1, 2};
    std::cout << scores[0] << " " << temps[2] << " " << zeros[3] << " " << partial[4] << "\n";
    return 0;
}
```

```text
72 19.8 0 0
```

- With an initialiser list, you can leave out the size: `temps[]` gets size 3.
- `= {}` sets every element to zero.
- Missing values in a partial list are set to zero too.
- Without any initialiser (`int a[5];`), a local array contains **garbage**, like an uninitialised variable.

## Indexes

Elements are numbered from **0**. An array of size n has indexes 0 to n − 1:

```cpp
#include <iostream>

int main() {
    int scores[4] = {72, 95, 58, 81};
    scores[2] = 60;
    scores[3] += 5;
    for (int i = 0; i < 4; i++) {
        std::cout << "scores[" << i << "] = " << scores[i] << "\n";
    }
    return 0;
}
```

```text
scores[0] = 72
scores[1] = 95
scores[2] = 60
scores[3] = 86
```

### Out of range: no safety net

Built-in arrays do **not** check indexes. Writing `scores[4]` or `scores[-1]` reads or overwrites whatever memory happens to be next to the array. This is **undefined behaviour**: the program might print garbage, crash, or silently corrupt other variables. It is one of the most common and dangerous bugs in C and C++, and a frequent source of security holes. Loop conditions such as `i < size` and `std::array::at()` (below) protect you.

## The size of an array

`std::size` (C++17, from `<iterator>`, also available through most standard headers) gives the number of elements:

```cpp
#include <iostream>
#include <iterator>

int main() {
    double temps[] = {21.5, 23.0, 19.8, 25.1, 22.4};
    std::cout << std::size(temps) << " elements\n";
    std::cout << sizeof(temps) << " bytes\n";
    double sum = 0;
    for (std::size_t i = 0; i < std::size(temps); i++) {
        sum += temps[i];
    }
    std::cout << "average: " << sum / std::size(temps) << "\n";
    return 0;
}
```

```text
5 elements
40 bytes
average: 22.36
```

Older code uses `sizeof(temps) / sizeof(temps[0])`; `std::size` is clearer. Using the real size instead of a typed number means the loop stays correct if you add elements later.

## Range-based for

To visit every element, the range-based `for` loop avoids index mistakes completely:

```cpp
#include <iostream>

int main() {
    int prices[] = {120, 45, 300, 80};
    int total = 0;
    for (int p : prices) {
        total += p;
    }
    for (int& p : prices) {
        p = p * 9 / 10;
    }
    std::cout << "total " << total << ", discounted: ";
    for (int p : prices) {
        std::cout << p << " ";
    }
    std::cout << "\n";
    return 0;
}
```

```text
total 545, discounted: 108 40 270 72 
```

The `&` in `int& p` makes `p` refer to the actual element, so the 10% discount changes the array itself.

## Common array tasks

```cpp
#include <iostream>

int main() {
    int data[] = {7, 3, 9, 3, 12, 5, 3};
    const int n = static_cast<int>(std::size(data));

    int smallest = data[0], largest = data[0];
    int count_3 = 0;
    for (int x : data) {
        if (x < smallest) smallest = x;
        if (x > largest) largest = x;
        if (x == 3) count_3++;
    }
    std::cout << "min " << smallest << ", max " << largest << ", 3 appears " << count_3 << " times\n";

    for (int i = 0; i < n / 2; i++) {
        int temp = data[i];
        data[i] = data[n - 1 - i];
        data[n - 1 - i] = temp;
    }
    std::cout << "reversed: ";
    for (int x : data) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}
```

```text
min 3, max 12, 3 appears 3 times
reversed: 3 5 12 3 9 3 7 
```

Finding minimum and maximum values, counting, and reversing by swapping from both ends are classic exercises. The standard library offers ready-made versions (`std::min_element`, `std::count`, `std::reverse`) on the algorithms page.

## Copying and comparing built-in arrays

Built-in arrays cannot be assigned or compared as a whole:

```cpp-error
int main() {
    int a[3] = {1, 2, 3};
    int b[3];
    b = a;  // error: arrays cannot be assigned
    return 0;
}
```

And `a == b` compiles but compares their **memory addresses**, not their contents. These limitations are one reason to prefer `std::array`.

## std::array: the modern fixed-size array

`std::array` from `<array>` wraps a built-in array in a safer, more convenient type, with exactly the same speed:

```cpp
#include <array>
#include <iostream>
#include <stdexcept>

int main() {
    std::array<int, 4> scores = {72, 95, 58, 81};
    std::cout << "size: " << scores.size() << "\n";
    std::cout << "first: " << scores.front() << ", last: " << scores.back() << "\n";

    std::array<int, 4> copy = scores;
    copy[0] = 100;
    std::cout << std::boolalpha << (copy == scores) << "\n";

    try {
        std::cout << scores.at(10) << "\n";
    } catch (const std::out_of_range&) {
        std::cout << "index 10 is out of range\n";
    }
    return 0;
}
```

```text
size: 4
first: 72, last: 81
false
index 10 is out of range
```

- The type includes the element type and the size: `std::array<int, 4>`.
- `.size()` always knows the size.
- It can be copied, assigned and compared with `==` like a normal value.
- `.at(i)` checks the index and throws an exception; `[i]` stays unchecked and fast.

`fill` sets every element to one value:

```cpp
#include <array>
#include <iostream>

int main() {
    std::array<char, 8> row{};
    row.fill('.');
    row[3] = 'X';
    for (char c : row) std::cout << c;
    std::cout << "\n";
    return 0;
}
```

```text
...X....
```

## Passing arrays to functions

A built-in array passed to a function **decays** into a pointer to its first element and forgets its size, so you must pass the size separately. A `std::array` keeps its size; pass it by `const` reference to avoid copying:

```cpp
#include <array>
#include <iostream>

double average_raw(const int values[], int count) {
    int sum = 0;
    for (int i = 0; i < count; i++) sum += values[i];
    return static_cast<double>(sum) / count;
}

double average(const std::array<int, 5>& values) {
    int sum = 0;
    for (int v : values) sum += v;
    return static_cast<double>(sum) / values.size();
}

int main() {
    int raw[] = {70, 80, 90, 60, 100};
    std::array<int, 5> modern = {70, 80, 90, 60, 100};
    std::cout << average_raw(raw, 5) << " " << average(modern) << "\n";
    return 0;
}
```

```text
80 80
```

A function taking `std::array<int, 5>` only accepts arrays of exactly 5 elements. For collections of any size, functions usually take a `std::vector` or a `std::span` (C++20).

## Arrays of strings

```cpp
#include <array>
#include <iostream>
#include <string>

int main() {
    const std::array<std::string, 7> days = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"};
    const std::array<int, 7> visits = {120, 135, 128, 140, 150, 210, 230};
    int best = 0;
    for (std::size_t i = 1; i < visits.size(); i++) {
        if (visits[i] > visits[best]) best = static_cast<int>(i);
    }
    std::cout << "busiest day: " << days[best] << " (" << visits[best] << ")\n";
    return 0;
}
```

```text
busiest day: Sun (230)
```

Two arrays of the same length, indexed together, are called **parallel arrays**. The structs page shows a cleaner way: one array of records, each holding a day and its visits.

## Common mistakes

- **Index out of range**, especially `i <= size` instead of `i < size`.
- **Uninitialised arrays** containing garbage: initialise with `{}`.
- **Hard-coding the size** in loops instead of using `std::size` or `.size()`.
- **Assigning or comparing built-in arrays** with `=` or `==`.
- **Expecting an array to grow**: use `std::vector`.

## Summary

- A built-in array has a fixed size: `int a[5] = {...};`; indexes run from 0 to size − 1.
- There is no bounds checking: out-of-range access is undefined behaviour.
- Use `std::size(a)` and range-based `for` loops to avoid mistakes.
- `std::array<T, N>` knows its size, can be copied and compared, and offers `at()`.
- Built-in arrays lose their size when passed to functions; `std::array` and `std::vector` do not.

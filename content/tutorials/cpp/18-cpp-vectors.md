---
title: C++ vectors
summary: Use std::vector, the go-to growable array - create, add and remove elements, loop safely, insert and erase, size versus capacity, and pass vectors to functions efficiently.
chapter: Data structures
minutes: 12
quiz:
  - q: "How do you add a value to the end of a vector `v`?"
    kind: single
    options: ["v.append(5);", "v.push_back(5);", "v += 5;"]
    correct: [1]
    explain: "push_back adds an element to the end of a vector."
  - q: "What does `v.size()` return?"
    kind: single
    options: ["The memory used in bytes", "The number of elements", "The index of the last element"]
    correct: [1]
    explain: "The last valid index is size() - 1."
  - q: "How should a function take a large vector it only reads?"
    kind: single
    options: ["By value: std::vector<int> v", "By const reference: const std::vector<int>& v", "By copying it into a global"]
    correct: [1]
    explain: "A const reference avoids copying every element."
  - q: "What is the difference between size and capacity?"
    kind: single
    options: ["None", "size is the number of elements; capacity is how many fit before the vector must reallocate", "capacity is always size + 1"]
    correct: [1]
    explain: "reserve() raises capacity in advance to avoid repeated reallocations."
  - q: "How do you remove the last element?"
    kind: single
    options: ["v.pop_back()", "v.remove()", "v.erase()"]
    correct: [0]
    explain: "pop_back removes the last element; erase removes elements at a position."
---
**`std::vector`** is the most used container in C++. It works like an array, with elements side by side in memory and fast access by index, but it can **grow and shrink** while the program runs, and it manages its own memory. When you need a list of things and are not sure which container to use, use a vector. It is the C++ equivalent of a Python list, except that every element must have the same type.

## Creating vectors

Include `<vector>` and put the element type in angle brackets:

```cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<int> scores = {72, 95, 58};
    std::vector<std::string> names = {"Amina", "Bilal"};
    std::vector<double> empty;
    std::vector<int> zeros(5);
    std::vector<char> stars(3, '*');
    std::cout << scores.size() << " " << names.size() << " " << empty.size() << " "
              << zeros.size() << " " << stars.size() << "\n";
    std::cout << zeros[4] << " " << stars[0] << "\n";
    return 0;
}
```

```text
3 2 0 5 3
0 *
```

- `{72, 95, 58}` lists the starting elements.
- `std::vector<int> zeros(5)` (round brackets) creates **5 elements**, all zero.
- `std::vector<char> stars(3, '*')` creates 3 copies of `'*'`.

Watch out: `std::vector<int> v(5)` has five zeros, but `std::vector<int> v{5}` has a single element, 5. Round brackets mean "this many"; braces mean "these values".

## Adding and removing at the end

`push_back` adds an element at the end; `pop_back` removes the last one. Both are fast:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> stack;
    stack.push_back(10);
    stack.push_back(20);
    stack.push_back(30);
    std::cout << "size " << stack.size() << ", last " << stack.back() << "\n";
    stack.pop_back();
    std::cout << "size " << stack.size() << ", last " << stack.back() << "\n";
    std::cout << std::boolalpha << "empty? " << stack.empty() << "\n";
    return 0;
}
```

```text
size 3, last 30
size 2, last 20
empty? false
```

`front()` and `back()` give the first and last elements. Calling them, or `pop_back`, on an **empty** vector is undefined behaviour, so check `empty()` first.

## Reading and changing elements

Indexing works exactly like arrays, with `[i]` (unchecked) or `.at(i)` (checked):

```cpp
#include <iostream>
#include <stdexcept>
#include <vector>

int main() {
    std::vector<int> v = {5, 10, 15};
    v[1] = 11;
    v.at(2) += 1;
    std::cout << v[0] << " " << v[1] << " " << v[2] << "\n";
    try {
        v.at(3) = 99;
    } catch (const std::out_of_range&) {
        std::cout << "index 3 does not exist (size is " << v.size() << ")\n";
    }
    return 0;
}
```

```text
5 11 16
index 3 does not exist (size is 3)
```

Indexing **does not add** elements: `v[3] = 99` on a 3-element vector is undefined behaviour, not an append. Use `push_back` to grow.

## Looping over a vector

```cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> tasks = {"write report", "email Bilal", "book flights"};

    for (const std::string& task : tasks) {
        std::cout << "- " << task << "\n";
    }

    for (std::size_t i = 0; i < tasks.size(); i++) {
        std::cout << i + 1 << ". " << tasks[i] << "\n";
    }

    std::vector<double> prices = {10.0, 25.5, 4.0};
    for (double& p : prices) {
        p *= 1.2;
    }
    std::cout << prices[0] << " " << prices[1] << " " << prices[2] << "\n";
    return 0;
}
```

```text
- write report
- email Bilal
- book flights
1. write report
2. email Bilal
3. book flights
12 30.6 4.8
```

- `const std::string&` reads each element without copying.
- The index loop uses `std::size_t`, matching the unsigned type of `size()`.
- `double&` changes the elements in place.

## Building a vector from data

A very common pattern: start empty and `push_back` the values you want to keep:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> all = {12, 7, 30, 5, 18, 22, 3};
    std::vector<int> big;
    for (int x : all) {
        if (x >= 10) {
            big.push_back(x);
        }
    }
    std::cout << big.size() << " values >= 10:";
    for (int x : big) std::cout << " " << x;
    std::cout << "\n";
    return 0;
}
```

```text
4 values >= 10: 12 30 18 22
```

## Inserting and erasing in the middle

`insert` and `erase` take an **iterator**, a position marker. `v.begin()` is the first element, and `v.begin() + i` is position `i`:

```cpp
#include <iostream>
#include <vector>

void show(const std::vector<int>& v) {
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}

int main() {
    std::vector<int> v = {10, 20, 30, 40, 50};
    v.insert(v.begin() + 1, 15);
    show(v);
    v.erase(v.begin() + 3);
    show(v);
    v.erase(v.begin(), v.begin() + 2);
    show(v);
    v.insert(v.end(), {60, 70});
    show(v);
    v.clear();
    std::cout << "size after clear: " << v.size() << "\n";
    return 0;
}
```

```text
10 15 20 30 40 50 
10 15 20 40 50 
20 40 50 
20 40 50 60 70 
size after clear: 0
```

Inserting or erasing in the middle **shifts** all the following elements, so it is slow for big vectors. If you do it constantly, another container may suit better (containers pages).

### Removing elements by value

C++20's `std::erase` and `std::erase_if` remove every matching element in one call:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {3, -1, 7, -1, 0, 12, -5};
    std::erase(v, -1);
    std::erase_if(v, [](int x) { return x < 0; });
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}
```

```text
3 7 0 12 
```

The `[](int x) { return x < 0; }` part is a **lambda**, a small inline function (lambdas page).

### Do not change a vector while looping over it

Adding or removing elements inside a range-based `for` loop over the same vector invalidates the loop and is undefined behaviour. Collect the changes, or use `std::erase_if`, instead.

## Size and capacity

A vector keeps some spare room. `size()` is the number of elements; `capacity()` is how many fit before it must allocate a bigger block and **move** everything:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    std::size_t last_capacity = v.capacity();
    int reallocations = 0;
    for (int i = 0; i < 1000; i++) {
        v.push_back(i);
        if (v.capacity() != last_capacity) {
            reallocations++;
            last_capacity = v.capacity();
        }
    }
    std::cout << "size " << v.size() << ", reallocations " << reallocations << "\n";

    std::vector<int> planned;
    planned.reserve(1000);
    std::size_t cap = planned.capacity();
    for (int i = 0; i < 1000; i++) planned.push_back(i);
    std::cout << "with reserve: capacity unchanged = " << std::boolalpha
              << (planned.capacity() == cap) << "\n";
    return 0;
}
```

```text
size 1000, reallocations 11
with reserve: capacity unchanged = true
```

The vector roughly doubles its capacity each time, so even 1,000 pushes cause only a handful of reallocations. If you know the final size in advance, `reserve` avoids them entirely. (The exact growth pattern depends on the library.)

## Vectors and functions

Passing a vector **by value** copies every element. For reading, pass by **const reference**; to modify the caller's vector, pass by plain reference; and return vectors by value (C++ moves them efficiently instead of copying):

```cpp
#include <iostream>
#include <vector>

double average(const std::vector<double>& values) {
    if (values.empty()) return 0.0;
    double sum = 0.0;
    for (double v : values) sum += v;
    return sum / values.size();
}

void add_bonus(std::vector<double>& values, double bonus) {
    for (double& v : values) v += bonus;
}

std::vector<int> range(int from, int to) {
    std::vector<int> result;
    for (int i = from; i <= to; i++) result.push_back(i);
    return result;
}

int main() {
    std::vector<double> scores = {70, 82, 91};
    std::cout << average(scores) << "\n";
    add_bonus(scores, 5);
    std::cout << average(scores) << "\n";
    for (int x : range(3, 7)) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}
```

```text
81
86
3 4 5 6 7 
```

The function parameters page explains references in detail.

## Comparing and copying

Vectors can be copied with `=` and compared with `==` and `<` (element by element):

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {1, 2, 3};
    std::vector<int> b = a;
    b.push_back(4);
    std::cout << std::boolalpha << (a == b) << " " << (a < b) << " " << a.size() << "\n";
    return 0;
}
```

```text
false true 3
```

## Common mistakes

- **Indexing past the end**, including using `v[i] = x` to "add" elements.
- **`front()`, `back()` or `pop_back()` on an empty vector.**
- **Confusing `v(5)` and `v{5}`.**
- **Passing large vectors by value** when a `const&` would do.
- **Changing a vector while looping over it** with range-based `for`.

## Summary

- `std::vector<T>` is a growable array: create with `{...}`, `(count)` or `(count, value)`.
- `push_back` / `pop_back` change the end; `front()` / `back()` read it; `empty()` checks for no elements.
- `[i]` is unchecked, `at(i)` is checked; neither adds elements.
- `insert` and `erase` work with iterators like `v.begin() + i`; `std::erase_if` removes by condition.
- `reserve` pre-allocates; pass vectors by `const&` to read, `&` to modify, and return them by value.

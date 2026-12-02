---
title: Iterators and ranges
summary: What iterators are, begin and end, moving through containers, iterator kinds, reverse iterators, erasing while iterating safely, iterator invalidation and C++20 ranges with views.
chapter: Standard library
minutes: 11
quiz:
  - q: "What does `v.end()` point to?"
    kind: single
    options: ["The last element", "One position past the last element", "The first element"]
    correct: [1]
    explain: "end() marks the end of the range and must not be dereferenced."
  - q: "How do you read the value an iterator `it` points to?"
    kind: single
    options: ["it.value", "*it", "&it"]
    correct: [1]
    explain: "Iterators are dereferenced like pointers."
  - q: "What is the safe way to erase elements from a vector while looping with an iterator?"
    kind: single
    options: ["it = v.erase(it); and only ++it when not erasing", "v.erase(it); ++it;", "You cannot erase in a loop"]
    correct: [0]
    explain: "erase returns a valid iterator to the next element."
  - q: "What does `std::views::filter` do in C++20?"
    kind: single
    options: ["Deletes elements", "Gives a lazy view of only the matching elements, without copying", "Sorts a range"]
    correct: [1]
    explain: "Views are computed as you iterate over them."
---
Every standard container (vector, map, set, list...) stores its elements differently, yet the same algorithms (`sort`, `find`, `count_if`) work with all of them. The glue is the **iterator**: an object that points to an element of a container and knows how to move to the next one. You have already used iterators without noticing: `v.begin()`, `v.end()` and every range-based `for` loop rely on them. This page explains how they work and introduces C++20 **ranges**, which make iterator code much shorter.

## begin, end and dereferencing

`begin()` returns an iterator to the first element; `end()` returns an iterator **one past** the last element. Together they describe the whole range:

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {10, 20, 30, 40};
    for (auto it = v.begin(); it != v.end(); ++it) {
        std::cout << *it << " ";
    }
    std::cout << "\n";

    auto it = v.begin();
    std::cout << "first: " << *it << "\n";
    ++it;
    *it = 25;
    std::cout << "second is now " << v[1] << "\n";
    return 0;
}
```

```text
10 20 30 40 
first: 10
second is now 25
```

- `*it` reads (or changes) the element the iterator points to.
- `++it` moves to the next element.
- The loop stops when `it` reaches `end()`. `end()` itself is not an element and must never be dereferenced.

A range-based `for` loop is shorthand for exactly this loop. An empty container has `begin() == end()`.

## Iterators work on every container

The same pattern works for containers that are not stored contiguously, such as a set or a map:

```cpp
#include <iostream>
#include <map>
#include <set>
#include <string>

int main() {
    std::set<std::string> tags = {"sql", "python", "excel"};
    for (auto it = tags.begin(); it != tags.end(); ++it) {
        std::cout << *it << " ";
    }
    std::cout << "\n";

    std::map<std::string, int> stock = {{"pen", 40}, {"bag", 3}};
    for (auto it = stock.begin(); it != stock.end(); ++it) {
        std::cout << it->first << "=" << it->second << " ";
    }
    std::cout << "\n";
    return 0;
}
```

```text
excel python sql 
bag=3 pen=40 
```

A map iterator points to a pair, so `it->first` is the key and `it->second` the value. This uniformity is what lets one algorithm work on any container.

## Iterator kinds

Containers offer iterators with different abilities:

| Kind | Can do | Containers |
|---|---|---|
| Forward | move forward with `++` | `unordered_map`, `unordered_set`, `forward_list` |
| Bidirectional | also move back with `--` | `list`, `map`, `set` |
| Random access | also jump with `+ n`, `- n`, compare with `<` | `vector`, `deque`, `array`, `string` |

Some algorithms need specific kinds: `std::sort` needs random access, which is why you cannot sort a `std::list` with it (`list` has its own `.sort()` member).

```cpp
#include <iostream>
#include <iterator>
#include <vector>

int main() {
    std::vector<int> v = {5, 10, 15, 20, 25, 30};
    auto it = v.begin() + 2;
    std::cout << *it << " " << *(it + 3) << " " << it[1] << "\n";
    std::cout << "distance to end: " << (v.end() - it) << "\n";
    auto mid = std::next(v.begin(), v.size() / 2);
    std::cout << "middle: " << *mid << ", before it: " << *std::prev(mid) << "\n";
    return 0;
}
```

```text
15 30 20
distance to end: 4
middle: 20, before it: 15
```

`std::next`, `std::prev` and `std::distance` work for every iterator kind, which makes generic code simpler.

## Reverse and const iterators

`rbegin()` and `rend()` walk a container **backwards**; `cbegin()` and `cend()` give read-only iterators:

```cpp
#include <iostream>
#include <string>

int main() {
    std::string word = "stressed";
    for (auto it = word.rbegin(); it != word.rend(); ++it) {
        std::cout << *it;
    }
    std::cout << "\n";
    std::string reversed(word.rbegin(), word.rend());
    std::cout << reversed << "\n";
    for (auto it = word.cbegin(); it != word.cend(); ++it) {
        // *it = 'x';   // error: cannot change through a const iterator
    }
    return 0;
}
```

```text
desserts
desserts
```

Many containers can be built from a pair of iterators, as `reversed` shows.

## Erasing while iterating

Erasing an element **invalidates** the iterator that pointed to it, so `++it` afterwards is undefined behaviour. `erase` returns an iterator to the **next** element; use it, and only advance when you did not erase:

```cpp
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3, 4, 5, 6, 7, 8};
    for (auto it = v.begin(); it != v.end();) {
        if (*it % 2 == 0) {
            it = v.erase(it);
        } else {
            ++it;
        }
    }
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";

    std::map<std::string, int> sessions = {{"amina", 0}, {"bilal", 12}, {"chen", 0}};
    for (auto it = sessions.begin(); it != sessions.end();) {
        it = (it->second == 0) ? sessions.erase(it) : std::next(it);
    }
    std::cout << sessions.size() << " active session(s)\n";
    return 0;
}
```

```text
1 3 5 7 
1 active session(s)
```

For vectors and maps, C++20's `std::erase_if(container, condition)` does this in one line and is the simpler choice.

## Iterator invalidation

Some operations make existing iterators (and references and pointers to elements) **invalid**:

- For a `vector`, `push_back`, `insert` or `reserve` may move all elements to new memory, invalidating **every** iterator. `erase` invalidates iterators at and after the erased position.
- For `map` and `set`, inserting never invalidates other iterators, and erasing invalidates only the erased element's iterator.

```cpp
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {1, 2, 3};
    std::size_t index = 0;           // store a position, not an iterator
    v.push_back(4);                  // may reallocate
    v.push_back(5);
    std::cout << v[index] << " is still reachable by index\n";
    return 0;
}
```

```text
1 is still reachable by index
```

When a vector may grow, keep **indexes** instead of iterators or references across the change.

## Ranges and views (C++20)

C++20 **ranges** let algorithms take a whole container instead of a `begin`/`end` pair, and **views** describe lazy transformations that are composed with `|`:

```cpp
#include <algorithm>
#include <iostream>
#include <ranges>
#include <vector>

int main() {
    std::vector<int> scores = {72, 95, 58, 81, 49, 88, 66};

    std::ranges::sort(scores);
    for (int s : scores) std::cout << s << " ";
    std::cout << "\n";

    auto passed_bonus = scores
        | std::views::filter([](int s) { return s >= 60; })
        | std::views::transform([](int s) { return s + 5; });
    for (int s : passed_bonus) std::cout << s << " ";
    std::cout << "\n";

    for (int s : scores | std::views::reverse | std::views::take(3)) std::cout << s << " ";
    std::cout << "\n";

    for (int i : std::views::iota(1, 6)) std::cout << i * i << " ";
    std::cout << "\n";
    return 0;
}
```

```text
49 58 66 72 81 88 95 
71 77 86 93 100 
95 88 81 
1 4 9 16 25 
```

- `std::ranges::sort(scores)` sorts the whole vector: no `begin()`/`end()` needed.
- `views::filter` keeps matching elements, `views::transform` changes each one, `views::reverse` and `views::take` reorder and limit.
- Views are **lazy**: nothing is copied or computed until the loop asks for the next element, so pipelines stay cheap even on huge data.
- `views::iota(1, 6)` generates the numbers 1 to 5.

Views read like a description of the data you want, much like a Pandas or SQL pipeline.

## Common mistakes

- **Dereferencing `end()`**, or `begin()` of an empty container.
- **Using an iterator after `erase`** without taking the returned one.
- **Keeping vector iterators across `push_back`.**
- **Mixing iterators from different containers** in one call.
- **Storing a view that refers to a temporary container**, which dangles like a reference.

## Summary

- An iterator points to an element; `*it` reads it, `++it` advances; `[begin(), end())` covers the whole container.
- The same iterator pattern works for vectors, maps, sets and every other container.
- Random-access iterators can jump (`it + n`); `std::next`, `std::prev` and `std::distance` work everywhere.
- Erase with `it = c.erase(it)` (or `std::erase_if`); some operations invalidate iterators.
- C++20 ranges take whole containers, and views build lazy pipelines with `|`.

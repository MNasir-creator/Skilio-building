---
title: Standard algorithms
summary: Use the ready-made algorithms in <algorithm> and <numeric> - sort, find, count, min and max, accumulate, transform, remove, reverse, unique, binary search and more - instead of writing loops by hand.
chapter: Standard library
minutes: 12
quiz:
  - q: "Which algorithm adds up all values in a range?"
    kind: single
    options: ["std::sum", "std::accumulate (in <numeric>)", "std::count"]
    correct: [1]
    explain: "std::accumulate(v.begin(), v.end(), 0) returns the total."
  - q: "What does std::find return when the value is not found?"
    kind: single
    options: ["-1", "The end iterator", "nullptr"]
    correct: [1]
    explain: "Compare the result with end() before using it."
  - q: "What is required before using std::binary_search?"
    kind: single
    options: ["Nothing", "The range must be sorted", "The range must contain no duplicates"]
    correct: [1]
    explain: "Binary search only works on sorted data."
  - q: "Why is the starting value 0.0 important in `std::accumulate(v.begin(), v.end(), 0.0)` for doubles?"
    kind: single
    options: ["It is not", "The type of the starting value decides the type of the sum; 0 would truncate to int", "It sets the precision"]
    correct: [1]
    explain: "With 0 (an int), every partial sum is converted to int."
  - q: "Why prefer standard algorithms to hand-written loops?"
    kind: single
    options: ["They are always shorter to type", "They are tested, fast and their names say what the code does", "Loops are not allowed"]
    correct: [1]
    explain: "std::count_if(...) states its intent; a loop must be read to be understood."
---
Many loops you write are variations of the same few ideas: find something, count something, add things up, sort, copy the matching items, change every item. The standard library implements these as **algorithms**: well-tested, fast functions in `<algorithm>` and `<numeric>` that work with any container through iterators (or whole ranges in C++20). Using them makes code shorter, clearer and less buggy, because the name of the algorithm says what the code does. This page tours the most useful ones.

The examples use the classic iterator form `(v.begin(), v.end(), ...)`, which works in every C++ version; the C++20 `std::ranges::` versions (shown at the end) take the container directly.

## Searching

```cpp
#include <algorithm>
#include <cctype>
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> names = {"Amina", "Bilal", "Chen", "Dara"};

    auto it = std::find(names.begin(), names.end(), "Chen");
    if (it != names.end()) {
        std::cout << "Chen found at index " << (it - names.begin()) << "\n";
    }

    auto long_name = std::find_if(names.begin(), names.end(),
                                  [](const std::string& n) { return n.size() > 4; });
    std::cout << "first long name: " << *long_name << "\n";

    std::cout << std::boolalpha;
    std::cout << "any starts with D: "
              << std::any_of(names.begin(), names.end(), [](const std::string& n) { return n[0] == 'D'; })
              << "\n";
    std::cout << "all capitalised: "
              << std::all_of(names.begin(), names.end(), [](const std::string& n) { return std::isupper(static_cast<unsigned char>(n[0])) != 0; })
              << "\n";
    return 0;
}
```

```text
Chen found at index 2
first long name: Amina
any starts with D: true
all capitalised: true
```

`find` and `find_if` return an iterator: always compare it with `end()` before using it. `any_of`, `all_of` and `none_of` answer yes/no questions.

## Counting, minimum and maximum

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> temps = {21, 25, 19, 31, 28, 25, 17};
    std::cout << "days at 25: " << std::count(temps.begin(), temps.end(), 25) << "\n";
    std::cout << "hot days: " << std::count_if(temps.begin(), temps.end(), [](int t) { return t >= 28; }) << "\n";

    auto hottest = std::max_element(temps.begin(), temps.end());
    auto coldest = std::min_element(temps.begin(), temps.end());
    std::cout << "hottest " << *hottest << " on day " << (hottest - temps.begin()) << "\n";
    std::cout << "coldest " << *coldest << " on day " << (coldest - temps.begin()) << "\n";

    auto [lo, hi] = std::minmax_element(temps.begin(), temps.end());
    std::cout << "range " << *lo << " to " << *hi << "\n";
    return 0;
}
```

```text
days at 25: 2
hot days: 2
hottest 31 on day 3
coldest 17 on day 6
range 17 to 31
```

`max_element` returns an **iterator**, so you get both the value (`*hottest`) and its position.

## Sums and other numeric algorithms

`<numeric>` holds the arithmetic algorithms:

```cpp
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<double> prices = {4.5, 12.0, 3.25, 8.0};
    double total = std::accumulate(prices.begin(), prices.end(), 0.0);
    std::cout << "total: " << total << "\n";

    std::vector<int> qty = {3, 1, 2, 4};
    double bill = std::inner_product(prices.begin(), prices.end(), qty.begin(), 0.0);
    std::cout << "bill: " << bill << "\n";

    std::vector<int> daily = {120, 80, 150, 90};
    std::vector<int> running(daily.size());
    std::partial_sum(daily.begin(), daily.end(), running.begin());
    for (int r : running) std::cout << r << " ";
    std::cout << "\n";

    std::vector<int> ids(5);
    std::iota(ids.begin(), ids.end(), 1001);
    std::cout << ids.front() << ".." << ids.back() << "\n";
    return 0;
}
```

```text
total: 27.75
bill: 64
120 200 350 440 
1001..1005
```

- `accumulate` adds everything up, starting from the value you give. **The type of that starting value is the type of the result**: use `0.0` for doubles, or the decimals are cut off.
- `inner_product` multiplies pairs and adds them: a bill from prices and quantities.
- `partial_sum` gives running totals; `iota` fills consecutive values.

## Sorting and related algorithms

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

void show(const std::vector<int>& v) {
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}

int main() {
    std::vector<int> v = {7, 3, 9, 1, 5, 3, 8};
    std::sort(v.begin(), v.end());
    show(v);
    std::sort(v.begin(), v.end(), std::greater<int>());
    show(v);

    std::vector<int> w = {7, 3, 9, 1, 5, 3, 8};
    std::partial_sort(w.begin(), w.begin() + 3, w.end());
    std::cout << "3 smallest: " << w[0] << " " << w[1] << " " << w[2] << "\n";

    std::vector<int> sorted = {1, 3, 3, 5, 7, 8, 9};
    std::cout << std::boolalpha << std::binary_search(sorted.begin(), sorted.end(), 5) << "\n";
    auto first_ge_4 = std::lower_bound(sorted.begin(), sorted.end(), 4);
    std::cout << "first >= 4: " << *first_ge_4 << " at index " << (first_ge_4 - sorted.begin()) << "\n";
    return 0;
}
```

```text
1 3 3 5 7 8 9 
9 8 7 5 3 3 1 
3 smallest: 1 3 3
true
first >= 4: 5 at index 3
```

- `sort` sorts ascending, or by any comparator (`std::greater` for descending, or a lambda); `stable_sort` keeps equal elements in their original order.
- `partial_sort` sorts only the first few elements, which is faster when you need a "top 3".
- `binary_search` and `lower_bound` find values in **sorted** data in a handful of steps.

## Transforming and copying

```cpp
#include <algorithm>
#include <cctype>
#include <iostream>
#include <iterator>
#include <string>
#include <vector>

int main() {
    std::vector<double> celsius = {0, 12.5, 25, 37};
    std::vector<double> fahrenheit(celsius.size());
    std::transform(celsius.begin(), celsius.end(), fahrenheit.begin(),
                   [](double c) { return c * 9 / 5 + 32; });
    for (double f : fahrenheit) std::cout << f << " ";
    std::cout << "\n";

    std::string shout = "quiet please";
    std::transform(shout.begin(), shout.end(), shout.begin(),
                   [](unsigned char ch) { return static_cast<char>(std::toupper(ch)); });
    std::cout << shout << "\n";

    std::vector<int> all = {5, 12, 8, 21, 3, 17};
    std::vector<int> big;
    std::copy_if(all.begin(), all.end(), std::back_inserter(big), [](int x) { return x > 10; });
    for (int x : big) std::cout << x << " ";
    std::cout << "\n";
    return 0;
}
```

```text
32 54.5 77 98.6 
QUIET PLEASE
12 21 17 
```

- `transform` applies a function to each element and writes the results, to another container or in place.
- `copy_if` copies the matching elements. `std::back_inserter(big)` makes the algorithm `push_back` into `big`, so it does not need to be sized in advance.

## Removing, reversing, deduplicating

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

void show(const std::vector<int>& v) {
    for (int x : v) std::cout << x << " ";
    std::cout << "\n";
}

int main() {
    std::vector<int> v = {4, -1, 7, -1, 2, 7, 7, 9};
    v.erase(std::remove(v.begin(), v.end(), -1), v.end());
    show(v);

    std::sort(v.begin(), v.end());
    v.erase(std::unique(v.begin(), v.end()), v.end());
    show(v);

    std::reverse(v.begin(), v.end());
    show(v);

    std::rotate(v.begin(), v.begin() + 1, v.end());
    show(v);

    std::vector<int> filled(4);
    std::fill(filled.begin(), filled.end(), 7);
    show(filled);
    return 0;
}
```

```text
4 7 2 7 7 9 
2 4 7 9 
9 7 4 2 
7 4 2 9 
7 7 7 7 
```

The **erase-remove idiom** needs explaining: `std::remove` cannot change a container's size (it only has iterators), so it moves the kept elements to the front and returns where the "garbage" starts; `erase` then cuts it off. C++20's `std::erase(v, -1)` does both in one call. `unique` works the same way and only removes **adjacent** duplicates, hence the sort first.

## Ranges versions (C++20)

Every algorithm has a `std::ranges::` version that takes the whole container, and many accept a **projection**: a member to compare by:

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Player {
    std::string name;
    int score;
};

int main() {
    std::vector<Player> players = {{"Amina", 820}, {"Bilal", 950}, {"Chen", 700}};
    std::ranges::sort(players, std::ranges::greater{}, &Player::score);
    for (const auto& p : players) std::cout << p.name << " " << p.score << "\n";

    auto it = std::ranges::find(players, "Chen", &Player::name);
    std::cout << "Chen has " << it->score << "\n";
    std::cout << "top: " << std::ranges::max(players, {}, &Player::score).name << "\n";
    return 0;
}
```

```text
Bilal 950
Amina 820
Chen 700
Chen has 700
top: Bilal
```

`&Player::score` tells the algorithm to compare scores, so no lambda is needed. Where your compiler supports it, prefer the ranges versions.

## Why use algorithms?

- **Clarity:** `std::count_if(...)` says what it does; a hand-written loop must be read line by line.
- **Correctness:** fewer off-by-one errors and forgotten edge cases.
- **Speed:** implementations are highly optimised, and some can run in parallel with an execution policy (`std::execution::par`).

A good habit: before writing a loop, ask whether an algorithm already does it.

## Common mistakes

- **Using a found iterator without comparing it to `end()`.**
- **`accumulate` with an `int` start value** for doubles.
- **Calling `remove` without `erase`**, leaving the size unchanged.
- **`unique` or `binary_search` on unsorted data.**
- **Writing to a destination that is too small** with `transform` or `copy`: size it first or use `back_inserter`.

## Summary

- `find`, `find_if`, `any_of`, `all_of` search; `count`, `count_if`, `min_element`, `max_element` summarise.
- `<numeric>`: `accumulate` (mind the start value's type), `inner_product`, `partial_sum`, `iota`.
- `sort`, `stable_sort`, `partial_sort`, `binary_search` and `lower_bound` order and search sorted data.
- `transform`, `copy_if` (with `back_inserter`), `remove` + `erase`, `unique`, `reverse` and `fill` reshape data.
- C++20 `std::ranges::` algorithms take whole containers and support projections like `&Player::score`.

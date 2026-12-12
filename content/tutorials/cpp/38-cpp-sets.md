---
title: Sets - unique values
summary: Keep collections of unique values with std::set and std::unordered_set, remove duplicates, test membership quickly, combine sets with union and intersection, and use multiset for counting.
chapter: Standard library
minutes: 9
quiz:
  - q: "What happens when you insert a value that is already in a std::set?"
    kind: single
    options: ["It is added again", "Nothing: the set keeps one copy", "An exception is thrown"]
    correct: [1]
    explain: "Sets store unique values; insert returns whether it was new."
  - q: "In what order does a std::set store its values?"
    kind: single
    options: ["Insertion order", "Sorted order", "Random order"]
    correct: [1]
    explain: "std::set is sorted; std::unordered_set has no order."
  - q: "What is the quickest way to remove duplicates from a vector if order does not matter?"
    kind: single
    options: ["Copy it into a std::set (or sort and use unique)", "Loop and compare every pair", "Use push_back"]
    correct: [0]
    explain: "Both give each value once, in sorted order."
  - q: "Which container allows the same value more than once, kept sorted?"
    kind: single
    options: ["std::set", "std::multiset", "std::unordered_set"]
    correct: [1]
    explain: "multiset keeps duplicates."
---
A **set** is a collection where each value appears **at most once**. It answers questions like "have I seen this before?", "which tags are used?" and "which customers bought both products?" quickly and simply. Like maps, sets come in two flavours: **`std::set`** keeps its values **sorted**, and **`std::unordered_set`** uses a hash table for faster membership tests with no order.

## Creating and filling a set

```cpp
#include <iostream>
#include <set>
#include <string>

int main() {
    std::set<std::string> tags = {"python", "sql", "excel"};
    tags.insert("pandas");
    tags.insert("python");
    std::cout << tags.size() << " tags:";
    for (const auto& t : tags) std::cout << " " << t;
    std::cout << "\n";

    auto [pos, inserted] = tags.insert("sql");
    std::cout << std::boolalpha << "sql inserted again: " << inserted << "\n";
    return 0;
}
```

```text
4 tags: excel pandas python sql
sql inserted again: false
```

Inserting `"python"` a second time changed nothing. `insert` returns a pair: an iterator to the element and a `bool` saying whether it was newly added. The values come out in **sorted** order.

## Membership tests

Checking whether a value is in a set is fast: about 20 comparisons for a million values in a `std::set`, and typically just one hash lookup in an `unordered_set`. That is far quicker than searching a vector:

```cpp
#include <iostream>
#include <string>
#include <unordered_set>
#include <vector>

int main() {
    std::unordered_set<std::string> banned = {"spam", "scam", "free-money"};
    std::vector<std::string> words = {"hello", "free-money", "meeting", "scam"};
    for (const auto& w : words) {
        std::cout << w << (banned.contains(w) ? " -> blocked" : " -> ok") << "\n";
    }
    return 0;
}
```

```text
hello -> ok
free-money -> blocked
meeting -> ok
scam -> blocked
```

`contains` (C++20) returns `true` or `false`; in older code, use `count(value)` (0 or 1) or `find`.

## Removing duplicates

Copying values into a set keeps one of each, already sorted:

```cpp
#include <algorithm>
#include <iostream>
#include <set>
#include <vector>

int main() {
    std::vector<int> visits = {104, 101, 104, 107, 101, 103, 104};

    std::set<int> unique_visitors(visits.begin(), visits.end());
    std::cout << unique_visitors.size() << " unique:";
    for (int v : unique_visitors) std::cout << " " << v;
    std::cout << "\n";

    std::vector<int> copy = visits;
    std::sort(copy.begin(), copy.end());
    copy.erase(std::unique(copy.begin(), copy.end()), copy.end());
    std::cout << "sort + unique:";
    for (int v : copy) std::cout << " " << v;
    std::cout << "\n";
    return 0;
}
```

```text
4 unique: 101 103 104 107
sort + unique: 101 103 104 107
```

The second technique stays in a vector: sort it, then `std::unique` moves the duplicates to the end and `erase` removes them.

### Keeping the original order

To remove duplicates but keep the **first** occurrence order, use a set of "already seen" values:

```cpp
#include <iostream>
#include <string>
#include <unordered_set>
#include <vector>

int main() {
    std::vector<std::string> emails = {"b@x.com", "a@x.com", "b@x.com", "c@x.com", "a@x.com"};
    std::unordered_set<std::string> seen;
    std::vector<std::string> result;
    for (const auto& e : emails) {
        if (seen.insert(e).second) {
            result.push_back(e);
        }
    }
    for (const auto& e : result) std::cout << e << " ";
    std::cout << "\n";
    return 0;
}
```

```text
b@x.com a@x.com c@x.com 
```

`seen.insert(e).second` is `true` only the first time an email is inserted.

## Set operations

The algorithms `std::set_union`, `std::set_intersection` and `std::set_difference` combine **sorted** ranges, such as two `std::set`s:

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <set>
#include <string>

void print(const std::string& label, const std::set<std::string>& s) {
    std::cout << label << ":";
    for (const auto& x : s) std::cout << " " << x;
    std::cout << "\n";
}

int main() {
    std::set<std::string> bought_pens = {"amina", "bilal", "chen", "dara"};
    std::set<std::string> bought_books = {"chen", "dara", "eman"};

    std::set<std::string> both, either, only_pens;
    std::set_intersection(bought_pens.begin(), bought_pens.end(), bought_books.begin(), bought_books.end(),
                          std::inserter(both, both.begin()));
    std::set_union(bought_pens.begin(), bought_pens.end(), bought_books.begin(), bought_books.end(),
                   std::inserter(either, either.begin()));
    std::set_difference(bought_pens.begin(), bought_pens.end(), bought_books.begin(), bought_books.end(),
                        std::inserter(only_pens, only_pens.begin()));
    print("both", both);
    print("either", either);
    print("pens only", only_pens);
    return 0;
}
```

```text
both: chen dara
either: amina bilal chen dara eman
pens only: amina bilal
```

`std::inserter` lets the algorithm add its results to the destination set. These operations answer typical business questions: customers who bought both products, all customers, and customers to target with a book offer.

## Sorted-set extras

Because a `std::set` is sorted, it can answer "smallest", "largest" and "first value at least x" questions:

```cpp
#include <iostream>
#include <set>

int main() {
    std::set<int> free_slots = {9, 10, 13, 15, 16};
    std::cout << "earliest " << *free_slots.begin() << ", latest " << *free_slots.rbegin() << "\n";
    auto it = free_slots.lower_bound(12);
    if (it != free_slots.end()) {
        std::cout << "first free slot from 12:00 is " << *it << ":00\n";
    }
    free_slots.erase(13);
    std::cout << "after booking 13:00, next from 12:00 is " << *free_slots.lower_bound(12) << ":00\n";
    return 0;
}
```

```text
earliest 9, latest 16
first free slot from 12:00 is 13:00
after booking 13:00, next from 12:00 is 15:00
```

`lower_bound(x)` finds the first value **not less than** `x`, which is perfect for booking systems and schedules.

## multiset: duplicates allowed

`std::multiset` keeps values sorted but allows repeats, and `count` tells you how many copies there are:

```cpp
#include <iostream>
#include <set>

int main() {
    std::multiset<int> scores = {70, 85, 70, 90, 85, 70};
    std::cout << "70 appears " << scores.count(70) << " times\n";
    std::cout << "sorted:";
    for (int s : scores) std::cout << " " << s;
    std::cout << "\n";
    return 0;
}
```

```text
70 appears 3 times
sorted: 70 70 70 85 85 90
```

For counting, a `std::map<value, int>` is often clearer, but a multiset is handy when you need the values kept in order.

## Which set?

| Need | Container |
|---|---|
| Unique values in sorted order, nearest-value queries | `std::set` |
| Fastest membership tests, order unimportant | `std::unordered_set` |
| Sorted values with duplicates | `std::multiset` |
| Small collections, mostly iteration | a sorted `std::vector` may be simplest |

## Common mistakes

- **Expecting insertion order** from `std::set` (it is sorted) or any order from `unordered_set`.
- **Changing an element inside a set**: elements are constant; erase and insert a new value.
- **Using set algorithms on unsorted vectors**: sort them first.
- **Searching a vector repeatedly** with `std::find` when a set would answer instantly.

## Summary

- `std::set` stores unique, sorted values; `std::unordered_set` stores unique values in a hash table.
- `insert` ignores duplicates and reports whether the value was new; `contains` tests membership.
- Sets remove duplicates; a "seen" set keeps the original order.
- `set_union`, `set_intersection` and `set_difference` combine sorted collections.
- `lower_bound` finds nearest values in a sorted set; `std::multiset` allows duplicates.

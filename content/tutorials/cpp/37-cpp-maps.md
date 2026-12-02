---
title: Maps - key and value lookups
summary: Store key-value pairs with std::map and std::unordered_map, insert, look up and update safely, count words, loop in order, remove entries and choose between the two kinds of map.
chapter: Standard library
minutes: 12
quiz:
  - q: "What does `ages[\"Dara\"]` do if \"Dara\" is not in the map?"
    kind: single
    options: ["Throws an exception", "Inserts \"Dara\" with a default value (0) and returns it", "Returns -1"]
    correct: [1]
    explain: "operator[] creates missing keys. Use find, contains or at to look up without inserting."
  - q: "In what order does a range-based for loop visit a std::map?"
    kind: single
    options: ["Insertion order", "Sorted by key", "Random order"]
    correct: [1]
    explain: "std::map keeps keys sorted; unordered_map has no particular order."
  - q: "Which call checks whether a key exists (C++20)?"
    kind: single
    options: ["m.has(key)", "m.contains(key)", "m.exists(key)"]
    correct: [1]
    explain: "Before C++20, use m.count(key) or m.find(key) != m.end()."
  - q: "When is std::unordered_map usually the better choice?"
    kind: single
    options: ["When you need keys in sorted order", "When you only need fast lookups and do not care about order", "Never"]
    correct: [1]
    explain: "Hash-based lookups are on average faster than the tree in std::map."
  - q: "What does `m.at(key)` do when the key is missing?"
    kind: single
    options: ["Inserts it", "Throws std::out_of_range", "Returns 0"]
    correct: [1]
    explain: "at() never inserts; it throws for missing keys."
---
A **map** stores **key-value pairs** and finds a value by its key very quickly: a phone book (name → number), a price list (product → price), a word counter (word → count), a cache (URL → page). It is the C++ equivalent of a Python dictionary. The standard library offers two main kinds: **`std::map`**, which keeps its keys **sorted**, and **`std::unordered_map`**, which uses a hash table for faster lookups with no particular order.

## Creating and using a map

```cpp
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, double> prices = {
        {"notebook", 4.50},
        {"pen", 0.80},
        {"backpack", 25.00},
    };
    prices["ruler"] = 1.20;
    prices["pen"] = 0.75;
    std::cout << "pen costs " << prices["pen"] << "\n";
    std::cout << prices.size() << " products\n";
    for (const auto& [name, price] : prices) {
        std::cout << name << ": " << price << "\n";
    }
    return 0;
}
```

```text
pen costs 0.75
4 products
backpack: 25
notebook: 4.5
pen: 0.75
ruler: 1.2
```

- `std::map<KeyType, ValueType>` declares the map; here, string keys and double values.
- `prices["ruler"] = 1.20;` inserts a new pair; `prices["pen"] = 0.75;` updates an existing one.
- Each key appears **at most once**.
- Looping visits the pairs **sorted by key** (alphabetically here). `const auto& [name, price]` unpacks each pair with a structured binding.

## Looking up safely

`operator[]` has a trap: if the key is **missing**, it **inserts** it with a default value (0 for numbers, an empty string for strings). That is handy for counting, but a bug when you only wanted to check:

```cpp
#include <iostream>
#include <map>
#include <stdexcept>
#include <string>

int main() {
    std::map<std::string, int> stock = {{"apple", 12}, {"pear", 0}};

    std::cout << "kiwi via []: " << stock["kiwi"] << ", size is now " << stock.size() << "\n";

    std::cout << std::boolalpha << "has mango: " << stock.contains("mango") << "\n";

    if (auto it = stock.find("apple"); it != stock.end()) {
        std::cout << "found " << it->first << " with " << it->second << "\n";
    }

    try {
        std::cout << stock.at("mango") << "\n";
    } catch (const std::out_of_range&) {
        std::cout << "mango is not in stock\n";
    }
    std::cout << "final size: " << stock.size() << "\n";
    return 0;
}
```

```text
kiwi via []: 0, size is now 3
has mango: false
found apple with 12
mango is not in stock
final size: 3
```

| To | Use |
|---|---|
| Read or create (counting, accumulating) | `m[key]` |
| Check whether a key exists | `m.contains(key)` (C++20) or `m.count(key)` |
| Get the entry if it exists | `m.find(key)`, compare with `m.end()` |
| Read a key that must exist | `m.at(key)` (throws if missing) |

`find` returns an **iterator** to the pair: `it->first` is the key and `it->second` the value.

## Counting with a map

Counting how often things occur is the classic map task. `counts[word]++` works because a missing word starts at 0:

```cpp
#include <iostream>
#include <map>
#include <sstream>
#include <string>

int main() {
    std::string text = "the cat and the dog and the bird";
    std::istringstream words(text);
    std::map<std::string, int> counts;
    std::string word;
    while (words >> word) {
        counts[word]++;
    }
    for (const auto& [w, n] : counts) {
        std::cout << w << ": " << n << "\n";
    }
    return 0;
}
```

```text
and: 2
bird: 1
cat: 1
dog: 1
the: 3
```

### The most frequent entry

To find the biggest count, loop and keep the best so far:

```cpp
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> votes = {"blue", "green", "blue", "red", "green", "blue"};
    std::map<std::string, int> tally;
    for (const auto& v : votes) tally[v]++;

    std::string winner;
    int best = 0;
    for (const auto& [colour, n] : tally) {
        if (n > best) {
            best = n;
            winner = colour;
        }
    }
    std::cout << winner << " wins with " << best << " votes\n";
    return 0;
}
```

```text
blue wins with 3 votes
```

## Grouping values

A map whose values are vectors groups items by a key:

```cpp
#include <iostream>
#include <map>
#include <string>
#include <vector>

struct Student {
    std::string name;
    std::string city;
};

int main() {
    std::vector<Student> students = {
        {"Amina", "Lahore"}, {"Bilal", "Karachi"}, {"Chen", "Lahore"}, {"Dara", "Multan"}, {"Eman", "Karachi"},
    };
    std::map<std::string, std::vector<std::string>> by_city;
    for (const Student& s : students) {
        by_city[s.city].push_back(s.name);
    }
    for (const auto& [city, names] : by_city) {
        std::cout << city << ":";
        for (const auto& n : names) std::cout << " " << n;
        std::cout << "\n";
    }
    return 0;
}
```

```text
Karachi: Bilal Eman
Lahore: Amina Chen
Multan: Dara
```

`by_city[s.city]` creates an empty vector the first time a city appears, then `push_back` adds the name. This is the C++ version of a group-by.

## Inserting without overwriting, and removing

```cpp
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, std::string> users = {{"amina", "admin"}};

    auto [it, inserted] = users.try_emplace("amina", "viewer");
    std::cout << std::boolalpha << "inserted: " << inserted << ", role: " << it->second << "\n";

    users.insert_or_assign("bilal", "editor");
    users.insert_or_assign("amina", "owner");

    std::cout << "erased: " << users.erase("nobody") << " " << users.erase("bilal") << "\n";
    for (const auto& [name, role] : users) std::cout << name << " = " << role << "\n";
    return 0;
}
```

```text
inserted: false, role: admin
erased: 0 1
amina = owner
```

- `try_emplace` inserts only if the key is new, and tells you whether it did.
- `insert_or_assign` always sets the value.
- `erase(key)` removes the entry and returns how many were removed (0 or 1).

## std::map versus std::unordered_map

```cpp
#include <iostream>
#include <map>
#include <string>
#include <unordered_map>

int main() {
    std::map<std::string, int> sorted = {{"pear", 3}, {"apple", 5}, {"fig", 1}};
    std::unordered_map<std::string, int> hashed = {{"pear", 3}, {"apple", 5}, {"fig", 1}};
    std::cout << "map:";
    for (const auto& [k, v] : sorted) std::cout << " " << k;
    std::cout << "\nunordered_map has apple: " << std::boolalpha << hashed.contains("apple")
              << ", size " << hashed.size() << "\n";
    return 0;
}
```

```text
map: apple fig pear
unordered_map has apple: true, size 3
```

| | `std::map` | `std::unordered_map` |
|---|---|---|
| Order | sorted by key | no particular order |
| Lookup speed | fast (logarithmic: about 20 steps for a million keys) | usually faster (constant on average) |
| Keys need | `<` comparison | a hash function and `==` |
| Use when | you need sorted output or ranges of keys | you only need fast lookups |

Both have the same basic interface (`[]`, `at`, `find`, `contains`, `erase`). Looping over an `unordered_map` gives an order that depends on the library and can change, so never rely on it, which is why the example above prints only the size.

## Common mistakes

- **Using `[]` to check for a key**, which inserts it. Use `contains` or `find`.
- **Using `[]` on a `const` map**: it does not compile because it might insert; use `at` or `find`.
- **Relying on the order of an `unordered_map`.**
- **Modifying keys**: keys are constant inside the map; erase and re-insert instead.
- **Erasing while looping** without using the iterator returned by `erase`.

## Summary

- `std::map<K, V>` stores unique keys with values, sorted by key; `std::unordered_map` stores them in a hash table.
- `m[key]` reads or creates; `contains`, `find` and `at` look up without inserting.
- Counting (`counts[x]++`) and grouping (`groups[key].push_back(x)`) are classic map patterns.
- `try_emplace`, `insert_or_assign` and `erase` control insertion and removal.
- Choose `map` for sorted keys, `unordered_map` for the fastest lookups.

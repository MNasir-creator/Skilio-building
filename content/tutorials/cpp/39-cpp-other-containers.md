---
title: Stacks, queues, pairs and other containers
summary: Use std::stack, std::queue, std::deque and std::priority_queue for ordered processing, std::pair and std::tuple for small groups of values, and pick the right container for each job.
chapter: Standard library
minutes: 11
quiz:
  - q: "Which container removes the most recently added element first (last in, first out)?"
    kind: single
    options: ["std::queue", "std::stack", "std::set"]
    correct: [1]
    explain: "A stack is LIFO, like a stack of plates."
  - q: "Which container serves elements in the order they arrived (first in, first out)?"
    kind: single
    options: ["std::queue", "std::stack", "std::priority_queue"]
    correct: [0]
    explain: "A queue is FIFO, like a line at a shop."
  - q: "What does std::priority_queue return from top() by default?"
    kind: single
    options: ["The oldest element", "The largest element", "The smallest element"]
    correct: [1]
    explain: "It is a max-heap by default; use std::greater for a min-heap."
  - q: "How do you read the two parts of a std::pair p?"
    kind: single
    options: ["p[0] and p[1]", "p.first and p.second", "p.left and p.right"]
    correct: [1]
    explain: "Or unpack it with auto [a, b] = p;"
---
Vectors, maps and sets cover most needs, but some problems are about the **order** in which items are processed: undo the most recent action first, serve customers in arrival order, handle the most urgent task first. The standard library has containers designed for exactly these patterns, plus `std::pair` and `std::tuple` for bundling a few values together. This page introduces them and finishes with a guide to choosing a container.

## std::stack: last in, first out

A **stack** works like a pile of plates: you add (`push`) to the top and remove (`pop`) from the top, so the **last** item added is the **first** removed (LIFO):

```cpp
#include <iostream>
#include <stack>
#include <string>

int main() {
    std::stack<std::string> history;
    history.push("typed 'Hello'");
    history.push("made text bold");
    history.push("inserted image");

    while (!history.empty()) {
        std::cout << "undo: " << history.top() << "\n";
        history.pop();
    }
    return 0;
}
```

```text
undo: inserted image
undo: made text bold
undo: typed 'Hello'
```

- `push` adds to the top; `top` reads it; `pop` removes it (without returning it).
- Call `top` or `pop` only when the stack is not `empty`.

Undo systems, the call stack, and checking matching brackets all use stacks:

```cpp
#include <iostream>
#include <stack>
#include <string>

bool balanced(const std::string& text) {
    std::stack<char> open;
    for (char c : text) {
        if (c == '(' || c == '[' || c == '{') {
            open.push(c);
        } else if (c == ')' || c == ']' || c == '}') {
            if (open.empty()) return false;
            char o = open.top();
            open.pop();
            if ((c == ')' && o != '(') || (c == ']' && o != '[') || (c == '}' && o != '{')) return false;
        }
    }
    return open.empty();
}

int main() {
    for (std::string s : {"(a + b) * [c]", "{[()]}", "(a + b]", "((x)"}) {
        std::cout << s << " -> " << (balanced(s) ? "balanced" : "not balanced") << "\n";
    }
    return 0;
}
```

```text
(a + b) * [c] -> balanced
{[()]} -> balanced
(a + b] -> not balanced
((x) -> not balanced
```

## std::queue: first in, first out

A **queue** works like a line at a shop: items join at the back (`push`) and leave from the front (`pop`), in arrival order (FIFO):

```cpp
#include <iostream>
#include <queue>
#include <string>

int main() {
    std::queue<std::string> line;
    line.push("Amina");
    line.push("Bilal");
    line.push("Chen");
    std::cout << line.size() << " waiting, next is " << line.front() << "\n";
    while (!line.empty()) {
        std::cout << "serving " << line.front() << "\n";
        line.pop();
    }
    return 0;
}
```

```text
3 waiting, next is Amina
serving Amina
serving Bilal
serving Chen
```

Queues hold tasks waiting to be processed: print jobs, network messages, levels of a breadth-first search.

## std::deque: both ends

A **deque** (double-ended queue, pronounced "deck") allows fast adding and removing at **both** the front and the back, and also supports indexing like a vector:

```cpp
#include <deque>
#include <iostream>

int main() {
    std::deque<int> recent;
    for (int page = 1; page <= 6; page++) {
        recent.push_front(page);
        if (recent.size() > 3) {
            recent.pop_back();
        }
    }
    std::cout << "recently viewed:";
    for (int p : recent) std::cout << " " << p;
    std::cout << " (newest first, " << recent[0] << " at index 0)\n";
    return 0;
}
```

```text
recently viewed: 6 5 4 (newest first, 6 at index 0)
```

This keeps only the three most recently viewed pages: new pages go in at the front and the oldest fall off the back. (A vector would have to shift every element for `push_front`.)

## std::priority_queue: most important first

A **priority queue** always gives you the **largest** element first, whatever order things were added in. It is ideal for scheduling by priority:

```cpp
#include <iostream>
#include <queue>
#include <string>
#include <utility>
#include <vector>

int main() {
    std::priority_queue<std::pair<int, std::string>> tasks;
    tasks.push({2, "reply to emails"});
    tasks.push({5, "fix production bug"});
    tasks.push({1, "tidy desk"});
    tasks.push({3, "review pull request"});
    while (!tasks.empty()) {
        auto [priority, name] = tasks.top();
        std::cout << priority << ": " << name << "\n";
        tasks.pop();
    }

    std::priority_queue<int, std::vector<int>, std::greater<int>> smallest_first;
    for (int x : {7, 2, 9, 4}) smallest_first.push(x);
    std::cout << "smallest: " << smallest_first.top() << "\n";
    return 0;
}
```

```text
5: fix production bug
3: review pull request
2: reply to emails
1: tidy desk
smallest: 2
```

- Pairs compare by their first part, then the second, so the highest priority number comes out first.
- `std::greater<int>` turns it into a **min-heap** that gives the smallest first, used in shortest-path algorithms such as Dijkstra's.

## std::pair and std::tuple

A **pair** holds two values, possibly of different types; a **tuple** holds any fixed number:

```cpp
#include <iostream>
#include <string>
#include <tuple>
#include <utility>
#include <vector>

std::tuple<std::string, int, double> top_student() {
    return {"Amina", 19, 91.5};
}

int main() {
    std::pair<std::string, int> score = {"Bilal", 87};
    std::cout << score.first << " scored " << score.second << "\n";

    auto [name, age, average] = top_student();
    std::cout << name << " (" << age << ") averages " << average << "\n";

    std::vector<std::pair<std::string, int>> ranking = {{"Chen", 75}, {"Dara", 92}};
    for (const auto& [n, s] : ranking) std::cout << n << "=" << s << " ";
    std::cout << "\n";
    return 0;
}
```

```text
Bilal scored 87
Amina (19) averages 91.5
Chen=75 Dara=92 
```

Pairs and tuples are convenient for returning a few values or for map entries (each element of a `std::map` is a `std::pair<const Key, Value>`). For anything that lives longer or has meaning, a small **struct** with named fields is clearer than `.first`, `.second` or `std::get<2>`.

## Choosing a container

| You need | Use |
|---|---|
| A list of items, mostly added at the end, accessed by position | `std::vector` (the default choice) |
| A fixed number of items known at compile time | `std::array` |
| Lookups by key | `std::unordered_map` (or `std::map` for sorted keys) |
| Unique values, membership tests | `std::unordered_set` (or `std::set` for sorted) |
| Last in, first out | `std::stack` |
| First in, first out | `std::queue` |
| Fast insertion at both ends | `std::deque` |
| Always take the largest or smallest next | `std::priority_queue` |
| Two or three values together, briefly | `std::pair` / `std::tuple` |

When unsure, start with `std::vector`: it is fast, simple and cache-friendly. Measure before switching to something more specialised. (`std::list`, a linked list, exists too but is rarely faster than a vector in practice.)

## Common mistakes

- **Calling `top`, `front` or `pop` on an empty stack or queue.**
- **Expecting `pop` to return the element**: read it with `top` / `front` first.
- **Forgetting that `priority_queue` gives the largest first.**
- **Using pairs and tuples for long-lived data** where named struct fields would be clearer.
- **Choosing exotic containers** without a reason; vectors are usually fastest.

## Summary

- `std::stack` is last in, first out; `std::queue` is first in, first out.
- `std::deque` adds and removes quickly at both ends.
- `std::priority_queue` always yields the largest element (or the smallest with `std::greater`).
- `std::pair` and `std::tuple` bundle a few values; unpack them with structured bindings.
- Default to `std::vector`, and pick specialised containers for specific access patterns.

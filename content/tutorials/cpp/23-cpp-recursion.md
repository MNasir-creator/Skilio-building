---
title: Recursion
summary: Functions that call themselves - base cases and recursive cases, the call stack, factorials, sums, binary search, exploring nested structures, and when to prefer a loop.
chapter: Functions
minutes: 10
quiz:
  - q: "What is a base case?"
    kind: single
    options: ["The first line of a function", "The case where the function returns without calling itself", "The largest input"]
    correct: [1]
    explain: "Without a base case, recursion never stops."
  - q: "What happens if a recursive function never reaches its base case?"
    kind: single
    options: ["It returns 0", "It runs until the call stack overflows and the program crashes", "The compiler fixes it"]
    correct: [1]
    explain: "Each call uses stack memory; endless recursion exhausts it."
  - q: "What does `factorial(4)` compute with factorial(n) = n * factorial(n - 1) and factorial(0) = 1?"
    kind: single
    options: ["10", "24", "16"]
    correct: [1]
    explain: "4 x 3 x 2 x 1 = 24."
  - q: "Why is the naive recursive Fibonacci slow?"
    kind: single
    options: ["Recursion is always slow", "It recomputes the same values again and again", "It uses doubles"]
    correct: [1]
    explain: "Storing results (memoisation) or a loop fixes it."
---
A **recursive** function is one that calls **itself**. That sounds circular, but it is a natural way to solve problems that contain smaller copies of themselves: the size of a folder is the sizes of its files plus the sizes of its sub-folders; a sorted list can be searched by searching half of it. Each call works on a smaller piece until the piece is so small that the answer is obvious. This page explains how recursion works, how to write it safely, and when a loop is the better choice.

## Base case and recursive case

Every recursive function needs two parts:

- a **base case**: an input small enough to answer directly, without another call;
- a **recursive case**: the function calls itself on a **smaller** input and uses the result.

The classic example is the factorial, n! = n × (n − 1) × ... × 1, with 0! = 1:

```cpp
#include <iostream>

long long factorial(int n) {
    if (n <= 1) {
        return 1;                    // base case
    }
    return n * factorial(n - 1);     // recursive case
}

int main() {
    for (int n = 0; n <= 6; n++) {
        std::cout << n << "! = " << factorial(n) << "\n";
    }
    std::cout << "20! = " << factorial(20) << "\n";
    return 0;
}
```

```text
0! = 1
1! = 1
2! = 2
3! = 6
4! = 24
5! = 120
6! = 720
20! = 2432902008176640000
```

`factorial(4)` returns `4 * factorial(3)`, which needs `3 * factorial(2)`, which needs `2 * factorial(1)`, which is the base case: 1. The results then flow back: 2, 6, 24.

## The call stack

Each call gets its own copy of the parameters and local variables, stored in a **stack frame** on the **call stack**. Printing as calls start and finish makes the pattern visible:

```cpp
#include <iostream>
#include <string>

int sum_to(int n, int depth = 0) {
    std::string indent(depth * 2, ' ');
    std::cout << indent << "sum_to(" << n << ")\n";
    if (n == 0) {
        std::cout << indent << "-> 0\n";
        return 0;
    }
    int result = n + sum_to(n - 1, depth + 1);
    std::cout << indent << "-> " << result << "\n";
    return result;
}

int main() {
    sum_to(3);
    return 0;
}
```

```text
sum_to(3)
  sum_to(2)
    sum_to(1)
      sum_to(0)
      -> 0
    -> 1
  -> 3
-> 6
```

The calls go **down** to the base case, then the results come back **up**, each frame finishing its own addition.

## When recursion never stops

If the input never reaches the base case, the function keeps calling itself until the call stack runs out of memory: a **stack overflow**, which crashes the program. Two common causes:

- **No base case**, or a base case that can be skipped. `factorial(-3)` would never reach `n == 1` if the check were `n == 1` instead of `n <= 1`.
- **The input does not get smaller**, for example calling `f(n)` from inside `f(n)`.

Even correct recursion can overflow with very deep inputs (hundreds of thousands of levels), because each frame uses stack memory. That is one reason loops are preferred for simple repetition.

## Recursion on collections

Recursive thinking works well on ranges: handle one element, recurse on the rest. A **binary search** on a sorted vector halves the range each time:

```cpp
#include <iostream>
#include <vector>

int binary_search(const std::vector<int>& sorted, int target, int low, int high) {
    if (low > high) {
        return -1;                               // not found
    }
    int mid = low + (high - low) / 2;
    if (sorted[mid] == target) {
        return mid;
    }
    if (sorted[mid] < target) {
        return binary_search(sorted, target, mid + 1, high);
    }
    return binary_search(sorted, target, low, mid - 1);
}

int main() {
    std::vector<int> data = {3, 8, 15, 23, 42, 57, 64, 81, 99};
    int last = static_cast<int>(data.size()) - 1;
    std::cout << "42 at index " << binary_search(data, 42, 0, last) << "\n";
    std::cout << "50 at index " << binary_search(data, 50, 0, last) << "\n";
    return 0;
}
```

```text
42 at index 4
50 at index -1
```

Each call discards half the remaining elements, so a million sorted values need at most about 20 steps. (`low + (high - low) / 2` avoids overflow compared with `(low + high) / 2`.)

## Problems that are naturally recursive

### Nested structures

Recursion shines on data that contains smaller versions of itself, such as folders inside folders or comments with replies:

```cpp
#include <iostream>
#include <string>
#include <vector>

struct Folder {
    std::string name;
    int file_kb;
    std::vector<Folder> subfolders;
};

int total_size(const Folder& f) {
    int total = f.file_kb;
    for (const Folder& sub : f.subfolders) {
        total += total_size(sub);
    }
    return total;
}

void print_tree(const Folder& f, int depth = 0) {
    std::cout << std::string(depth * 2, ' ') << f.name << " (" << total_size(f) << " KB)\n";
    for (const Folder& sub : f.subfolders) {
        print_tree(sub, depth + 1);
    }
}

int main() {
    Folder root{"projects", 10, {
        {"website", 120, {{"images", 900, {}}, {"css", 40, {}}}},
        {"notes", 15, {}},
    }};
    print_tree(root);
    return 0;
}
```

```text
projects (1085 KB)
  website (1060 KB)
    images (900 KB)
    css (40 KB)
  notes (15 KB)
```

The base case is implicit: a folder with no subfolders makes no recursive calls. Writing this with loops alone would need an explicit stack, which is much harder to read.

### Generating combinations

Recursion also explores choices, for example every way to arrange some letters:

```cpp
#include <iostream>
#include <string>

void permutations(const std::string& chosen, const std::string& remaining) {
    if (remaining.empty()) {
        std::cout << chosen << " ";
        return;
    }
    for (std::size_t i = 0; i < remaining.size(); i++) {
        std::string rest = remaining.substr(0, i) + remaining.substr(i + 1);
        permutations(chosen + remaining[i], rest);
    }
}

int main() {
    permutations("", "abc");
    std::cout << "\n";
    return 0;
}
```

```text
abc acb bac bca cab cba 
```

This "choose, recurse, undo" pattern is called **backtracking**. It solves puzzles such as Sudoku and finding paths through a maze.

## The cost of repeated work

The Fibonacci sequence (0, 1, 1, 2, 3, 5, 8...) has a beautiful recursive definition, but the naive version recomputes the same values exponentially many times:

```cpp
#include <iostream>
#include <vector>

long long calls = 0;

long long fib_slow(int n) {
    calls++;
    if (n < 2) return n;
    return fib_slow(n - 1) + fib_slow(n - 2);
}

long long fib_memo(int n, std::vector<long long>& memo) {
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];
    memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo);
    return memo[n];
}

int main() {
    std::cout << "fib(25) = " << fib_slow(25) << " using " << calls << " calls\n";
    std::vector<long long> memo(91, -1);
    std::cout << "fib(90) = " << fib_memo(90, memo) << "\n";
    return 0;
}
```

```text
fib(25) = 75025 using 242785 calls
fib(90) = 2880067194370816120
```

Over 240,000 calls for `fib(25)`! **Memoisation** stores each answer the first time it is computed, so `fib_memo(90)` needs only about 90 calls. This idea is the heart of **dynamic programming**, a key technique in algorithm interviews.

## Recursion or a loop?

| Situation | Prefer |
|---|---|
| Simple repetition: sums, counting, factorials | a loop |
| Nested or tree-shaped data (folders, menus, expressions) | recursion |
| Divide and conquer (binary search, merge sort, quicksort) | recursion (or a careful loop) |
| Exploring choices (permutations, puzzles, paths) | recursion |
| Very deep inputs (hundreds of thousands of levels) | a loop with an explicit stack |

The same factorial with a loop is just as clear and uses no extra stack:

```cpp
#include <iostream>

long long factorial_loop(int n) {
    long long result = 1;
    for (int i = 2; i <= n; i++) result *= i;
    return result;
}

int main() {
    std::cout << factorial_loop(10) << "\n";
    return 0;
}
```

```text
3628800
```

## Common mistakes

- **No base case, or one that can be skipped.**
- **Not making the input smaller** in the recursive call.
- **Recomputing the same results** (use memoisation).
- **Using recursion for simple loops**, adding overhead and stack-overflow risk.
- **Copying large arguments in every call**: pass them by `const&`.

## Summary

- A recursive function calls itself on a smaller input until it reaches a base case.
- Each call has its own stack frame; results flow back up as calls finish.
- Missing or unreachable base cases cause stack overflows.
- Recursion suits nested data, divide-and-conquer and exploring choices; loops suit simple repetition.
- Memoisation stores results to avoid exponential repeated work.

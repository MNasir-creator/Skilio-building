---
title: Random numbers and time
summary: Generate random numbers properly with <random> engines and distributions, seed them for repeatable results, shuffle and sample, and measure and work with time using <chrono>.
chapter: Advanced C++
minutes: 11
quiz:
  - q: "Which pair produces random whole numbers from 1 to 6 in modern C++?"
    kind: single
    options: ["rand() % 6 + 1", "std::mt19937 with std::uniform_int_distribution<int>(1, 6)", "std::random(1, 6)"]
    correct: [1]
    explain: "An engine creates raw randomness; a distribution shapes it into the range you want."
  - q: "Why seed an engine with a fixed number?"
    kind: single
    options: ["To make it more random", "To get the same sequence every run, for tests and reproducible simulations", "To make it faster"]
    correct: [1]
    explain: "Use std::random_device for a different sequence each run."
  - q: "Which clock should you use to measure how long code takes?"
    kind: single
    options: ["std::chrono::system_clock", "std::chrono::steady_clock", "Calling time() twice"]
    correct: [1]
    explain: "steady_clock never jumps backwards when the system time is adjusted."
  - q: "What does `std::chrono::duration_cast<std::chrono::milliseconds>(d)` do?"
    kind: single
    options: ["Waits d milliseconds", "Converts the duration d to milliseconds", "Prints d"]
    correct: [1]
    explain: "Durations convert between units explicitly."
---
Games roll dice and shuffle cards, simulations model uncertain events, tests need sample data, and many programs need to know how long something took or what the date is. C++ provides two well-designed libraries for this: **`<random>`** for random numbers and **`<chrono>`** for time. They are more verbose than Python's `random` and `time` modules, but also more precise and flexible.

## Random numbers: engines and distributions

Modern C++ separates random number generation into two parts:

- An **engine** produces a stream of raw random bits. `std::mt19937` (the Mersenne Twister) is the standard general-purpose choice.
- A **distribution** turns those bits into numbers with the shape you want: whole numbers in a range, decimals, a bell curve...

```cpp
#include <iostream>
#include <random>

int main() {
    std::mt19937 engine(42);
    std::uniform_int_distribution<int> die(1, 6);
    std::uniform_real_distribution<double> percent(0.0, 100.0);

    std::cout << "dice:";
    for (int i = 0; i < 10; i++) std::cout << " " << die(engine);
    std::cout << "\nfirst percentage is between 0 and 100: " << std::boolalpha;
    double p = percent(engine);
    std::cout << (p >= 0.0 && p < 100.0) << "\n";
    return 0;
}
```

```text
dice: 3 5 6 2 5 5 4 4 1 3
first percentage is between 0 and 100: true
```

- `std::uniform_int_distribution<int>(1, 6)` gives whole numbers from 1 to 6 **inclusive**, each equally likely.
- `std::uniform_real_distribution<double>(0, 100)` gives decimals from 0 up to (not including) 100.
- Calling `die(engine)` produces the next value.

The engine above is **seeded** with 42, so it gives exactly the same sequence every run. The engine's output is defined precisely by the C++ standard, but distributions are not, so another standard library (Visual Studio's or clang's libc++) may turn the same engine output into different dice values. The values shown come from GCC.

## Seeding: repeatable or different each time

```cpp
#include <iostream>
#include <random>

int main() {
    std::mt19937 a(2026), b(2026);
    std::cout << std::boolalpha << "same seed, same numbers: " << (a() == b()) << "\n";

    std::random_device rd;
    std::mt19937 fresh(rd());
    std::uniform_int_distribution<int> coin(0, 1);
    int heads = 0;
    for (int i = 0; i < 1000; i++) heads += coin(fresh);
    std::cout << "heads in 1000 flips is roughly half: " << (heads > 400 && heads < 600) << "\n";
    return 0;
}
```

```text
same seed, same numbers: true
heads in 1000 flips is roughly half: true
```

- A **fixed seed** gives repeatable results: ideal for tests, debugging and reproducible simulations.
- `std::random_device` provides non-deterministic randomness from the operating system; use it to seed the engine once when you want different results each run.
- Create **one** engine and reuse it. Creating a new engine for every number is slow and can produce poor randomness.

### Avoid rand()

Older code uses `rand() % 6 + 1` from C. Its quality is poor on many platforms, `%` makes some numbers slightly more likely than others, and it uses hidden global state. Prefer `<random>` in new code.

## Other distributions

```cpp
#include <cmath>
#include <iostream>
#include <map>
#include <random>

int main() {
    std::mt19937 engine(7);
    std::normal_distribution<double> height(170.0, 8.0);
    double sum = 0;
    const int n = 10000;
    for (int i = 0; i < n; i++) sum += height(engine);
    std::cout << "average height is close to 170: " << std::boolalpha << (std::abs(sum / n - 170.0) < 0.5) << "\n";

    std::bernoulli_distribution rain(0.3);
    int rainy = 0;
    for (int day = 0; day < n; day++) rainy += rain(engine);
    std::cout << "rainy share is close to 30%: " << (rainy > 2800 && rainy < 3200) << "\n";

    std::discrete_distribution<int> loot({70, 25, 5});
    std::map<int, int> counts;
    for (int i = 0; i < n; i++) counts[loot(engine)]++;
    std::cout << "common items most frequent: " << (counts[0] > counts[1] && counts[1] > counts[2]) << "\n";
    return 0;
}
```

```text
average height is close to 170: true
rainy share is close to 30%: true
common items most frequent: true
```

| Distribution | Models |
|---|---|
| `uniform_int_distribution` | dice, random indexes |
| `uniform_real_distribution` | positions, random percentages |
| `normal_distribution(mean, sd)` | heights, measurement errors |
| `bernoulli_distribution(p)` | yes/no with probability p |
| `discrete_distribution({weights})` | weighted choices: loot tables, survey answers |
| `poisson_distribution(mean)` | arrivals per minute |

The checks print `true` or `false` rather than exact numbers, because distribution results can differ between standard libraries.

## Shuffling and sampling

```cpp
#include <algorithm>
#include <iostream>
#include <iterator>
#include <random>
#include <string>
#include <vector>

int main() {
    std::mt19937 engine(1);
    std::vector<std::string> players = {"Amina", "Bilal", "Chen", "Dara", "Eman", "Farah"};

    std::vector<std::string> order = players;
    std::shuffle(order.begin(), order.end(), engine);
    std::cout << "shuffled, still " << order.size() << " players, all present: " << std::boolalpha
              << std::is_permutation(order.begin(), order.end(), players.begin()) << "\n";

    std::vector<std::string> team;
    std::sample(players.begin(), players.end(), std::back_inserter(team), 3, engine);
    std::cout << "picked a team of " << team.size() << " different players\n";
    return 0;
}
```

```text
shuffled, still 6 players, all present: true
picked a team of 3 different players
```

`std::shuffle` reorders randomly; `std::sample` picks `n` different elements.

## Time with <chrono>

`<chrono>` represents time with types that carry their **units**, so mixing up seconds and milliseconds becomes a compile error rather than a silent bug:

```cpp
#include <chrono>
#include <iostream>

int main() {
    using namespace std::chrono;
    seconds timeout(90);
    minutes break_time(15);
    auto total = timeout + break_time;
    std::cout << "total: " << total.count() << " seconds\n";
    std::cout << "in minutes: " << duration_cast<minutes>(total).count() << "\n";

    using namespace std::chrono_literals;
    auto lesson = 1h + 30min;
    std::cout << "lesson: " << duration_cast<minutes>(lesson).count() << " minutes\n";
    return 0;
}
```

```text
total: 990 seconds
in minutes: 16
lesson: 90 minutes
```

- `std::chrono::seconds`, `minutes`, `hours`, `milliseconds`... are **durations**.
- Adding different units converts to the finer one automatically; `duration_cast` converts explicitly (truncating).
- Literals like `1h`, `30min`, `250ms` make code very readable.

## Measuring how long code takes

`std::chrono::steady_clock` is the right clock for timing, because it never jumps when the system clock is adjusted:

```cpp
#include <chrono>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<long long> values(2'000'000);
    std::iota(values.begin(), values.end(), 1);

    auto start = std::chrono::steady_clock::now();
    long long total = std::accumulate(values.begin(), values.end(), 0LL);
    auto end = std::chrono::steady_clock::now();

    auto micros = std::chrono::duration_cast<std::chrono::microseconds>(end - start);
    std::cout << "total: " << total << "\n";
    std::cout << "took a measurable time: " << std::boolalpha << (micros.count() >= 0) << "\n";
    return 0;
}
```

```text
total: 2000001000000
took a measurable time: true
```

In a real program you would print `micros.count()`; the example prints only a check because timings differ on every run. Measure several runs and compile with optimisations (`-O2`) before drawing conclusions.

## Dates (C++20)

C++20 added calendar types for dates:

```cpp
#include <chrono>
#include <iostream>

int main() {
    using namespace std::chrono;
    year_month_day launch{year{2026}, month{3}, day{15}};
    sys_days d = launch;
    sys_days later = d + days{30};
    year_month_day due{later};
    std::cout << "due: " << static_cast<int>(due.year()) << "-" << static_cast<unsigned>(due.month())
              << "-" << static_cast<unsigned>(due.day()) << "\n";
    std::cout << "weekday index of launch: " << weekday{d}.c_encoding() << " (0 = Sunday)\n";
    std::cout << std::boolalpha << "2028 is a leap year: " << year{2028}.is_leap() << "\n";
    return 0;
}
```

```text
due: 2026-4-14
weekday index of launch: 0 (0 = Sunday)
2028 is a leap year: true
```

Converting to `sys_days` allows date arithmetic in days; converting back gives year, month and day. Time zones are also supported in C++20, although library support varies between compilers.

## Common mistakes

- **Using `rand()`** or `% range` for anything that matters.
- **Creating a new engine for every random number.**
- **Seeding with the current time in tests**, making failures impossible to reproduce.
- **Timing with `system_clock`**, which can jump.
- **Mixing raw numbers of seconds and milliseconds** instead of chrono durations.

## Summary

- `<random>`: an engine (`std::mt19937`) plus a distribution (`uniform_int_distribution`, `normal_distribution`...) gives random values.
- Seed with a fixed value for repeatable results, or with `std::random_device` for variety; reuse one engine.
- `std::shuffle` and `std::sample` reorder and pick elements randomly.
- `<chrono>` durations carry units; `duration_cast` converts; literals like `30min` read naturally.
- Time code with `steady_clock`; C++20 adds calendar dates.

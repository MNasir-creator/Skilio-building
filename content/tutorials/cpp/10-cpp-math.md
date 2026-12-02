---
title: C++ maths
summary: Use the cmath library for powers, roots, rounding, absolute values, trigonometry and logarithms, find minimum and maximum values, and handle limits, overflow and floating-point comparisons.
chapter: Basics
minutes: 10
quiz:
  - q: "How do you calculate 2 to the power 10 in C++?"
    kind: single
    options: ["2 ^ 10", "std::pow(2, 10)", "2 ** 10"]
    correct: [1]
    explain: "^ is bitwise XOR in C++, not a power operator."
  - q: "Which header provides std::sqrt and std::pow?"
    kind: single
    options: ["<iostream>", "<cmath>", "<math>"]
    correct: [1]
    explain: "<cmath> holds the maths functions."
  - q: "What does `std::max(3, 8)` return?"
    kind: single
    options: ["3", "8", "true"]
    correct: [1]
    explain: "max returns the larger value; it lives in <algorithm>."
  - q: "Do the trigonometric functions use degrees or radians?"
    kind: single
    options: ["Degrees", "Radians"]
    correct: [1]
    explain: "Convert degrees with degrees * pi / 180."
---
Beyond the basic arithmetic operators, C++ provides a full library of mathematical functions in the **`<cmath>`** header: powers and roots, rounding, absolute values, trigonometry, logarithms and more. Together with `std::min`, `std::max` and the numeric limits from `<limits>`, they cover the maths needed for games, finance, science and everyday programs.

## Powers and roots

C++ has no power operator. Use `std::pow(base, exponent)`; `^` means something else entirely (bitwise XOR):

```cpp
#include <cmath>
#include <iostream>

int main() {
    std::cout << std::pow(2, 10) << "\n";
    std::cout << std::pow(1.05, 3) << "\n";
    std::cout << std::sqrt(144.0) << "\n";
    std::cout << std::cbrt(27.0) << "\n";
    int base = 2, exponent = 10;
    std::cout << (base ^ exponent) << "  <- not a power!\n";
    return 0;
}
```

```text
1024
1.15763
12
3
8  <- not a power!
```

`base ^ exponent` gave 8, not 1024. GCC even warns when it sees `2 ^ 10` written with plain numbers. `std::pow` works with doubles and returns a `double`. For small whole powers, plain multiplication (`x * x`) is simpler and exact.

### Distance between two points

`std::hypot` computes the length of the hypotenuse, √(x² + y²), without overflow problems:

```cpp
#include <cmath>
#include <iostream>

int main() {
    double x1 = 1, y1 = 2, x2 = 4, y2 = 6;
    double distance = std::hypot(x2 - x1, y2 - y1);
    std::cout << "distance: " << distance << "\n";
    return 0;
}
```

```text
distance: 5
```

## Absolute value, minimum and maximum

```cpp
#include <algorithm>
#include <cmath>
#include <iostream>

int main() {
    std::cout << std::abs(-7) << " " << std::abs(-2.5) << "\n";
    std::cout << std::min(3, 8) << " " << std::max(3, 8) << "\n";
    std::cout << std::min({4, 9, 1, 7}) << " " << std::max({4, 9, 1, 7}) << "\n";
    std::cout << std::clamp(120, 0, 100) << " " << std::clamp(-5, 0, 100) << "\n";
    return 0;
}
```

```text
7 2.5
3 8
1 9
100 0
```

- `std::abs` gives the distance from zero.
- `std::min` and `std::max` (from `<algorithm>`) compare two values, or a list in braces.
- `std::clamp(value, low, high)` keeps a value inside a range: useful for health bars, volume and percentages.

Both arguments of `std::min` and `std::max` must have the **same type**: `std::max(3, 2.5)` does not compile. Write `std::max(3.0, 2.5)` instead.

## Rounding

```cpp
#include <cmath>
#include <iostream>

int main() {
    double values[] = {2.3, 2.5, 2.7, -2.5};
    for (double v : values) {
        std::cout << v << ": round " << std::round(v) << ", floor " << std::floor(v)
                  << ", ceil " << std::ceil(v) << ", trunc " << std::trunc(v) << "\n";
    }
    return 0;
}
```

```text
2.3: round 2, floor 2, ceil 3, trunc 2
2.5: round 3, floor 2, ceil 3, trunc 2
2.7: round 3, floor 2, ceil 3, trunc 2
-2.5: round -3, floor -3, ceil -2, trunc -2
```

A useful pattern: the number of pages needed for 23 items at 10 per page is `ceil(23 / 10.0)` = 3. With integers only, write `(items + per_page - 1) / per_page`:

```cpp
#include <cmath>
#include <iostream>

int main() {
    int items = 23, per_page = 10;
    std::cout << std::ceil(items / static_cast<double>(per_page)) << "\n";
    std::cout << (items + per_page - 1) / per_page << "\n";
    return 0;
}
```

```text
3
3
```

## Trigonometry

Trigonometric functions use **radians**. Convert degrees by multiplying by π / 180:

```cpp
#include <cmath>
#include <iostream>
#include <numbers>

int main() {
    constexpr double pi = std::numbers::pi;
    double angles[] = {0, 30, 45, 90};
    for (double degrees : angles) {
        double r = degrees * pi / 180.0;
        std::cout << degrees << " deg: sin " << std::round(std::sin(r) * 1000) / 1000
                  << ", cos " << std::round(std::cos(r) * 1000) / 1000 << "\n";
    }
    std::cout << "atan2(1, 1) = " << std::atan2(1.0, 1.0) * 180 / pi << " degrees\n";
    return 0;
}
```

```text
0 deg: sin 0, cos 1
30 deg: sin 0.5, cos 0.866
45 deg: sin 0.707, cos 0.707
90 deg: sin 1, cos 0
atan2(1, 1) = 45 degrees
```

`std::atan2(y, x)` gives the angle of a point, a common need in games ("which way should the enemy face?"). The rounding to three decimals hides tiny errors such as `6.1e-17` instead of 0 for cos 90°.

## Exponentials and logarithms

```cpp
#include <cmath>
#include <iostream>

int main() {
    std::cout << std::exp(1.0) << "\n";
    std::cout << std::log(std::exp(2.0)) << "\n";
    std::cout << std::log10(1000.0) << "\n";
    std::cout << std::log2(1024.0) << "\n";
    double rate = 0.05;
    double years = std::log(2.0) / std::log(1 + rate);
    std::cout << "years to double at 5%: " << std::ceil(years) << "\n";
    return 0;
}
```

```text
2.71828
2
3
10
years to double at 5%: 15
```

`std::log` is the natural logarithm. The last calculation finds how many years an investment growing 5% a year needs to double.

## Compound interest: a worked example

```cpp
#include <cmath>
#include <iomanip>
#include <iostream>

int main() {
    const double principal = 1000.0;
    const double rate = 0.06;
    std::cout << std::fixed << std::setprecision(2);
    for (int year = 0; year <= 5; year++) {
        double balance = principal * std::pow(1 + rate, year);
        std::cout << "year " << year << ": " << balance << "\n";
    }
    return 0;
}
```

```text
year 0: 1000.00
year 1: 1060.00
year 2: 1123.60
year 3: 1191.02
year 4: 1262.48
year 5: 1338.23
```

## Limits of numeric types

`std::numeric_limits` from `<limits>` gives the range and precision of each type:

```cpp
#include <iostream>
#include <limits>

int main() {
    std::cout << "int max: " << std::numeric_limits<int>::max() << "\n";
    std::cout << "double max: " << std::numeric_limits<double>::max() << "\n";
    std::cout << "double epsilon: " << std::numeric_limits<double>::epsilon() << "\n";
    std::cout << "double digits: " << std::numeric_limits<double>::digits10 << "\n";
    return 0;
}
```

```text
int max: 2147483647
double max: 1.79769e+308
double epsilon: 2.22045e-16
double digits: 15
```

`epsilon` is the gap between 1.0 and the next representable double: a measure of the precision of `double`.

### Infinity and not-a-number

Floating-point maths does not crash on invalid operations; it produces special values:

```cpp
#include <cmath>
#include <iostream>
#include <limits>

int main() {
    double inf = std::numeric_limits<double>::infinity();
    double nan = std::numeric_limits<double>::quiet_NaN();
    std::cout << inf << " " << -inf << " " << nan << "\n";
    std::cout << std::boolalpha << std::isinf(inf) << " " << std::isnan(nan) << "\n";
    std::cout << (nan == nan) << "\n";
    return 0;
}
```

```text
inf -inf nan
true true
false
```

Operations such as `std::sqrt(-1.0)` or `0.0 / 0.0` also produce `nan` (some systems print it as `-nan`). `nan` is not even equal to itself, so test for it with `std::isnan`. (Dividing an **integer** by zero, unlike a double, is undefined behaviour and usually crashes the program.)

## Comparing floating-point numbers

Because of rounding, results that should be equal often differ in the last digits. Compare with a tolerance:

```cpp
#include <algorithm>
#include <cmath>
#include <iostream>

bool nearly_equal(double a, double b, double tolerance = 1e-9) {
    return std::abs(a - b) <= tolerance * std::max({1.0, std::abs(a), std::abs(b)});
}

int main() {
    double total = 0.0;
    for (int i = 0; i < 10; i++) {
        total += 0.1;
    }
    std::cout << std::boolalpha << (total == 1.0) << " " << nearly_equal(total, 1.0) << "\n";
    return 0;
}
```

```text
false true
```

Adding 0.1 ten times does not give exactly 1.0, but the values are equal within a relative tolerance.

## Integer maths helpers

C++ also has handy functions for whole numbers in `<numeric>`:

```cpp
#include <iostream>
#include <numeric>

int main() {
    std::cout << std::gcd(48, 18) << " " << std::lcm(4, 6) << "\n";
    std::cout << std::midpoint(10, 20) << "\n";
    return 0;
}
```

```text
6 12
15
```

`gcd` (greatest common divisor) simplifies fractions: 48/18 becomes 8/3. `midpoint` avoids overflow when averaging two large integers.

## Common mistakes

- **Using `^` as a power operator**: use `std::pow`.
- **Degrees in `sin` / `cos`**: convert to radians.
- **Forgetting `#include <cmath>`** or `<algorithm>` for `min`/`max`.
- **Mixing types in `std::max(3, 2.5)`**.
- **Comparing doubles with `==`**: use a tolerance.

## Summary

- `<cmath>` provides `pow`, `sqrt`, `cbrt`, `hypot`, `abs`, `round`, `floor`, `ceil`, `trunc`, trigonometry and logarithms.
- `std::min`, `std::max` and `std::clamp` (in `<algorithm>`) limit and compare values.
- Trigonometric functions use radians; `std::numbers::pi` helps convert.
- `<limits>` describes type ranges; floating-point maths produces `inf` and `nan` instead of crashing.
- Compare doubles with a tolerance; `<numeric>` adds `gcd`, `lcm` and `midpoint`.

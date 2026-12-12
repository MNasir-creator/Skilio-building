---
title: Operator overloading
summary: Give your own types natural operators - arithmetic, comparison with the spaceship operator, compound assignment, stream output with <<, indexing with [] and function-call objects - and know when not to.
chapter: Object-oriented programming
minutes: 11
quiz:
  - q: "What does overloading operator+ for a Money class allow?"
    kind: single
    options: ["Money values can be added with a + b", "Money values become ints", "Nothing"]
    correct: [0]
    explain: "The operator calls your function, so the syntax reads naturally."
  - q: "Why is operator<< for printing usually a non-member (friend) function?"
    kind: single
    options: ["It is faster", "The left operand is the stream, not your object", "Members cannot return references"]
    correct: [1]
    explain: "std::cout << obj calls operator<<(std::ostream&, const Obj&)."
  - q: "What does `auto operator<=>(const T&) const = default;` give you?"
    kind: single
    options: ["Only ==", "<, <=, > and >= generated from the members", "Addition"]
    correct: [1]
    explain: "Add bool operator==(const T&) const = default; for == and !=."
  - q: "What should operator+= return?"
    kind: single
    options: ["void", "A reference to *this", "A new object"]
    correct: [1]
    explain: "Returning *this allows chaining, matching built-in types."
---
Built-in types have natural operators: you add numbers with `+`, compare them with `<` and print them with `<<`. **Operator overloading** lets your own types use the same syntax. A `Money` type can be added with `+`, a `Vector2` can be multiplied by a number, a `Date` can be compared with `<`, and any of them can be printed with `std::cout <<`. Used well, it makes code read like the problem it solves. Used badly (a `+` that deletes files), it makes code baffling, so this page also covers the rules of good taste.

## Arithmetic operators

An overloaded operator is a function named `operator` followed by the symbol:

```cpp
#include <iostream>

struct Vector2 {
    double x = 0;
    double y = 0;
};

Vector2 operator+(const Vector2& a, const Vector2& b) {
    return {a.x + b.x, a.y + b.y};
}

Vector2 operator-(const Vector2& a, const Vector2& b) {
    return {a.x - b.x, a.y - b.y};
}

Vector2 operator*(const Vector2& v, double k) {
    return {v.x * k, v.y * k};
}

Vector2 operator*(double k, const Vector2& v) {
    return v * k;
}

int main() {
    Vector2 position{2, 3};
    Vector2 velocity{1, -0.5};
    Vector2 next = position + velocity * 2;
    Vector2 back = 0.5 * (next - position);
    std::cout << next.x << ", " << next.y << " | " << back.x << ", " << back.y << "\n";
    return 0;
}
```

```text
4, 2 | 1, -0.5
```

`position + velocity * 2` calls `operator*` and then `operator+`, following the usual precedence. Both `v * 2` and `2 * v` work because both versions are defined.

## Compound assignment and the canonical pattern

Operators like `+=` change the left operand and return a reference to it. A common, tidy pattern implements `+=` as a member and builds `+` from it:

```cpp
#include <iostream>

class Money {
public:
    explicit Money(long long cents = 0) : cents_(cents) {}

    Money& operator+=(const Money& other) {
        cents_ += other.cents_;
        return *this;
    }
    Money& operator-=(const Money& other) {
        cents_ -= other.cents_;
        return *this;
    }
    long long cents() const { return cents_; }

private:
    long long cents_;
};

Money operator+(Money a, const Money& b) { return a += b; }
Money operator-(Money a, const Money& b) { return a -= b; }

int main() {
    Money wallet(1050);
    wallet += Money(250);
    Money after_lunch = wallet - Money(899);
    std::cout << wallet.cents() << " " << after_lunch.cents() << "\n";
    return 0;
}
```

```text
1300 401
```

Storing money as whole cents avoids floating-point rounding errors, a real-world best practice.

## Printing with operator<<

To print an object with `std::cout <<`, overload `operator<<` for `std::ostream`. It takes the stream by reference, prints, and returns the stream so calls can be chained:

```cpp
#include <iomanip>
#include <iostream>

class Money {
public:
    explicit Money(long long cents = 0) : cents_(cents) {}
    friend std::ostream& operator<<(std::ostream& out, const Money& m) {
        long long abs_cents = m.cents_ < 0 ? -m.cents_ : m.cents_;
        if (m.cents_ < 0) out << "-";
        return out << "$" << abs_cents / 100 << "." << std::setw(2) << std::setfill('0') << abs_cents % 100
                   << std::setfill(' ');
    }
private:
    long long cents_;
};

int main() {
    std::cout << Money(1050) << " " << Money(7) << " " << Money(-1999) << "\n";
    return 0;
}
```

```text
$10.50 $0.07 -$19.99
```

It is a `friend` so it can read the private `cents_`, and a non-member because the stream, not the `Money`, is on the left of `<<`.

## Comparisons: == and the spaceship operator

C++20 makes comparisons easy. Defaulting `operator==` compares all members; defaulting `operator<=>` (the "three-way comparison" or spaceship operator) generates `<`, `<=`, `>` and `>=`:

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

struct Date {
    int year = 0;
    int month = 0;
    int day = 0;
    bool operator==(const Date&) const = default;
    auto operator<=>(const Date&) const = default;
};

int main() {
    std::vector<Date> dates = {{2026, 3, 15}, {2025, 12, 1}, {2026, 1, 20}};
    std::sort(dates.begin(), dates.end());
    for (const Date& d : dates) {
        std::cout << d.year << "-" << d.month << "-" << d.day << "\n";
    }
    std::cout << std::boolalpha << (dates[0] < dates[1]) << " " << (dates[0] == Date{2025, 12, 1}) << "\n";
    return 0;
}
```

```text
2025-12-1
2026-1-20
2026-3-15
true true
```

The members are compared in declaration order (year, then month, then day), which is exactly right for dates. Because `<` exists, `std::sort` works without a custom comparator.

When the default order is not what you want, write `operator<=>` or `operator<` yourself, comparing the members that matter.

## Indexing with operator[]

A class that holds a collection can offer `[]` for natural access. Provide both a non-const version (for changing) and a const version (for reading):

```cpp
#include <iostream>
#include <stdexcept>
#include <vector>

class Grid {
public:
    Grid(int rows, int cols) : cols_(cols), cells_(rows * cols, '.') {}
    char& operator()(int r, int c) { return cells_.at(r * cols_ + c); }
    char operator()(int r, int c) const { return cells_.at(r * cols_ + c); }
    char& operator[](std::size_t i) { return cells_.at(i); }
    int cols() const { return cols_; }
    std::size_t size() const { return cells_.size(); }
private:
    int cols_;
    std::vector<char> cells_;
};

int main() {
    Grid g(2, 4);
    g(0, 1) = 'X';
    g(1, 3) = 'O';
    g[4] = '#';
    for (std::size_t i = 0; i < g.size(); i++) {
        std::cout << g[i];
        if ((i + 1) % g.cols() == 0) std::cout << "\n";
    }
    return 0;
}
```

```text
.X..
#..O
```

`operator()` (the function-call operator) is used here for two-dimensional access, `g(r, c)`. (C++23 also allows `operator[]` with several arguments.)

## Function objects

A class with `operator()` can be **called** like a function. Such **function objects** (functors) can carry state, and before lambdas existed they were the standard way to customise algorithms:

```cpp
#include <algorithm>
#include <iostream>
#include <vector>

class InRange {
public:
    InRange(int low, int high) : low_(low), high_(high) {}
    bool operator()(int x) const { return x >= low_ && x <= high_; }
private:
    int low_, high_;
};

int main() {
    std::vector<int> ages = {12, 17, 25, 34, 45, 61, 70};
    InRange working_age(18, 65);
    std::cout << std::count_if(ages.begin(), ages.end(), working_age) << " of working age\n";
    std::cout << std::boolalpha << working_age(30) << "\n";
    return 0;
}
```

```text
4 of working age
true
```

A lambda is really a compiler-generated function object, which is why the two can be used interchangeably.

## Rules of good taste

- **Keep the usual meaning.** `+` should add or combine, `==` should test equality. Surprising operators make code unreadable.
- **Be consistent.** If you provide `+`, provide `+=`; if `==`, also `!=` (C++20 generates `!=` from `==` automatically).
- **Return the right thing.** Arithmetic operators return a new value; compound assignments return `*this` by reference; `<<` returns the stream.
- **Do not overload** `&&`, `||` or the comma operator: the overloads lose short-circuit evaluation and surprise readers.
- **Prefer non-member functions** for symmetric binary operators such as `+` and `==`, so conversions work on both sides.

## Common mistakes

- **Returning by value from `+=`** instead of a reference to `*this`.
- **Forgetting the const version** of `operator[]`, so it cannot be used on `const` objects.
- **Printing with a member `operator<<`**, which would require `obj << std::cout`.
- **Operators with unexpected meanings.**
- **Comparing floating-point members** with defaulted `==` and expecting tolerance.

## Summary

- `operatorX` functions let your types use built-in operator syntax.
- Implement `+=` as a member returning `*this`, and build `+` from it.
- Overload `operator<<` (usually a friend) to print objects with streams.
- `= default` for `operator==` and `operator<=>` generates all comparisons in C++20.
- `operator[]` and `operator()` give indexing and callable objects; keep every operator's meaning natural.

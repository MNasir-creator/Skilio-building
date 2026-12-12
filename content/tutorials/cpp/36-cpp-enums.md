---
title: Enumerations
summary: Name a fixed set of options with enum class, use them in switch statements, convert to and from numbers and text, choose the underlying type, and model states and bit flags.
chapter: Object-oriented programming
minutes: 9
quiz:
  - q: "Why prefer `enum class` over a plain `enum`?"
    kind: single
    options: ["It is faster", "Its names are scoped and it does not convert silently to int", "It can hold strings"]
    correct: [1]
    explain: "Color::Red cannot clash with another Red and cannot be compared with numbers by accident."
  - q: "How do you get the number behind `Color::Green` in an enum class?"
    kind: single
    options: ["Color::Green.value", "static_cast<int>(Color::Green)", "int(Color)"]
    correct: [1]
    explain: "Conversion to int must be explicit."
  - q: "What is the value of the first enumerator if none is given?"
    kind: single
    options: ["1", "0", "Undefined"]
    correct: [1]
    explain: "Values start at 0 and go up by 1 unless set."
  - q: "Why is an enum better than an int code like 0, 1, 2 for order status?"
    kind: single
    options: ["It uses less memory", "Names are readable and the compiler rejects invalid values", "Ints cannot be compared"]
    correct: [1]
    explain: "OrderStatus::Shipped explains itself; 7 does not."
---
Many values come from a small, fixed set of options: the days of the week, the status of an order (pending, paid, shipped, delivered), a traffic light colour, a difficulty level. You could use integers (`0` for pending, `1` for paid...) or strings, but integers are meaningless to readers and strings are easy to misspell. An **enumeration** defines a new type whose only values are the names you list. The compiler then catches typos and invalid values for you.

## enum class

```cpp
#include <iostream>

enum class OrderStatus { Pending, Paid, Shipped, Delivered, Cancelled };

int main() {
    OrderStatus status = OrderStatus::Paid;
    if (status == OrderStatus::Paid) {
        std::cout << "Ready to ship\n";
    }
    status = OrderStatus::Shipped;
    std::cout << std::boolalpha << (status == OrderStatus::Delivered) << "\n";
    return 0;
}
```

```text
Ready to ship
false
```

- `enum class OrderStatus { ... };` defines the type and its values (the **enumerators**).
- Values are written with the type name: `OrderStatus::Paid`. That avoids clashes: another enum can also have a `Pending`.
- A variable of type `OrderStatus` can only hold one of these values (unless you force a cast).

## enum class with switch

Enumerations and `switch` go together naturally. With warnings on, the compiler even reports cases you forgot to handle:

```cpp
#include <iostream>
#include <string>

enum class OrderStatus { Pending, Paid, Shipped, Delivered, Cancelled };

std::string describe(OrderStatus s) {
    switch (s) {
        case OrderStatus::Pending:   return "waiting for payment";
        case OrderStatus::Paid:      return "paid, preparing";
        case OrderStatus::Shipped:   return "on its way";
        case OrderStatus::Delivered: return "delivered";
        case OrderStatus::Cancelled: return "cancelled";
    }
    return "unknown";
}

int main() {
    for (OrderStatus s : {OrderStatus::Pending, OrderStatus::Shipped, OrderStatus::Cancelled}) {
        std::cout << describe(s) << "\n";
    }
    return 0;
}
```

```text
waiting for payment
on its way
cancelled
```

If you later add `OrderStatus::Refunded` and forget to update `describe`, `-Wall` warns: "enumeration value 'Refunded' not handled in switch". That is one of the biggest advantages of enums over integer codes. The final `return` covers invalid values forced in with casts.

## Underlying values

Each enumerator is stored as an integer. By default the first is 0 and each next one is one more, but you can set values yourself:

```cpp
#include <iostream>

enum class HttpStatus { Ok = 200, Created = 201, NotFound = 404, ServerError = 500 };
enum class Level { Low, Medium, High };

int main() {
    std::cout << static_cast<int>(HttpStatus::NotFound) << "\n";
    std::cout << static_cast<int>(Level::Low) << " " << static_cast<int>(Level::High) << "\n";
    HttpStatus s = static_cast<HttpStatus>(201);
    std::cout << std::boolalpha << (s == HttpStatus::Created) << "\n";
    return 0;
}
```

```text
404
0 2
true
```

An `enum class` never converts to or from `int` silently; you must use `static_cast`. This prevents mistakes like comparing a status with a random number. When converting **from** an integer (for example, data read from a file), check that the number is a valid value first.

### Choosing the underlying type

You can choose the integer type used for storage, which matters when saving many values or matching a file format:

```cpp
#include <cstdint>
#include <iostream>

enum class Direction : std::uint8_t { North, East, South, West };

int main() {
    std::cout << sizeof(Direction) << " byte\n";
    Direction d = Direction::South;
    auto next = static_cast<Direction>((static_cast<int>(d) + 1) % 4);
    std::cout << static_cast<int>(next) << " (West)\n";
    return 0;
}
```

```text
1 byte
3 (West)
```

Turning right is "next value, wrapping around after West", done with arithmetic on the underlying numbers.

## Converting enums to text

C++ has no built-in way to turn an enumerator into its name. The usual solutions are a `switch` (as in `describe` above) or a lookup array indexed by the value:

```cpp
#include <array>
#include <iostream>
#include <string_view>

enum class Weekday { Mon, Tue, Wed, Thu, Fri, Sat, Sun };

constexpr std::array<std::string_view, 7> weekday_names = {
    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"};

std::string_view name(Weekday d) {
    return weekday_names[static_cast<std::size_t>(d)];
}

bool is_weekend(Weekday d) {
    return d == Weekday::Sat || d == Weekday::Sun;
}

int main() {
    for (int i = 0; i < 7; i++) {
        auto d = static_cast<Weekday>(i);
        std::cout << name(d) << (is_weekend(d) ? " (weekend)" : "") << "\n";
    }
    return 0;
}
```

```text
Monday
Tuesday
Wednesday
Thursday
Friday
Saturday (weekend)
Sunday (weekend)
```

### Text to enum

Reading an option from a user or a file means converting back, with a fallback for unknown text:

```cpp
#include <iostream>
#include <optional>
#include <string>

enum class Difficulty { Easy, Normal, Hard };

std::optional<Difficulty> parse_difficulty(const std::string& text) {
    if (text == "easy") return Difficulty::Easy;
    if (text == "normal") return Difficulty::Normal;
    if (text == "hard") return Difficulty::Hard;
    return std::nullopt;
}

int main() {
    for (std::string input : {"hard", "medium"}) {
        if (auto d = parse_difficulty(input)) {
            std::cout << input << " -> level " << static_cast<int>(*d) << "\n";
        } else {
            std::cout << input << " -> unknown difficulty\n";
        }
    }
    return 0;
}
```

```text
hard -> level 2
medium -> unknown difficulty
```

`std::optional` holds either a value or nothing (the modern C++ page explains it).

## Enums inside classes: modelling state

Enums are ideal for an object's **state**, combined with methods that only allow valid changes. This is a small **state machine**:

```cpp
#include <iostream>
#include <string>

class Order {
public:
    enum class Status { Pending, Paid, Shipped, Cancelled };

    bool pay() { return move_to(Status::Paid, status_ == Status::Pending); }
    bool ship() { return move_to(Status::Shipped, status_ == Status::Paid); }
    bool cancel() { return move_to(Status::Cancelled, status_ != Status::Shipped); }
    Status status() const { return status_; }

private:
    bool move_to(Status next, bool allowed) {
        if (allowed) status_ = next;
        return allowed;
    }
    Status status_ = Status::Pending;
};

int main() {
    Order o;
    std::cout << std::boolalpha;
    std::cout << "ship before paying: " << o.ship() << "\n";
    std::cout << "pay: " << o.pay() << "\n";
    std::cout << "ship: " << o.ship() << "\n";
    std::cout << "cancel after shipping: " << o.cancel() << "\n";
    std::cout << "shipped: " << (o.status() == Order::Status::Shipped) << "\n";
    return 0;
}
```

```text
ship before paying: false
pay: true
ship: true
cancel after shipping: false
shipped: true
```

The order cannot be shipped before it is paid, or cancelled after shipping: the class enforces the business rules.

## Plain enums

Older code uses plain `enum` without `class`. Its names leak into the surrounding scope and convert silently to `int`:

```cpp
enum Color { Red, Green, Blue };   // Red, Green, Blue are now global names
int x = Green + 5;                 // compiles: Green silently becomes 1
```

That causes name clashes and bugs, so prefer `enum class` in new code. You will still see plain enums in C libraries and for **bit flags**, where combining values with `|` is the point.

## Common mistakes

- **Using integer or string codes** where an enum would be clearer and checked.
- **Forgetting a case in a switch**: keep warnings on.
- **Casting arbitrary integers to an enum** without validating them.
- **Plain `enum`** in new code, with leaking names and silent conversions.
- **Relying on underlying values** that may change if someone reorders the list; set explicit values when they are stored in files or databases.

## Summary

- `enum class Name { A, B, C };` defines a type with a fixed set of named values, used as `Name::A`.
- Enums pair well with `switch`; the compiler warns about unhandled values.
- Values start at 0 by default; set them explicitly and choose the underlying type when needed.
- Convert to and from integers with `static_cast`, and to text with a switch or lookup array.
- Enums model states cleanly; prefer `enum class` over plain `enum`.

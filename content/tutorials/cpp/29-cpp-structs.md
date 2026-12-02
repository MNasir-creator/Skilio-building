---
title: Structs - grouping data
summary: Define your own types with struct, create and initialise records, use designated initialisers, store structs in vectors, nest them, compare them and write functions that work with them.
chapter: Object-oriented programming
minutes: 10
quiz:
  - q: "What is a struct?"
    kind: single
    options: ["A loop", "A user-defined type that groups related values under one name", "A kind of pointer"]
    correct: [1]
    explain: "A struct bundles fields such as name, age and email into one record."
  - q: "How do you access the field `name` of a struct variable `p`?"
    kind: single
    options: ["p->name", "p.name", "p[name]"]
    correct: [1]
    explain: "Use . on objects and -> on pointers to objects."
  - q: "What does `Point p{};` give for two int fields?"
    kind: single
    options: ["Garbage values", "Both fields set to 0", "A compile error"]
    correct: [1]
    explain: "Empty braces value-initialise every field."
  - q: "What does `= default` do for operator== in C++20?"
    kind: single
    options: ["Disables comparison", "Lets the compiler write a field-by-field comparison", "Compares addresses"]
    correct: [1]
    explain: "bool operator==(const T&) const = default; compares all fields."
---
Real data comes in **records**: a student has a name, an age and a grade; a product has a name, a price and a stock count. Keeping these values in separate variables or parallel arrays quickly becomes messy. A **struct** lets you define your own type that groups related values, called **members** or **fields**, under one name. Structs are the first step toward object-oriented programming, which the following pages build on with classes.

## Defining and using a struct

```cpp
#include <iostream>
#include <string>

struct Student {
    std::string name;
    int age;
    double average;
};

int main() {
    Student s;
    s.name = "Amina";
    s.age = 19;
    s.average = 86.5;
    std::cout << s.name << " (" << s.age << ") has an average of " << s.average << "\n";

    Student t{"Bilal", 20, 74.0};
    std::cout << t.name << " has an average of " << t.average << "\n";
    return 0;
}
```

```text
Amina (19) has an average of 86.5
Bilal has an average of 74
```

- `struct Student { ... };` defines a new **type** (note the semicolon after the closing brace).
- `Student s;` creates a variable of that type, an **object**.
- The **dot** operator `.` accesses members: `s.name`.
- Brace initialisation `{"Bilal", 20, 74.0}` sets the members in the order they are declared.

## Default member values

Members can have default values, used when an object is created without them:

```cpp
#include <iostream>
#include <string>

struct Settings {
    std::string theme = "light";
    int font_size = 14;
    bool notifications = true;
};

int main() {
    Settings defaults;
    Settings custom{"dark", 18};
    std::cout << defaults.theme << " " << defaults.font_size << " " << defaults.notifications << "\n";
    std::cout << custom.theme << " " << custom.font_size << " " << custom.notifications << "\n";
    return 0;
}
```

```text
light 14 1
dark 18 1
```

Giving every member a default is a good habit: an object can never contain garbage. Without defaults, `Settings s;` would leave `int` and `bool` members uninitialised, while `Settings s{};` sets them to zero.

### Designated initialisers (C++20)

Naming the members you set makes initialisation self-explanatory and lets you skip some:

```cpp
#include <iostream>
#include <string>

struct Settings {
    std::string theme = "light";
    int font_size = 14;
    bool notifications = true;
};

int main() {
    Settings s{.theme = "dark", .notifications = false};
    std::cout << s.theme << " " << s.font_size << " " << std::boolalpha << s.notifications << "\n";
    return 0;
}
```

```text
dark 14 false
```

The names must appear in declaration order.

## Structs in vectors

A vector of structs replaces parallel arrays with a single, tidy collection of records:

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct Product {
    std::string name;
    double price;
    int stock;
};

int main() {
    std::vector<Product> catalogue = {
        {"Notebook", 4.50, 120},
        {"Pen", 0.80, 0},
        {"Backpack", 25.00, 12},
        {"Ruler", 1.20, 45},
    };

    double stock_value = 0;
    for (const Product& p : catalogue) {
        stock_value += p.price * p.stock;
        if (p.stock == 0) {
            std::cout << p.name << " is out of stock\n";
        }
    }
    std::cout << "stock value: " << stock_value << "\n";

    std::sort(catalogue.begin(), catalogue.end(),
              [](const Product& a, const Product& b) { return a.price > b.price; });
    std::cout << "most expensive: " << catalogue.front().name << "\n";
    return 0;
}
```

```text
Pen is out of stock
stock value: 894
most expensive: Backpack
```

Sorting keeps each product's fields together, something parallel arrays make painful.

## Functions and structs

Pass structs to functions by `const&` to read them and `&` to change them, and return them by value:

```cpp
#include <cmath>
#include <iostream>

struct Point {
    double x = 0;
    double y = 0;
};

double distance(const Point& a, const Point& b) {
    return std::hypot(b.x - a.x, b.y - a.y);
}

void move_by(Point& p, double dx, double dy) {
    p.x += dx;
    p.y += dy;
}

Point midpoint(const Point& a, const Point& b) {
    return {(a.x + b.x) / 2, (a.y + b.y) / 2};
}

int main() {
    Point home{0, 0};
    Point shop{6, 8};
    std::cout << "distance: " << distance(home, shop) << "\n";
    Point mid = midpoint(home, shop);
    std::cout << "midpoint: (" << mid.x << ", " << mid.y << ")\n";
    move_by(home, 1, 1);
    std::cout << "home moved to (" << home.x << ", " << home.y << ")\n";
    return 0;
}
```

```text
distance: 10
midpoint: (3, 4)
home moved to (1, 1)
```

## Member functions

A struct can also contain **functions** that work on its data. They are called **member functions** or **methods**:

```cpp
#include <iostream>
#include <string>

struct Rectangle {
    double width = 0;
    double height = 0;

    double area() const {
        return width * height;
    }

    bool is_square() const {
        return width == height;
    }

    void scale(double factor) {
        width *= factor;
        height *= factor;
    }
};

int main() {
    Rectangle r{3, 4};
    std::cout << r.area() << " " << std::boolalpha << r.is_square() << "\n";
    r.scale(2);
    std::cout << r.width << " x " << r.height << " = " << r.area() << "\n";
    return 0;
}
```

```text
12 false
6 x 8 = 48
```

Inside a member function, the fields are used directly by name. `const` after the parameter list promises the function does not change the object, so it can be called on `const` objects. This is the bridge to classes (next page).

## Nested structs

Members can themselves be structs, building richer records:

```cpp
#include <iostream>
#include <string>
#include <vector>

struct Address {
    std::string city;
    std::string country;
};

struct Customer {
    std::string name;
    Address address;
    std::vector<std::string> tags;
};

int main() {
    Customer c{"Chen", {"Lahore", "Pakistan"}, {"vip", "newsletter"}};
    std::cout << c.name << " lives in " << c.address.city << ", " << c.address.country << "\n";
    std::cout << "tags: " << c.tags.size() << ", first: " << c.tags[0] << "\n";
    return 0;
}
```

```text
Chen lives in Lahore, Pakistan
tags: 2, first: vip
```

## Comparing and unpacking structs

Structs are not comparable with `==` by default. C++20 can write the comparison for you with `= default`:

```cpp
#include <iostream>

struct Version {
    int major = 0;
    int minor = 0;
    int patch = 0;
    bool operator==(const Version&) const = default;
    auto operator<=>(const Version&) const = default;
};

int main() {
    Version installed{2, 4, 1};
    Version latest{2, 5, 0};
    std::cout << std::boolalpha;
    std::cout << (installed == latest) << " " << (installed < latest) << "\n";
    auto [major, minor, patch] = latest;
    std::cout << "latest is " << major << "." << minor << "." << patch << "\n";
    return 0;
}
```

```text
false true
latest is 2.5.0
```

- `operator==` compares all fields.
- `operator<=>` (the "spaceship operator") generates `<`, `<=`, `>` and `>=`, comparing fields in order, which suits version numbers perfectly.
- A structured binding unpacks the fields into variables.

## Common mistakes

- **Forgetting the semicolon** after the struct definition.
- **Uninitialised members**: give every member a default, or initialise with `{}`.
- **Initialising in the wrong order**: brace values follow declaration order.
- **Passing large structs by value** when `const&` would do.
- **Using `.` on a pointer**: use `->` for pointers (`p->name`).

## Summary

- A `struct` defines a type that groups related fields; access them with `.`.
- Initialise with braces in declaration order, or with C++20 designated initialisers; give members defaults.
- Vectors of structs replace parallel arrays; pass structs by `const&` and return them by value.
- Structs can have member functions; `const` methods do not change the object.
- `= default` comparisons and structured bindings make structs convenient value types.

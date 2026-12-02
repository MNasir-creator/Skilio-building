---
title: Encapsulation, static members and friends
summary: Protect a class's rules with private data and checked methods, design getters and setters sensibly, share data between objects with static members, and understand friends and mutable.
chapter: Object-oriented programming
minutes: 10
quiz:
  - q: "What is encapsulation?"
    kind: single
    options: ["Putting all code in one file", "Hiding an object's data and allowing changes only through methods that keep its rules", "Copying objects"]
    correct: [1]
    explain: "The class guards its own invariants."
  - q: "What is special about a static data member?"
    kind: single
    options: ["It cannot change", "It is shared by all objects of the class, not stored in each one", "It is private"]
    correct: [1]
    explain: "There is one copy for the whole class."
  - q: "How do you call a static member function `count` of class Shape?"
    kind: single
    options: ["Shape::count()", "Shape.count()", "count(Shape)"]
    correct: [0]
    explain: "Static members are reached through the class name with ::."
  - q: "What does declaring a function as a friend of a class allow?"
    kind: single
    options: ["The function can be called without arguments", "The function can access the class's private members", "The class inherits from the function"]
    correct: [1]
    explain: "Use friends sparingly, typically for operators such as <<."
---
**Encapsulation** means that an object keeps its data private and offers a set of public operations that always leave it in a valid state. You saw the basic mechanism, `private` data with `public` methods, on the classes page. This page looks at how to design those methods well, how to share information between all objects of a class with **static** members, and two specialised tools: **friends** and **mutable**.

## Invariants: the rules a class protects

An **invariant** is a rule about an object's data that must always be true. Encapsulation is how a class guarantees it. Consider a date range where the end must never come before the start:

```cpp
#include <iostream>
#include <stdexcept>

class DayRange {
public:
    DayRange(int first, int last) {
        set(first, last);
    }

    void set(int first, int last) {
        if (first > last) {
            throw std::invalid_argument("range must not end before it starts");
        }
        first_ = first;
        last_ = last;
    }

    void extend(int days) {
        if (days > 0) last_ += days;
    }

    int length() const { return last_ - first_ + 1; }
    int first() const { return first_; }
    int last() const { return last_; }

private:
    int first_ = 0;
    int last_ = 0;
};

int main() {
    DayRange holiday(10, 14);
    holiday.extend(3);
    std::cout << "days " << holiday.first() << "-" << holiday.last()
              << " (" << holiday.length() << " days)\n";
    try {
        holiday.set(20, 5);
    } catch (const std::invalid_argument& e) {
        std::cout << "rejected: " << e.what() << "\n";
    }
    std::cout << "still " << holiday.first() << "-" << holiday.last() << "\n";
    return 0;
}
```

```text
days 10-17 (8 days)
rejected: range must not end before it starts
still 10-17
```

The rejected change left the object untouched: `set` checks **before** changing anything. Because every path that modifies the data goes through such checks, `length()` never has to worry about negative ranges.

## Getters and setters: use them wisely

A **getter** returns a member's value; a **setter** changes it. Writing a getter and setter for every field, with no checks, defeats the purpose: it is just a struct with extra typing. Better guidelines:

- Provide getters for information users genuinely need.
- Provide setters only where a change makes sense, and **validate** inside them.
- Prefer methods named after **actions** (`deposit`, `extend`, `rename`) over generic setters, because they express what is allowed.

```cpp
#include <iostream>
#include <string>
#include <utility>

class UserProfile {
public:
    explicit UserProfile(std::string username) : username_(std::move(username)) {}

    const std::string& username() const { return username_; }   // read-only: no setter

    bool set_age(int age) {                                      // validated setter
        if (age < 13 || age > 120) return false;
        age_ = age;
        return true;
    }
    int age() const { return age_; }

private:
    std::string username_;
    int age_ = 0;
};

int main() {
    UserProfile u("amina_k");
    std::cout << std::boolalpha;
    std::cout << u.set_age(250) << " " << u.set_age(19) << "\n";
    std::cout << u.username() << " is " << u.age() << "\n";
    return 0;
}
```

```text
false true
amina_k is 19
```

The username can be read but never changed after creation; the age can only take reasonable values.

## Static members: shared by all objects

A **static** data member belongs to the **class**, not to any one object: there is a single copy shared by all objects. A **static** member function can be called without any object, through the class name:

```cpp
#include <iostream>
#include <string>

class Order {
public:
    explicit Order(double total) : id_(next_id_++), total_(total) {
        count_++;
    }
    ~Order() {
        count_--;
    }
    int id() const { return id_; }
    double total() const { return total_; }
    static int open_orders() { return count_; }

private:
    inline static int next_id_ = 1001;
    inline static int count_ = 0;
    int id_;
    double total_;
};

int main() {
    Order a(25.0);
    Order b(40.0);
    std::cout << "orders " << a.id() << " and " << b.id() << ", open: " << Order::open_orders() << "\n";
    {
        Order c(10.0);
        std::cout << "order " << c.id() << " created, open: " << Order::open_orders() << "\n";
    }
    std::cout << "after c is gone, open: " << Order::open_orders() << "\n";
    return 0;
}
```

```text
orders 1001 and 1002, open: 2
order 1003 created, open: 3
after c is gone, open: 2
```

- `inline static int next_id_ = 1001;` declares and initialises a shared counter inside the class (C++17).
- Each new order takes the next ID, so IDs are unique across all objects.
- `Order::open_orders()` is called on the class itself. A static function has no `this` and cannot use ordinary (non-static) members.

Static members are also used for class-wide constants (`static constexpr int MAX_ITEMS = 50;`) and for **factory functions** that create objects in different ways, such as `Temperature::from_fahrenheit(212)`.

### Static factory functions

```cpp
#include <iostream>

class Temperature {
public:
    static Temperature from_celsius(double c) { return Temperature(c); }
    static Temperature from_fahrenheit(double f) { return Temperature((f - 32) * 5 / 9); }
    double celsius() const { return celsius_; }
private:
    explicit Temperature(double c) : celsius_(c) {}
    double celsius_;
};

int main() {
    auto boiling = Temperature::from_fahrenheit(212);
    auto room = Temperature::from_celsius(21);
    std::cout << boiling.celsius() << " " << room.celsius() << "\n";
    return 0;
}
```

```text
100 21
```

The constructor is private, so the only way to create a `Temperature` is through the clearly named factories: no one can accidentally pass Fahrenheit where Celsius is expected.

## Friends

A **friend** function or class can access the private members of the class that declares it. The most common use is the output operator `<<`, which cannot be a member function because the stream comes first:

```cpp
#include <iostream>

class Fraction {
public:
    Fraction(int num, int den) : num_(num), den_(den) {}
    friend std::ostream& operator<<(std::ostream& out, const Fraction& f) {
        return out << f.num_ << "/" << f.den_;
    }
private:
    int num_;
    int den_;
};

int main() {
    Fraction half(1, 2);
    Fraction third(1, 3);
    std::cout << half << " and " << third << "\n";
    return 0;
}
```

```text
1/2 and 1/3
```

Friendship breaks encapsulation a little, so use it only for functions that are logically part of the class's interface, like this operator. The operator overloading page explains `operator<<` in detail.

## mutable: changeable in const methods

Occasionally a `const` method needs to update an internal detail that is invisible to users, such as a cache or a usage counter. Marking that member `mutable` allows it:

```cpp
#include <iostream>
#include <string>
#include <utility>

class Article {
public:
    explicit Article(std::string text) : text_(std::move(text)) {}
    std::size_t word_count() const {
        if (cached_count_ == 0) {
            bool in_word = false;
            for (char c : text_) {
                if (c != ' ' && !in_word) cached_count_++;
                in_word = (c != ' ');
            }
        }
        return cached_count_;
    }
private:
    std::string text_;
    mutable std::size_t cached_count_ = 0;
};

int main() {
    const Article a("C++ gives you control over memory and speed");
    std::cout << a.word_count() << " words\n";
    std::cout << a.word_count() << " words (from the cache)\n";
    return 0;
}
```

```text
8 words
8 words (from the cache)
```

From the outside, `word_count()` still behaves as a read-only query; the cache is an implementation detail. Use `mutable` rarely and only for such purposes.

## Common mistakes

- **Public data members** in classes that have rules.
- **Setters without validation**, which let invalid states in.
- **Changing data before checking** whether the change is valid.
- **Static data used as hidden global state** that many objects modify unpredictably.
- **Overusing `friend`**, which spreads knowledge of private details.

## Summary

- Encapsulation keeps data private and changes it only through methods that preserve the class's invariants.
- Provide meaningful, validated operations rather than a getter and setter for every field.
- Static members belong to the class: shared counters, constants and factory functions, reached with `ClassName::`.
- Friends may access private members; use them mainly for operators like `<<`.
- `mutable` members can change inside `const` methods, for caches and similar details.

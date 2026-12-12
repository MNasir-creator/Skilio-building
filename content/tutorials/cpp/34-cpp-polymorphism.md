---
title: Polymorphism and virtual functions
summary: Treat different derived classes through one base interface, virtual functions and override, abstract classes with pure virtual functions, virtual destructors, storing mixed objects with unique_ptr, and final.
chapter: Object-oriented programming
minutes: 12
quiz:
  - q: "What does `virtual` on a base class function allow?"
    kind: single
    options: ["Faster calls", "Calls through a base reference or pointer to run the derived class's version", "Hiding the function"]
    correct: [1]
    explain: "That run-time choice is polymorphism."
  - q: "What is a pure virtual function, such as `virtual double area() const = 0;`?"
    kind: single
    options: ["A function that returns 0", "A function with no body that derived classes must override", "A static function"]
    correct: [1]
    explain: "A class with one is abstract and cannot be instantiated."
  - q: "Why does a polymorphic base class need a virtual destructor?"
    kind: single
    options: ["It does not", "So deleting a derived object through a base pointer runs the derived destructor too", "To make it abstract"]
    correct: [1]
    explain: "Without it, only the base destructor runs: undefined behaviour."
  - q: "What does `override` do?"
    kind: single
    options: ["Makes the function faster", "Asks the compiler to check that the function really overrides a virtual base function", "Hides the base class"]
    correct: [1]
    explain: "A typo in the name or signature then becomes a compile error instead of a silent bug."
  - q: "How do you store circles and squares together in one container?"
    kind: single
    options: ["std::vector<Shape>", "std::vector<std::unique_ptr<Shape>>", "Two separate vectors only"]
    correct: [1]
    explain: "Storing Shape by value would slice off the derived parts."
---
**Polymorphism** ("many forms") means writing code against a general interface and letting each specific type supply its own behaviour. A drawing program can loop over a list of shapes and call `draw()` on each one, and every circle, square and triangle draws itself correctly. A payment system can call `pay()` on any payment method, whether card, wallet or bank transfer. New kinds can be added later **without changing** the code that uses them. In C++, this works through **virtual functions** and base class references or pointers.

## The problem without virtual

When a derived class redefines a function that is **not** virtual, calls through a base reference still run the base version:

```cpp
#include <iostream>

class Shape {
public:
    double area() const { return 0; }
};

class Square : public Shape {
public:
    explicit Square(double side) : side_(side) {}
    double area() const { return side_ * side_; }
private:
    double side_;
};

void report(const Shape& s) {
    std::cout << "area: " << s.area() << "\n";
}

int main() {
    Square sq(3);
    std::cout << "direct: " << sq.area() << "\n";
    report(sq);
    return 0;
}
```

```text
direct: 9
area: 0
```

`report` only knows it has a `Shape`, so it calls `Shape::area()` and prints 0. The decision was made at **compile time** from the declared type.

## virtual functions

Marking the base function `virtual` changes the rule: the call is decided at **run time** from the object's **actual** type:

```cpp
#include <iostream>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const { return 0; }
};

class Square : public Shape {
public:
    explicit Square(double side) : side_(side) {}
    double area() const override { return side_ * side_; }
private:
    double side_;
};

void report(const Shape& s) {
    std::cout << "area: " << s.area() << "\n";
}

int main() {
    Square sq(3);
    report(sq);
    return 0;
}
```

```text
area: 9
```

- `virtual` in the base class enables run-time dispatch.
- `override` in the derived class asks the compiler to check that this really overrides a virtual function. If you misspell the name or change a parameter type, you get a compile error instead of a silent new function.
- Polymorphism only works through **references or pointers** to the base class.

## Abstract classes and pure virtual functions

Often the base class has no sensible default: what is the area of a "shape" in general? A **pure virtual** function (`= 0`) has no body and **must** be overridden. A class with at least one pure virtual function is **abstract**: you cannot create objects of it, only of derived classes that implement everything:

```cpp
#include <iostream>
#include <memory>
#include <numbers>
#include <string>
#include <vector>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
    virtual std::string name() const = 0;
};

class Circle : public Shape {
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return std::numbers::pi * r_ * r_; }
    std::string name() const override { return "circle"; }
private:
    double r_;
};

class Rectangle : public Shape {
public:
    Rectangle(double w, double h) : w_(w), h_(h) {}
    double area() const override { return w_ * h_; }
    std::string name() const override { return "rectangle"; }
private:
    double w_, h_;
};

int main() {
    std::vector<std::unique_ptr<Shape>> shapes;
    shapes.push_back(std::make_unique<Circle>(1.0));
    shapes.push_back(std::make_unique<Rectangle>(3.0, 4.0));
    shapes.push_back(std::make_unique<Circle>(2.0));

    double total = 0;
    for (const auto& s : shapes) {
        std::cout << s->name() << ": " << s->area() << "\n";
        total += s->area();
    }
    std::cout << "total area: " << total << "\n";
    return 0;
}
```

```text
circle: 3.14159
rectangle: 12
circle: 12.5664
total area: 27.708
```

This is the central polymorphism pattern in C++:

- An abstract base class defines the **interface**.
- Each derived class implements it.
- A `std::vector<std::unique_ptr<Base>>` holds objects of different derived types, and the loop calls the right version for each.

Adding a `Triangle` later needs no change to the loop.

## Why not std::vector<Shape>?

Storing derived objects **by value** in a base-type variable **slices** them: only the base part is copied, and the derived data and behaviour are lost. That is why polymorphic objects live behind pointers (usually `unique_ptr`) or references. Abstract classes make the mistake impossible, since `std::vector<Shape>` cannot even be created when `Shape` is abstract.

## Virtual destructors

When a derived object is deleted **through a base pointer** (exactly what `unique_ptr<Shape>` does), the base class destructor must be `virtual`. Otherwise only the base part is destroyed, which is undefined behaviour and typically leaks the derived part's resources:

```cpp
#include <iostream>
#include <memory>

class Base {
public:
    virtual ~Base() { std::cout << "~Base\n"; }
};

class Derived : public Base {
public:
    ~Derived() override { std::cout << "~Derived\n"; }
};

int main() {
    std::unique_ptr<Base> p = std::make_unique<Derived>();
    p.reset();
    std::cout << "done\n";
    return 0;
}
```

```text
~Derived
~Base
done
```

Rule: **any class with a virtual function should have a virtual destructor.** `virtual ~Base() = default;` costs nothing extra once the class is already polymorphic.

## Interfaces: separating what from how

An abstract class with only pure virtual functions acts as an **interface**: a contract that unrelated classes can fulfil. Code depending on the interface does not care which implementation it gets, which makes testing and swapping implementations easy:

```cpp
#include <iostream>
#include <memory>
#include <string>
#include <vector>

class PaymentMethod {
public:
    virtual ~PaymentMethod() = default;
    virtual bool pay(double amount) = 0;
    virtual std::string label() const = 0;
};

class Card : public PaymentMethod {
public:
    explicit Card(double limit) : limit_(limit) {}
    bool pay(double amount) override {
        if (amount > limit_) return false;
        limit_ -= amount;
        return true;
    }
    std::string label() const override { return "card"; }
private:
    double limit_;
};

class Wallet : public PaymentMethod {
public:
    explicit Wallet(double balance) : balance_(balance) {}
    bool pay(double amount) override {
        if (amount > balance_) return false;
        balance_ -= amount;
        return true;
    }
    std::string label() const override { return "wallet"; }
private:
    double balance_;
};

bool checkout(PaymentMethod& method, double amount) {
    bool ok = method.pay(amount);
    std::cout << "paying " << amount << " by " << method.label() << ": " << (ok ? "ok" : "declined") << "\n";
    return ok;
}

int main() {
    Card card(100);
    Wallet wallet(30);
    checkout(card, 80);
    checkout(card, 50);
    checkout(wallet, 25);
    return 0;
}
```

```text
paying 80 by card: ok
paying 50 by card: declined
paying 25 by wallet: ok
```

`checkout` works with any payment method, including ones written years later.

## final

`final` stops further overriding or inheritance, which documents a design decision and can help the compiler optimise:

```cpp
class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

class Square final : public Shape {     // nothing can derive from Square
public:
    double area() const override { return 1.0; }
};
```

## The cost of virtual functions

A virtual call goes through a small table of function pointers (the **vtable**), which is slightly slower than a normal call and prevents some optimisations. For most programs this is negligible. In very hot loops (millions of calls per frame in a game engine), developers sometimes use templates or `std::variant` (modern C++ page) instead.

## Common mistakes

- **Forgetting `virtual`** in the base class, so base versions run.
- **Forgetting `override`**, so typos create new functions silently.
- **No virtual destructor** in a polymorphic base class.
- **Storing derived objects by value** in base-type variables or containers (slicing).
- **Calling virtual functions from constructors**, which runs the base version because the derived part does not exist yet.

## Summary

- A `virtual` function is chosen at run time from the object's real type, through base references or pointers.
- Mark overrides with `override`; mark polymorphic base destructors `virtual`.
- Pure virtual functions (`= 0`) make a class abstract; derived classes must implement them.
- Store mixed derived objects as `std::vector<std::unique_ptr<Base>>`, never by value.
- Interfaces let code work with any implementation; `final` prevents further overriding.

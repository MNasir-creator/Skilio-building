---
title: Inheritance
summary: Build new classes from existing ones, call base constructors, use protected members, override behaviour, understand construction order, and decide between inheritance and composition.
chapter: Object-oriented programming
minutes: 11
quiz:
  - q: "In `class Dog : public Animal`, what is Animal?"
    kind: single
    options: ["The derived class", "The base class", "A member"]
    correct: [1]
    explain: "Dog derives from (inherits from) the base class Animal."
  - q: "Which access level lets derived classes, but not outside code, use a member?"
    kind: single
    options: ["public", "protected", "private"]
    correct: [1]
    explain: "protected members are visible to derived classes only."
  - q: "When a Dog object is created, which constructor runs first?"
    kind: single
    options: ["Dog's", "Animal's (the base class)"]
    correct: [1]
    explain: "The base part is built first; destruction happens in reverse."
  - q: "What does 'prefer composition over inheritance' mean?"
    kind: single
    options: ["Never use inheritance", "If B merely uses an A, give B an A member rather than deriving from A", "Use more templates"]
    correct: [1]
    explain: "Inherit for genuine 'is a' relationships; contain for 'has a'."
---
Many things in a program are specialised versions of something more general: a savings account is a bank account with interest; a manager is an employee with a team; a button is a widget that can be clicked. **Inheritance** lets you define a new class (the **derived** class) based on an existing one (the **base** class). The derived class automatically gets the base class's members and can add new ones or change behaviour. Inheritance is also the foundation of **polymorphism**, covered on the next page.

## A first example

```cpp
#include <iostream>
#include <string>
#include <utility>

class Employee {
public:
    Employee(std::string name, double salary) : name_(std::move(name)), salary_(salary) {}
    const std::string& name() const { return name_; }
    double salary() const { return salary_; }
    void give_raise(double percent) { salary_ *= 1 + percent / 100; }
private:
    std::string name_;
    double salary_;
};

class Manager : public Employee {
public:
    Manager(std::string name, double salary, int team_size)
        : Employee(std::move(name), salary), team_size_(team_size) {}
    int team_size() const { return team_size_; }
private:
    int team_size_;
};

int main() {
    Manager m("Amina", 5000, 6);
    m.give_raise(10);
    std::cout << m.name() << " earns " << m.salary() << " and leads " << m.team_size() << " people\n";
    return 0;
}
```

```text
Amina earns 5500 and leads 6 people
```

- `class Manager : public Employee` declares that `Manager` **is an** `Employee`. Everything public in `Employee` stays public in `Manager`.
- `Manager` gets `name()`, `salary()` and `give_raise()` for free, and adds `team_size()`.
- The `Manager` constructor must construct its `Employee` part by calling the base constructor in its initialiser list: `: Employee(std::move(name), salary)`.

Always use `public` inheritance for "is a" relationships. (`private` and `protected` inheritance exist but are rarely needed.)

## The "is a" test

Inheritance should model a genuine **"is a"** relationship: a manager **is an** employee, so anywhere an employee is expected, a manager should work. A function taking `const Employee&` accepts a `Manager`:

```cpp
#include <iostream>
#include <string>
#include <utility>

class Employee {
public:
    Employee(std::string name, double salary) : name_(std::move(name)), salary_(salary) {}
    const std::string& name() const { return name_; }
    double salary() const { return salary_; }
private:
    std::string name_;
    double salary_;
};

class Manager : public Employee {
public:
    Manager(std::string name, double salary, int team)
        : Employee(std::move(name), salary), team_(team) {}
private:
    int team_;
};

void print_payslip(const Employee& e) {
    std::cout << "Payslip for " << e.name() << ": " << e.salary() << "\n";
}

int main() {
    Employee dev("Bilal", 4200);
    Manager lead("Chen", 6100, 4);
    print_payslip(dev);
    print_payslip(lead);
    return 0;
}
```

```text
Payslip for Bilal: 4200
Payslip for Chen: 6100
```

## protected members

Private members of the base class are **not** accessible in the derived class, even though they are part of every derived object. `protected` members are visible to derived classes but still hidden from outside code:

```cpp
#include <iostream>

class Account {
public:
    explicit Account(double balance) : balance_(balance) {}
    double balance() const { return balance_; }
protected:
    void add(double amount) { balance_ += amount; }
private:
    double balance_;
};

class SavingsAccount : public Account {
public:
    SavingsAccount(double balance, double rate) : Account(balance), rate_(rate) {}
    void apply_interest() {
        add(balance() * rate_);        // allowed: add is protected
        // balance_ += 1;              // error: balance_ is private in Account
    }
private:
    double rate_;
};

int main() {
    SavingsAccount s(1000, 0.05);
    s.apply_interest();
    std::cout << s.balance() << "\n";
    // s.add(500);                     // error: add is protected
    return 0;
}
```

```text
1050
```

Keeping data `private` and offering a few `protected` helper functions keeps the base class in control of its own rules, even for derived classes.

## Overriding behaviour

A derived class can provide its own version of a base class function. For this to work correctly through base references and pointers, the base function must be `virtual` and the derived one marked `override`:

```cpp
#include <iostream>
#include <string>

class Notification {
public:
    virtual ~Notification() = default;
    virtual std::string channel() const { return "generic"; }
    void send(const std::string& text) const {
        std::cout << "[" << channel() << "] " << text << "\n";
    }
};

class EmailNotification : public Notification {
public:
    std::string channel() const override { return "email"; }
};

class SmsNotification : public Notification {
public:
    std::string channel() const override { return "sms"; }
};

int main() {
    EmailNotification email;
    SmsNotification sms;
    email.send("Your report is ready");
    sms.send("Code: 4821");
    return 0;
}
```

```text
[email] Your report is ready
[sms] Code: 4821
```

`send` is written once in the base class, but it calls `channel()`, which each derived class provides. The next page explains `virtual` and `override` fully.

### Calling the base version

An overriding function can still call the base class's version with `Base::function()`:

```cpp
#include <iostream>
#include <string>

class Animal {
public:
    virtual ~Animal() = default;
    virtual std::string describe() const { return "an animal"; }
};

class Dog : public Animal {
public:
    std::string describe() const override {
        return Animal::describe() + " that barks";
    }
};

int main() {
    Dog d;
    std::cout << "This is " << d.describe() << "\n";
    return 0;
}
```

```text
This is an animal that barks
```

## Construction and destruction order

A derived object contains a base part. The base part is **constructed first** and **destroyed last**:

```cpp
#include <iostream>

class Base {
public:
    Base() { std::cout << "Base constructed\n"; }
    virtual ~Base() { std::cout << "Base destroyed\n"; }
};

class Derived : public Base {
public:
    Derived() { std::cout << "Derived constructed\n"; }
    ~Derived() override { std::cout << "Derived destroyed\n"; }
};

int main() {
    Derived d;
    std::cout << "using d\n";
    return 0;
}
```

```text
Base constructed
Derived constructed
using d
Derived destroyed
Base destroyed
```

This makes sense: the derived constructor may rely on the base part being ready, and the derived destructor may still use it.

## Composition: "has a"

Not every relationship is "is a". A car **has an** engine; it is not an engine. Model "has a" relationships with a **member** instead of inheritance. This is called **composition**:

```cpp
#include <iostream>
#include <string>
#include <utility>

class Engine {
public:
    explicit Engine(int horsepower) : hp_(horsepower) {}
    void start() const { std::cout << "Engine (" << hp_ << " hp) started\n"; }
private:
    int hp_;
};

class Car {
public:
    Car(std::string model, int hp) : model_(std::move(model)), engine_(hp) {}
    void drive() const {
        engine_.start();
        std::cout << model_ << " is driving\n";
    }
private:
    std::string model_;
    Engine engine_;
};

int main() {
    Car c("Hatchback", 110);
    c.drive();
    return 0;
}
```

```text
Engine (110 hp) started
Hatchback is driving
```

A useful rule of thumb is **"prefer composition over inheritance"**. Composition keeps classes loosely connected and easy to change. Use inheritance when a derived class truly is a special kind of its base, and especially when you need polymorphism.

## Common mistakes

- **Inheriting for code reuse alone**, when composition fits ("a Stack is a vector" is wrong; a stack *has* a vector).
- **Forgetting to call the base constructor** when the base has no default constructor.
- **Expecting private base members to be accessible** in the derived class.
- **Overriding without `virtual` and `override`**, so the wrong version runs through base references.
- **Deep inheritance hierarchies** that are hard to understand; keep them shallow.

## Summary

- `class Derived : public Base` creates a derived class that inherits the base's members.
- The derived constructor initialises the base part in its initialiser list.
- `protected` members are visible to derived classes but not to outside code.
- Derived classes override `virtual` functions (marked `override`) and can call `Base::function()`.
- Bases are constructed first and destroyed last; use composition for "has a" relationships.

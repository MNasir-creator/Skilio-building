---
title: Classes and objects
summary: Model things as classes with data and behaviour, use public and private access, write member functions and const methods, understand this, and separate an object's interface from its implementation.
chapter: Object-oriented programming
minutes: 12
quiz:
  - q: "What is the only difference between struct and class in C++?"
    kind: single
    options: ["Classes can have functions, structs cannot", "Members of a struct are public by default; members of a class are private by default", "Structs are faster"]
    correct: [1]
    explain: "Otherwise they are identical; convention uses struct for plain data and class for types with rules."
  - q: "Why make data members private?"
    kind: single
    options: ["To make the program faster", "So the object can protect its rules (invariants), and only its own methods change the data", "Because public data does not compile"]
    correct: [1]
    explain: "Outside code must go through methods that check the rules."
  - q: "What does `const` after a member function's parameter list mean?"
    kind: single
    options: ["It returns a constant", "It does not change the object", "It cannot be called"]
    correct: [1]
    explain: "const methods can be called on const objects and promise not to modify members."
  - q: "What is an object?"
    kind: single
    options: ["A class definition", "A specific instance of a class, with its own data", "A pointer"]
    correct: [1]
    explain: "The class is the blueprint; objects are the things built from it."
---
A **class** describes a kind of thing: its data and what it can do. A bank account has a balance and can accept deposits; a timer has a remaining time and can tick down; a shopping cart holds items and can compute a total. An **object** is one specific thing made from that description, with its own data: your account and my account are two objects of the same `BankAccount` class. Designing programs around classes and objects is called **object-oriented programming** (OOP). It keeps data and the code that works on it together, and lets each class protect its own rules.

## From struct to class

You have seen structs with member functions. A class looks almost the same, with one important addition: **access control**:

```cpp
#include <iostream>
#include <string>

class BankAccount {
public:
    void deposit(double amount) {
        if (amount > 0) {
            balance_ += amount;
        }
    }

    bool withdraw(double amount) {
        if (amount <= 0 || amount > balance_) {
            return false;
        }
        balance_ -= amount;
        return true;
    }

    double balance() const {
        return balance_;
    }

private:
    double balance_ = 0.0;
};

int main() {
    BankAccount account;
    account.deposit(100);
    account.deposit(-50);
    std::cout << "balance: " << account.balance() << "\n";
    std::cout << std::boolalpha << "withdraw 30: " << account.withdraw(30) << "\n";
    std::cout << "withdraw 500: " << account.withdraw(500) << "\n";
    std::cout << "balance: " << account.balance() << "\n";
    return 0;
}
```

```text
balance: 100
withdraw 30: true
withdraw 500: false
balance: 70
```

- Members after `public:` can be used by any code.
- Members after `private:` can only be used by the class's own member functions.
- The balance is private, so the **only** way to change it is through `deposit` and `withdraw`, which refuse negative deposits and overdrafts. No outside code can set `balance_ = -1000`.

The trailing underscore in `balance_` is a common convention marking private data members. Other projects use `m_balance` or just `balance`.

### Private data cannot be touched from outside

```cpp-error
class BankAccount {
public:
    double balance() const { return balance_; }
private:
    double balance_ = 0.0;
};

int main() {
    BankAccount account;
    account.balance_ = 1'000'000;  // error: 'balance_' is private
    return 0;
}
```

The compiler enforces the rules: mistakes and shortcuts are caught before the program runs.

## struct or class?

In C++, `struct` and `class` are the same, except for the default access: struct members are `public` unless stated otherwise, class members are `private`. By convention:

- use `struct` for plain bundles of data with no rules (a `Point`, a `Product` record);
- use `class` when the type has **invariants**: rules about its data that must always hold (a balance never negative, a date always valid).

## Objects are independent

Each object has its own copy of the data members:

```cpp
#include <iostream>
#include <string>

class Counter {
public:
    void increment() { count_++; }
    void reset() { count_ = 0; }
    int value() const { return count_; }
private:
    int count_ = 0;
};

int main() {
    Counter clicks;
    Counter visits;
    clicks.increment();
    clicks.increment();
    visits.increment();
    std::cout << "clicks " << clicks.value() << ", visits " << visits.value() << "\n";
    clicks.reset();
    std::cout << "clicks after reset " << clicks.value() << ", visits " << visits.value() << "\n";
    return 0;
}
```

```text
clicks 2, visits 1
clicks after reset 0, visits 1
```

## const member functions

A method marked `const` promises not to change the object. Only `const` methods can be called on `const` objects and through `const&` parameters, so **mark every method that only reads as `const`**:

```cpp
#include <iostream>
#include <string>
#include <vector>

class Playlist {
public:
    void add(const std::string& song) { songs_.push_back(song); }
    std::size_t size() const { return songs_.size(); }
    const std::string& at(std::size_t i) const { return songs_.at(i); }
private:
    std::vector<std::string> songs_;
};

void print(const Playlist& p) {
    for (std::size_t i = 0; i < p.size(); i++) {
        std::cout << i + 1 << ". " << p.at(i) << "\n";
    }
}

int main() {
    Playlist mix;
    mix.add("Morning Light");
    mix.add("City Rain");
    print(mix);
    return 0;
}
```

```text
1. Morning Light
2. City Rain
```

If `size()` were not `const`, `print` could not call it on its `const Playlist&` parameter, and the program would not compile.

## The this pointer

Inside a member function, **`this`** is a pointer to the object the function was called on. Usually you do not need it, because members can be used by name, but it helps when returning the object itself to allow **chaining**:

```cpp
#include <iostream>
#include <string>

class Message {
public:
    Message& add(const std::string& part) {
        text_ += part;
        return *this;
    }
    Message& line() {
        text_ += "\n";
        return *this;
    }
    const std::string& text() const { return text_; }
private:
    std::string text_;
};

int main() {
    Message m;
    m.add("Dear Bilal,").line().add("Your order has shipped.").line();
    std::cout << m.text();
    return 0;
}
```

```text
Dear Bilal,
Your order has shipped.
```

Each method returns a reference to the same object (`*this`), so the next call continues on it.

## Interface and implementation

A class's **public** members form its **interface**: what other code is allowed to do. The **private** members are its **implementation**: how it works inside. Keeping them separate means you can change the implementation later without breaking any code that uses the class.

For example, this temperature class stores Celsius internally, but users never need to know:

```cpp
#include <iostream>

class Temperature {
public:
    void set_celsius(double c) { celsius_ = c; }
    void set_fahrenheit(double f) { celsius_ = (f - 32) * 5 / 9; }
    double celsius() const { return celsius_; }
    double fahrenheit() const { return celsius_ * 9 / 5 + 32; }
    bool is_freezing() const { return celsius_ <= 0; }
private:
    double celsius_ = 0;
};

int main() {
    Temperature t;
    t.set_fahrenheit(212);
    std::cout << t.celsius() << " C = " << t.fahrenheit() << " F\n";
    t.set_celsius(-3);
    std::cout << std::boolalpha << "freezing: " << t.is_freezing() << "\n";
    return 0;
}
```

```text
100 C = 212 F
freezing: true
```

If you later decided to store Kelvin instead, only the class's own code would change.

## Defining member functions outside the class

In larger programs, the class definition lists the members, and the longer function bodies are written separately (often in a `.cpp` file, as the organising code page shows), using `ClassName::` to say which class they belong to:

```cpp
#include <iostream>
#include <string>

class Timer {
public:
    void start(int seconds);
    bool tick();
    int remaining() const;
private:
    int remaining_ = 0;
};

void Timer::start(int seconds) {
    remaining_ = seconds > 0 ? seconds : 0;
}

bool Timer::tick() {
    if (remaining_ > 0) remaining_--;
    return remaining_ == 0;
}

int Timer::remaining() const {
    return remaining_;
}

int main() {
    Timer t;
    t.start(3);
    while (!t.tick()) {
        std::cout << t.remaining() << "... ";
    }
    std::cout << "done!\n";
    return 0;
}
```

```text
2... 1... done!
```

## Designing a good class

- **One responsibility.** A class should represent one idea. `Invoice` and `EmailSender` should be separate classes.
- **Protect invariants.** Make data private and check rules in the methods that change it.
- **Small public interface.** Expose only what users need.
- **Good names.** Classes are nouns (`Order`), methods are verbs (`add_item`) or questions (`is_empty`).
- **Mark read-only methods `const`.**

## Common mistakes

- **Making everything public**, so nothing protects the class's rules.
- **Forgetting `const`** on methods that only read.
- **Forgetting the semicolon** after the class definition.
- **Writing getters and setters for every field** without any checks: that is just a struct with extra steps.
- **Huge classes** that do everything.

## Summary

- A class bundles data and the functions that work on it; objects are instances with their own data.
- `public` members form the interface; `private` members are hidden and protected.
- `struct` and `class` differ only in default access; use classes for types with rules.
- `const` methods do not change the object and can be called on `const` objects; `this` points to the current object.
- Methods can be defined outside the class with `ClassName::method`.

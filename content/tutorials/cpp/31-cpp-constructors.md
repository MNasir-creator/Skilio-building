---
title: Constructors and destructors
summary: Initialise objects with constructors and member initialiser lists, validate arguments, overload and delegate constructors, use explicit, clean up with destructors, and see when each runs.
chapter: Object-oriented programming
minutes: 12
quiz:
  - q: "When does a constructor run?"
    kind: single
    options: ["When the program starts", "When an object of the class is created", "When a method is called"]
    correct: [1]
    explain: "It sets up the new object."
  - q: "What is the member initialiser list in `Point(int x, int y) : x_(x), y_(y) {}`?"
    kind: single
    options: ["The part after the colon that initialises members directly", "A list of parameters", "A default argument"]
    correct: [0]
    explain: "Members are initialised there, before the body runs."
  - q: "When does a destructor run for a local object?"
    kind: single
    options: ["Never automatically", "When the object goes out of scope", "When the program starts"]
    correct: [1]
    explain: "~ClassName() runs automatically at the end of the object's lifetime."
  - q: "What does `explicit` on a one-argument constructor prevent?"
    kind: single
    options: ["Copying", "Silent implicit conversions from the argument type", "Inheritance"]
    correct: [1]
    explain: "Without explicit, a function taking Meters could accept a plain double by accident."
  - q: "In what order are local objects destroyed?"
    kind: single
    options: ["The order they were created", "The reverse of the order they were created", "Random order"]
    correct: [1]
    explain: "Last created, first destroyed."
---
An object should be ready to use from the moment it exists, with every member holding a sensible value and every rule of the class already satisfied. A **constructor** is a special member function that runs automatically when an object is created and sets it up. Its partner, the **destructor**, runs automatically when the object is destroyed and cleans up. Together they make objects safe to create and impossible to forget to clean up.

## A first constructor

A constructor has the **same name as the class** and **no return type**:

```cpp
#include <iostream>
#include <string>

class Book {
public:
    Book(const std::string& title, const std::string& author, int pages)
        : title_(title), author_(author), pages_(pages) {}

    void describe() const {
        std::cout << title_ << " by " << author_ << ", " << pages_ << " pages\n";
    }

private:
    std::string title_;
    std::string author_;
    int pages_;
};

int main() {
    Book b("The Pragmatic Programmer", "Hunt & Thomas", 352);
    b.describe();
    Book c{"Clean Code", "Robert Martin", 464};
    c.describe();
    return 0;
}
```

```text
The Pragmatic Programmer by Hunt & Thomas, 352 pages
Clean Code by Robert Martin, 464 pages
```

The part after the colon, `: title_(title), author_(author), pages_(pages)`, is the **member initialiser list**. It initialises each member directly with a value, before the constructor's body runs. Prefer it to assigning in the body: it is more efficient, and it is the only way to initialise `const` members, references and members without a default constructor.

Members are always initialised in the order they are **declared** in the class, whatever the order of the list, so keep the two orders the same to avoid confusion (`-Wall` warns otherwise).

## Validating in the constructor

The constructor is the place to enforce the class's rules from the start. If the arguments are invalid, it can fix them or refuse to create the object by **throwing an exception** (exceptions page):

```cpp
#include <iostream>
#include <stdexcept>
#include <string>

class Percentage {
public:
    explicit Percentage(double value) : value_(value) {
        if (value < 0 || value > 100) {
            throw std::invalid_argument("percentage must be between 0 and 100");
        }
    }
    double value() const { return value_; }
private:
    double value_;
};

int main() {
    Percentage ok(75);
    std::cout << "ok: " << ok.value() << "%\n";
    try {
        Percentage bad(140);
        std::cout << "never printed\n";
    } catch (const std::invalid_argument& e) {
        std::cout << "error: " << e.what() << "\n";
    }
    return 0;
}
```

```text
ok: 75%
error: percentage must be between 0 and 100
```

Because an invalid `Percentage` can never be created, every other method can trust that `value_` is in range.

## Default constructors

A constructor with no parameters is a **default constructor**. If you write no constructors at all, the compiler provides one. Default member values combine nicely with it:

```cpp
#include <iostream>
#include <string>
#include <utility>

class Player {
public:
    Player() = default;
    explicit Player(std::string name) : name_(std::move(name)) {}
    void print() const { std::cout << name_ << ": level " << level_ << ", " << health_ << " HP\n"; }
private:
    std::string name_ = "Guest";
    int level_ = 1;
    int health_ = 100;
};

int main() {
    Player guest;
    Player hero("Amina");
    guest.print();
    hero.print();
    return 0;
}
```

```text
Guest: level 1, 100 HP
Amina: level 1, 100 HP
```

`Player() = default;` asks the compiler for the default constructor even though another constructor exists (once you write any constructor, the automatic default one disappears). Members not set in the initialiser list get their default values.

## Overloaded and delegating constructors

A class can have several constructors with different parameters. One can **delegate** to another to avoid repeating code:

```cpp
#include <iostream>

class Time {
public:
    Time(int hours, int minutes, int seconds)
        : total_seconds_(hours * 3600 + minutes * 60 + seconds) {}
    Time(int hours, int minutes) : Time(hours, minutes, 0) {}
    explicit Time(int seconds) : Time(0, 0, seconds) {}

    void print() const {
        int h = total_seconds_ / 3600;
        int m = total_seconds_ % 3600 / 60;
        int s = total_seconds_ % 60;
        std::cout << h << "h " << m << "m " << s << "s\n";
    }
private:
    int total_seconds_;
};

int main() {
    Time(1, 30, 15).print();
    Time(2, 5).print();
    Time(4000).print();
    return 0;
}
```

```text
1h 30m 15s
2h 5m 0s
1h 6m 40s
```

## explicit: no surprise conversions

A constructor with one parameter also acts as an **implicit conversion**: C++ will silently turn the parameter type into your class when needed. That is usually unwanted. `explicit` switches it off:

```cpp
#include <iostream>

class Meters {
public:
    explicit Meters(double value) : value_(value) {}
    double value() const { return value_; }
private:
    double value_;
};

void print_distance(Meters m) {
    std::cout << m.value() << " m\n";
}

int main() {
    print_distance(Meters(5.0));
    // print_distance(5.0);   // error thanks to explicit: is 5.0 meters, feet, miles?
    return 0;
}
```

```text
5 m
```

Mark one-argument constructors `explicit` unless you specifically want the conversion.

## Destructors

A **destructor** is named `~ClassName()`, takes no parameters, and runs automatically when the object's lifetime ends: at the end of its scope for local objects, or when a smart pointer or container deletes it. Use it to release resources the object holds:

```cpp
#include <iostream>
#include <string>
#include <utility>

class Connection {
public:
    explicit Connection(std::string host) : host_(std::move(host)) {
        std::cout << "connect to " << host_ << "\n";
    }
    ~Connection() {
        std::cout << "disconnect from " << host_ << "\n";
    }
private:
    std::string host_;
};

int main() {
    Connection db("database");
    {
        Connection cache("cache");
        std::cout << "using both\n";
    }
    std::cout << "cache is gone, database still open\n";
    return 0;
}
```

```text
connect to database
connect to cache
using both
disconnect from cache
cache is gone, database still open
disconnect from database
```

Objects are destroyed in the **reverse** order of creation, and members are destroyed after the destructor body runs. This automatic, predictable clean-up is RAII, introduced on the dynamic memory page: files close, locks unlock and connections disconnect without anyone remembering to do it.

Most classes do not need a destructor at all: if every member cleans up after itself (`std::string`, `std::vector`, smart pointers), the compiler-generated destructor does the right thing.

## When constructors and destructors run

```cpp
#include <iostream>
#include <string>
#include <utility>
#include <vector>

class Noisy {
public:
    explicit Noisy(std::string name) : name_(std::move(name)) { std::cout << "+" << name_ << " "; }
    ~Noisy() { std::cout << "-" << name_ << " "; }
private:
    std::string name_;
};

int main() {
    Noisy a("a");
    {
        Noisy b("b");
        Noisy c("c");
    }
    std::vector<Noisy> list;
    list.reserve(2);
    list.emplace_back("x");
    list.emplace_back("y");
    std::cout << "| end of main | ";
    return 0;
}
```

```text
+a +b +c -c -b +x +y | end of main | -x -y -a 
```

`b` and `c` are destroyed at the end of their block (`c` first). At the end of `main`, the vector destroys its elements, then `a` is destroyed last. `emplace_back` constructs the element directly inside the vector, and `reserve` makes sure no elements are moved around while adding them.

## The rule of zero

If your class only contains members that manage themselves, write **no** destructor, copy constructor or assignment operator at all: the compiler-generated ones are correct. This "rule of zero" is the modern default. Only classes that directly manage a raw resource (rare, usually wrapped in a smart pointer instead) need their own versions.

## Common mistakes

- **Assigning members in the constructor body** instead of the initialiser list.
- **Initialiser lists in a different order** from the member declarations.
- **Forgetting `explicit`** on single-argument constructors.
- **Allowing invalid objects**: validate in the constructor.
- **Writing a destructor you do not need**, or calling it yourself.

## Summary

- A constructor has the class's name, no return type, and runs when an object is created.
- Initialise members in the member initialiser list; members are initialised in declaration order.
- Validate arguments in the constructor so invalid objects cannot exist.
- Use default member values, `= default`, overloading and delegation to keep constructors simple; mark one-argument constructors `explicit`.
- A destructor `~ClassName()` runs automatically at the end of an object's life, in reverse creation order.

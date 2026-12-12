---
title: "Project: a bank account system"
summary: A final object-oriented project - an abstract account interface with savings and current accounts, polymorphism with unique_ptr, custom exceptions, a transaction history, a bank class that owns accounts, and a monthly statement.
chapter: Projects
minutes: 18
quiz:
  - q: "Why is Account an abstract class?"
    kind: single
    options: ["To save memory", "Because a 'general account' should never be created; only specific kinds with their own rules", "Because it has no members"]
    correct: [1]
    explain: "Pure virtual functions force each account type to define its own rules."
  - q: "How does the Bank store accounts of different types together?"
    kind: single
    options: ["std::vector<Account>", "std::map<std::string, std::unique_ptr<Account>>", "Two separate vectors"]
    correct: [1]
    explain: "Pointers to the base class avoid slicing, and unique_ptr owns each account."
  - q: "What happens to the balance when a withdrawal fails?"
    kind: single
    options: ["It may be partly changed", "It is unchanged, because the rules are checked before anything changes", "It becomes zero"]
    correct: [1]
    explain: "That is the strong exception guarantee."
  - q: "Why does a transfer withdraw first and deposit second?"
    kind: single
    options: ["Alphabetical order", "If the withdrawal fails, nothing has been deposited, so no money is created", "It is faster"]
    correct: [1]
    explain: "Order operations so a failure leaves everything consistent."
---
The final project builds a small but realistic **object-oriented** system: a bank with different kinds of accounts, each with its own rules. It uses most of the second half of the course: abstract classes and virtual functions, `std::unique_ptr` and maps, custom exceptions, encapsulation, enums, algorithms and formatted output. Money is stored in whole **cents** (`long long`) to avoid floating-point rounding errors, as real financial software does.

The requirements:

- Two account types: a **current account** that allows an overdraft up to a limit, and a **savings account** that cannot go negative, earns monthly interest and allows only three withdrawals per month.
- Every deposit, withdrawal, transfer and interest payment is recorded in a **transaction history**.
- Invalid operations (negative amounts, insufficient funds, unknown accounts) raise clear **errors** and leave everything unchanged.
- The bank prints a **monthly statement** for each account.

## The complete program

The whole program comes first, then a guided tour of its design:

```cpp
#include <functional>
#include <iomanip>
#include <iostream>
#include <map>
#include <memory>
#include <sstream>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

using Cents = long long;

std::string money(Cents c) {
    std::ostringstream out;
    if (c < 0) out << "-";
    Cents a = c < 0 ? -c : c;
    out << "$" << a / 100 << "." << std::setw(2) << std::setfill('0') << a % 100;
    return out.str();
}

class BankError : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};

class InsufficientFunds : public BankError {
public:
    InsufficientFunds(const std::string& id, Cents available)
        : BankError("insufficient funds in " + id + " (available " + money(available) + ")") {}
};

enum class Kind { Deposit, Withdrawal, Interest, TransferIn, TransferOut };

std::string to_string(Kind k) {
    switch (k) {
        case Kind::Deposit: return "deposit";
        case Kind::Withdrawal: return "withdrawal";
        case Kind::Interest: return "interest";
        case Kind::TransferIn: return "transfer in";
        case Kind::TransferOut: return "transfer out";
    }
    return "unknown";
}

struct Transaction {
    Kind kind;
    Cents amount;
    Cents balance_after;
};

class Account {
public:
    Account(std::string id, std::string owner) : id_(std::move(id)), owner_(std::move(owner)) {}
    virtual ~Account() = default;

    void deposit(Cents amount, Kind kind = Kind::Deposit) {
        require_positive(amount);
        balance_ += amount;
        history_.push_back({kind, amount, balance_});
    }

    void withdraw(Cents amount, Kind kind = Kind::Withdrawal) {
        require_positive(amount);
        check_withdrawal(amount);
        balance_ -= amount;
        history_.push_back({kind, -amount, balance_});
        after_withdrawal();
    }

    virtual void end_of_month() {}
    virtual std::string type() const = 0;

    const std::string& id() const { return id_; }
    const std::string& owner() const { return owner_; }
    Cents balance() const { return balance_; }
    const std::vector<Transaction>& history() const { return history_; }

protected:
    virtual void check_withdrawal(Cents amount) const = 0;
    virtual void after_withdrawal() {}

private:
    static void require_positive(Cents amount) {
        if (amount <= 0) throw BankError("amount must be positive");
    }

    std::string id_;
    std::string owner_;
    Cents balance_ = 0;
    std::vector<Transaction> history_;
};

class CurrentAccount : public Account {
public:
    CurrentAccount(std::string id, std::string owner, Cents overdraft)
        : Account(std::move(id), std::move(owner)), overdraft_(overdraft) {}
    std::string type() const override { return "current"; }

protected:
    void check_withdrawal(Cents amount) const override {
        if (balance() - amount < -overdraft_) throw InsufficientFunds(id(), balance() + overdraft_);
    }

private:
    Cents overdraft_;
};

class SavingsAccount : public Account {
public:
    SavingsAccount(std::string id, std::string owner, double monthly_rate)
        : Account(std::move(id), std::move(owner)), rate_(monthly_rate) {}
    std::string type() const override { return "savings"; }

    void end_of_month() override {
        Cents interest = static_cast<Cents>(static_cast<double>(balance()) * rate_ + 0.5);
        if (interest > 0) deposit(interest, Kind::Interest);
        withdrawals_this_month_ = 0;
    }

protected:
    void check_withdrawal(Cents amount) const override {
        if (withdrawals_this_month_ >= 3) throw BankError("savings account " + id() + " allows 3 withdrawals a month");
        if (amount > balance()) throw InsufficientFunds(id(), balance());
    }
    void after_withdrawal() override { withdrawals_this_month_++; }

private:
    double rate_;
    int withdrawals_this_month_ = 0;
};

class Bank {
public:
    Account& open(std::unique_ptr<Account> account) {
        const std::string id = account->id();
        auto [it, inserted] = accounts_.try_emplace(id, std::move(account));
        if (!inserted) throw BankError("account " + id + " already exists");
        return *it->second;
    }

    Account& get(const std::string& id) {
        auto it = accounts_.find(id);
        if (it == accounts_.end()) throw BankError("no account " + id);
        return *it->second;
    }

    void transfer(const std::string& from, const std::string& to, Cents amount) {
        Account& source = get(from);
        Account& target = get(to);
        source.withdraw(amount, Kind::TransferOut);
        target.deposit(amount, Kind::TransferIn);
    }

    void end_of_month() {
        for (auto& [id, account] : accounts_) account->end_of_month();
    }

    Cents total_deposits() const {
        Cents total = 0;
        for (const auto& [id, account] : accounts_) total += account->balance();
        return total;
    }

    void print_statements(std::ostream& out) const {
        for (const auto& [id, account] : accounts_) {
            out << "== " << id << " (" << account->type() << ", " << account->owner() << ") ==\n";
            for (const Transaction& t : account->history()) {
                out << "  " << std::left << std::setw(13) << to_string(t.kind) << std::right << std::setw(10)
                    << money(t.amount) << "  balance " << money(t.balance_after) << "\n";
            }
        }
    }

private:
    std::map<std::string, std::unique_ptr<Account>> accounts_;
};

int main() {
    Bank bank;
    bank.open(std::make_unique<CurrentAccount>("CUR-1", "Amina", 20'000));
    bank.open(std::make_unique<SavingsAccount>("SAV-1", "Amina", 0.01));

    bank.get("CUR-1").deposit(150'000);
    bank.transfer("CUR-1", "SAV-1", 100'000);
    bank.get("CUR-1").withdraw(60'000);

    std::vector<std::pair<std::string, std::function<void()>>> risky = {
        {"withdraw $200 more from CUR-1", [&] { bank.get("CUR-1").withdraw(20'000); }},
        {"deposit a negative amount", [&] { bank.get("SAV-1").deposit(-500); }},
        {"transfer from a missing account", [&] { bank.transfer("XYZ-9", "SAV-1", 1'000); }},
        {"open CUR-1 twice", [&] { bank.open(std::make_unique<CurrentAccount>("CUR-1", "Bilal", 0)); }},
    };
    for (const auto& [label, action] : risky) {
        try {
            action();
            std::cout << "ok: " << label << "\n";
        } catch (const BankError& e) {
            std::cout << "refused: " << label << " -> " << e.what() << "\n";
        }
    }

    Account& savings = bank.get("SAV-1");
    for (int i = 1; i <= 4; i++) {
        try {
            savings.withdraw(1'000);
        } catch (const BankError& e) {
            std::cout << "refused withdrawal " << i << ": " << e.what() << "\n";
        }
    }

    bank.end_of_month();
    bank.print_statements(std::cout);
    std::cout << "total held by the bank: " << money(bank.total_deposits()) << "\n";
    return 0;
}
```

```text
refused: withdraw $200 more from CUR-1 -> insufficient funds in CUR-1 (available $100.00)
refused: deposit a negative amount -> amount must be positive
refused: transfer from a missing account -> no account XYZ-9
refused: open CUR-1 twice -> account CUR-1 already exists
refused withdrawal 4: savings account SAV-1 allows 3 withdrawals a month
== CUR-1 (current, Amina) ==
  deposit        $1500.00  balance $1500.00
  transfer out  -$1000.00  balance $500.00
  withdrawal     -$600.00  balance -$100.00
== SAV-1 (savings, Amina) ==
  transfer in    $1000.00  balance $1000.00
  withdrawal      -$10.00  balance $990.00
  withdrawal      -$10.00  balance $980.00
  withdrawal      -$10.00  balance $970.00
  interest          $9.70  balance $979.70
total held by the bank: $879.70
```

## A tour of the design

### Money as cents

`using Cents = long long;` gives the amount type a meaningful name, and `money()` formats cents as dollars. Floating-point numbers cannot represent most decimal amounts exactly (0.1 + 0.2 is not 0.3), so financial software counts whole cents. Interest is the only calculation done in floating point, and it is rounded to whole cents immediately.

### An abstract base class with a template for behaviour

`Account` is **abstract**: it has the pure virtual functions `type()` and `check_withdrawal()`, so only concrete account types can be created. It implements the parts every account shares (`deposit`, `withdraw`, the history) **once**, and asks derived classes only for what differs:

- `check_withdrawal` decides whether a withdrawal is allowed (overdraft limit or no negative balance and a monthly limit);
- `after_withdrawal` lets savings accounts count withdrawals;
- `end_of_month` lets savings accounts pay interest.

`withdraw` always calls `check_withdrawal` **before** changing anything, so a refused withdrawal leaves the balance and history untouched: the strong exception guarantee from the exceptions page. This pattern, where a base class function defines the steps and derived classes fill in some of them, is called the **template method** design pattern.

### Encapsulation

The balance is `private` in `Account`. Derived classes can read it through `balance()` but cannot change it directly; every change goes through `deposit` or `withdraw`, which record a transaction. It is therefore impossible for the balance and the history to disagree.

### Custom exceptions

`BankError` derives from `std::runtime_error`, and `InsufficientFunds` from `BankError`. Callers can catch all bank errors with one `catch (const BankError&)`, or handle insufficient funds specifically. `using std::runtime_error::runtime_error;` inherits the base class constructors.

### Ownership with unique_ptr in a map

The `Bank` owns its accounts in a `std::map<std::string, std::unique_ptr<Account>>`:

- `unique_ptr<Account>` holds current and savings accounts together without slicing, and deletes them automatically when the bank is destroyed (smart pointers and polymorphism pages);
- the map finds accounts by ID and keeps them sorted, so statements come out in a stable order;
- `try_emplace` refuses duplicate IDs without overwriting the existing account.

### A safe transfer

`transfer` looks up **both** accounts before moving any money, then withdraws before depositing. If the source has insufficient funds, the exception leaves the function before the deposit, so money is never created or lost.

### Testing the error paths

The `risky` list pairs a description with a lambda, and the loop runs each one inside `try`/`catch`. This checks that every rule is enforced, a small version of the tests from the debugging page.

## Extend the project

1. **A third account type:** a fixed deposit that refuses withdrawals until a given month. Only a new derived class is needed.
2. **Monthly fees:** charge current accounts a fee in `end_of_month` when the balance is below a minimum.
3. **Persistence:** save all accounts and their history to a file and load them back (files page).
4. **Customers:** add a `Customer` class that owns several account IDs, and print a combined statement.
5. **Undo:** keep a stack of operations so the last transfer can be reversed (stacks page).
6. **Tests and sanitizers:** move the classes into headers, write tests for every rule, and run them with `-fsanitize=address,undefined`.

## Where to go next

Congratulations on finishing the C++ course! You have learned the language from your first `std::cout` to classes, templates, smart pointers and the standard library. Good next steps:

- **Practise** on the problems section of this site and on competitive programming exercises, where C++ shines.
- **Build** something you care about: a game with a library such as SFML or raylib, a command-line tool, or a small simulation.
- **Read** the C++ Core Guidelines and a reference such as cppreference.com when you need details.
- **Explore** concurrency (`std::thread`, `std::async`), networking libraries and graphics as your projects demand.

## Summary

- Object-oriented design puts shared behaviour in an abstract base class and variations in derived classes.
- Validate before changing state, so failures leave objects unchanged.
- Own polymorphic objects with `std::unique_ptr` in standard containers.
- Model errors with an exception hierarchy derived from the standard exceptions.
- Represent money in whole cents, and test the error paths as carefully as the happy path.

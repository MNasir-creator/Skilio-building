---
title: Python dictionaries
summary: Store values by key and loop over them.
chapter: Collections
minutes: 7
quiz:
  - q: "With `p = {\"name\": \"Ali\", \"age\": 30}`, what is `p[\"age\"]`?"
    kind: single
    options: ["\"age\"", "30", "\"Ali\""]
    correct: [1]
    explain: "You read a value by putting its key in square brackets."
  - q: "What does `p.get(\"city\", \"unknown\")` return when there is no \"city\" key?"
    kind: single
    options: ["None", "An error", "\"unknown\""]
    correct: [2]
    explain: "get() returns the default value you give it when the key is missing, instead of raising an error."
---
A **dictionary** stores **key: value** pairs. You look values up by key instead of by position.

```python
person = {
    "name": "Ali",
    "age": 30,
    "city": "Lahore",
}
print(person["name"])   # Ali
print(len(person))      # 3
```

## Adding and changing

```python
person["age"] = 31          # change
person["email"] = "ali@x.example"  # add a new key
del person["city"]          # remove
print(person)
```

## Safe lookups with get()

Reading a missing key with `[]` raises a `KeyError`. `get()` returns a default instead:

```python
print(person.get("phone"))              # None
print(person.get("phone", "not given")) # not given
```

## Looping

```python
prices = {"tea": 80, "coffee": 250}

for item in prices:
    print(item)

for item, price in prices.items():
    print(f"{item}: {price}")
```

```text
tea
coffee
tea: 80
coffee: 250
```

## Counting with a dictionary

```python
words = ["a", "b", "a", "c", "a"]
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
print(counts)  # {'a': 3, 'b': 1, 'c': 1}
```

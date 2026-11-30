---
title: NumPy introduction
summary: What NumPy is, why it is fast and how to import it.
chapter: Getting started
minutes: 5
quiz:
  - q: "How is NumPy usually imported?"
    kind: single
    options: ["import numpy", "import numpy as np", "from numpy import *"]
    correct: [1]
    explain: "The community convention is import numpy as np."
  - q: "Why are NumPy arrays faster than Python lists for maths?"
    kind: single
    options: ["They store items of one type in one block of memory and run loops in C", "They use less colourful syntax", "They skip calculations"]
    correct: [0]
    explain: "Arrays store one type contiguously, so operations run in optimised C code instead of a Python loop."
---
**NumPy** (Numerical Python) is a library for working with **arrays**: grids of numbers. Pandas, scikit-learn and most data tools are built on it.

## Installing

```bash
pip install numpy
```

## Importing

```python
import numpy as np

print(np.__version__)
```

Everyone writes `np`, so you will see it in every example.

## Why not just use lists?

A Python list can hold anything, and maths on it needs a loop:

```python
prices = [100, 250, 80]
with_tax = [p * 1.17 for p in prices]
```

With NumPy, you write the maths for the **whole array at once**:

```python
import numpy as np

prices = np.array([100, 250, 80])
with_tax = prices * 1.17
print(with_tax)
```

```text
[117.  292.5  93.6]
```

This is called **vectorisation**. It is shorter to write, and much faster, because arrays store one type of value in one block of memory and the loop runs in optimised C code.

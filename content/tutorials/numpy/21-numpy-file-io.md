---
title: Saving and loading arrays
summary: Read and write text files with loadtxt, savetxt and genfromtxt, store arrays exactly with .npy and .npz files, and choose the right format.
chapter: Applied NumPy
minutes: 10
quiz:
  - q: "Which format saves an array exactly, with its dtype and shape, in one file?"
    kind: single
    options: [".csv with savetxt", ".npy with np.save", ".txt with print"]
    correct: [1]
    explain: ".npy is NumPy's binary format: fast, exact and keeps dtype and shape."
  - q: "How do you save several arrays into one file?"
    kind: single
    options: ["np.save with a list", "np.savez (or savez_compressed) with names", "It is not possible"]
    correct: [1]
    explain: "np.savez('data.npz', x=x, y=y) stores named arrays together."
  - q: "Which function handles missing values when reading a CSV?"
    kind: single
    options: ["np.loadtxt", "np.genfromtxt", "np.load"]
    correct: [1]
    explain: "genfromtxt fills missing fields with nan (or a value you choose)."
  - q: "What does `skiprows=1` do in np.loadtxt?"
    kind: single
    options: ["Skips every other row", "Skips the first line, such as a header", "Reads only one row"]
    correct: [1]
    explain: "Headers are text, so they must be skipped when reading numbers."
---
Arrays live in memory and disappear when your program ends. To keep results, share them, or load data someone else produced, you need files. NumPy supports two families of formats: **text** files such as CSV, which humans and other programs can read, and its own **binary** `.npy` and `.npz` files, which are fast and store arrays exactly. This page covers both, plus how to deal with headers, separators and missing values.

All examples write files to the current folder first, so they run anywhere.

## Writing text files: savetxt

`np.savetxt` writes a 1D or 2D array as lines of text:

```python
import numpy as np

scores = np.array([[72, 85, 90], [60, 75, 80], [88, 92, 79]])
np.savetxt("scores.csv", scores, delimiter=",", fmt="%d", header="maths,english,science", comments="")
print(open("scores.csv").read())
```

```text
maths,english,science
72,85,90
60,75,80
88,92,79
```

- `delimiter=","` makes a CSV file; the default is a space.
- `fmt` sets the number format: `"%d"` for integers, `"%.2f"` for two decimal places.
- `header` adds a first line; `comments=""` stops NumPy from putting `#` in front of it.

```python
import numpy as np

prices = np.array([1.5, 12.0, 4.256])
np.savetxt("prices.txt", prices, fmt="%.2f")
print(open("prices.txt").read())
```

```text
1.50
12.00
4.26
```

## Reading text files: loadtxt

`np.loadtxt` reads a clean text file of numbers. Skip header lines with `skiprows` and choose columns with `usecols`:

```python
import numpy as np

with open("scores.csv", "w") as f:
    f.write("maths,english,science\n72,85,90\n60,75,80\n88,92,79\n")

data = np.loadtxt("scores.csv", delimiter=",", skiprows=1)
print(data)
print(data.dtype, data.shape)
english = np.loadtxt("scores.csv", delimiter=",", skiprows=1, usecols=1)
print(english)
```

```text
[[72. 85. 90.]
 [60. 75. 80.]
 [88. 92. 79.]]
float64 (3, 3)
[85. 75. 92.]
```

Numbers are read as floats unless you pass `dtype=int`. `loadtxt` is strict: a missing value or a stray word raises an error.

### Columns as separate arrays

`unpack=True` returns one array per column, ready to assign to names:

```python
import numpy as np

with open("weather.csv", "w") as f:
    f.write("day,temp,rain\n1,21.5,0.0\n2,23.0,1.2\n3,19.8,5.4\n")

day, temp, rain = np.loadtxt("weather.csv", delimiter=",", skiprows=1, unpack=True)
print(temp, rain.sum().round(2))
```

```text
[21.5 23.  19.8] 6.6
```

## Messy files: genfromtxt

Real files have gaps. `np.genfromtxt` handles missing fields, filling them with `nan` by default:

```python
import numpy as np

with open("sensor.csv", "w") as f:
    f.write("time,temp,humidity\n1,21.5,40\n2,,42\n3,22.1,\n4,22.4,45\n")

data = np.genfromtxt("sensor.csv", delimiter=",", skip_header=1)
print(data)
print("missing per column:", np.isnan(data).sum(axis=0))
print("mean temp:", np.nanmean(data[:, 1]).round(2))
```

```text
[[ 1.  21.5 40. ]
 [ 2.   nan 42. ]
 [ 3.  22.1  nan]
 [ 4.  22.4 45. ]]
missing per column: [0 1 1]
mean temp: 22.0
```

`filling_values` replaces the gaps with a value of your choice instead of `nan`.

### Named columns

With `names=True`, the header becomes field names and you can select columns by name:

```python
import numpy as np

with open("sensor.csv", "w") as f:
    f.write("time,temp,humidity\n1,21.5,40\n2,,42\n3,22.1,\n4,22.4,45\n")

data = np.genfromtxt("sensor.csv", delimiter=",", names=True)
print(data.dtype.names)
print(data["temp"])
print(np.nanmax(data["humidity"]))
```

```text
('time', 'temp', 'humidity')
[21.5  nan 22.1 22.4]
45.0
```

The result is a **structured array**, where each row is a record with named fields. For anything beyond simple files, Pandas' `read_csv` is easier and more powerful, and `df.to_numpy()` gives you an array afterwards.

## NumPy's own format: .npy

`np.save` writes one array to a `.npy` file; `np.load` reads it back **exactly**, with the same dtype and shape:

```python
import numpy as np

rng = np.random.default_rng(seed=0)
image = rng.integers(0, 256, size=(4, 5, 3), dtype=np.uint8)
np.save("image.npy", image)
loaded = np.load("image.npy")
print(loaded.shape, loaded.dtype)
print(np.array_equal(image, loaded))
```

```text
(4, 5, 3) uint8
True
```

Text files lose information: everything becomes text, floats may be rounded, and a 3D array cannot be stored as a simple CSV at all. `.npy` keeps everything and is much faster for large arrays.

## Several arrays: .npz

`np.savez` stores several named arrays in one `.npz` file. `np.savez_compressed` does the same with compression:

```python
import numpy as np

rng = np.random.default_rng(seed=0)
features = rng.normal(size=(100, 3))
labels = rng.integers(0, 2, size=100)
np.savez_compressed("dataset.npz", features=features, labels=labels)

with np.load("dataset.npz") as archive:
    print(sorted(archive.files))
    X = archive["features"]
    y = archive["labels"]
print(X.shape, y.shape, y[:10])
```

```text
['features', 'labels']
(100, 3) (100,) [0 1 1 1 0 1 1 1 0 0]
```

Opening the archive with `with` closes the file afterwards. A `.npz` file is a convenient way to keep a whole prepared dataset, or the results of a long calculation, in one place.

### File sizes compared

```python
import os
import numpy as np

data = np.arange(100_000, dtype=np.float64)
np.savetxt("data.txt", data)
np.save("data.npy", data)
np.savez_compressed("data.npz", data=data)
for name in ("data.txt", "data.npy"):
    print(f"{name:9} {os.path.getsize(name) / 1000:8.0f} KB")
print("npz under a quarter of npy:", os.path.getsize("data.npz") < os.path.getsize("data.npy") / 4)
```

```text
data.txt      2500 KB
data.npy       800 KB
npz under a quarter of npy: True
```

The text file is three times larger than the binary one, and compression shrinks regular data like this to a small fraction (the exact size depends on the compression library).

## Security note: pickles

`np.load` refuses to load files containing Python objects (**pickles**) unless you pass `allow_pickle=True`, because loading a pickle can run arbitrary code. Only enable it for files you created yourself or fully trust.

## Which format to choose

| Need | Format |
|---|---|
| Share with Excel, other languages or people | CSV via `savetxt` (or Pandas `to_csv`) |
| Keep an array exactly, fast | `.npy` via `np.save` |
| Several arrays together | `.npz` via `np.savez` / `savez_compressed` |
| Messy CSV with gaps and text columns | Pandas `read_csv`, then `to_numpy()` |
| Huge datasets for analytics | Parquet with Pandas |

## Common mistakes

- **Forgetting `skiprows` / `skip_header`** for a header line, which causes a conversion error.
- **Using `loadtxt` on files with gaps**: use `genfromtxt` or Pandas.
- **Saving with the default `fmt`**, which writes long scientific numbers such as `1.500000000000000000e+00`.
- **Saving 3D arrays as text**: use `.npy`.
- **Loading untrusted files with `allow_pickle=True`.**

## Summary

- `np.savetxt` and `np.loadtxt` write and read clean text files; use `delimiter`, `fmt`, `header`, `skiprows` and `usecols`.
- `np.genfromtxt` handles missing values and named columns.
- `np.save` / `np.load` store a single array exactly in `.npy`.
- `np.savez` and `np.savez_compressed` store several named arrays in `.npz`.
- Use text for sharing, `.npy` / `.npz` for speed and exactness, and Pandas for messy tables.

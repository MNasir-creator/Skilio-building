## What the problem asks

Every original zero wipes out its row and column. The important word is **original**: zeros we write ourselves must not spread further.

## The trap

If you set rows and columns to zero while scanning, the new zeros look like original zeros later in the scan, and soon the whole grid becomes 0.

## The idea: first find, then fill

1. **Find**: scan the grid once and remember which rows and which columns contain a 0 (two sets).
2. **Fill**: build the result; a cell becomes 0 if its row **or** its column is in those sets, otherwise it keeps its value.

## Walk through an example

The only 0 is at row 1, column 1 → rows `{1}`, cols `{1}` → every cell in row 1 or column 1 becomes 0.

## Going further: O(1) extra memory

The classic in-place trick uses the grid's **first row and first column** as the marker sets (with two extra flags for whether the first row/column themselves had a zero). It is a good exercise once this version is clear.

## Common mistakes

- Spreading zeros while scanning (the trap above).
- Only clearing the row (or only the column).

## Full solution

```python
def spread_zeros(grid):
    rows = {r for r, row in enumerate(grid) for v in row if v == 0}
    cols = {c for row in grid for c, v in enumerate(row) if v == 0}
    return [
        [0 if r in rows or c in cols else v for c, v in enumerate(row)]
        for r, row in enumerate(grid)
    ]
```

## How fast is it?

- **Time:** O(R × C).
- **Extra memory:** O(R + C) for the two sets.

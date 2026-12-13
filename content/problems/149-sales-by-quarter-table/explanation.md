## What the problem asks

Turn **long** data (one row per sale) into a **wide** table (one row per region, one column per quarter). This is called **pivoting**, and it is how most spreadsheet reports look.

## The tool: `pivot_table`

```python
sales.pivot_table(index="region", columns="quarter", values="amount",
                  aggfunc="sum", fill_value=0)
```

- `index`: the values that become the **rows**,
- `columns`: the values that become the **columns**,
- `values` + `aggfunc`: what goes in each cell (here the sum of amounts, because one region and quarter can have many rows),
- `fill_value=0`: what to write where there is no data (otherwise `NaN`).

## Tidying up

- `table[sorted(table.columns)]` puts the quarters in order, and `sort_index()` sorts the regions.
- The pivot puts the name `"quarter"` on the column axis; `table.columns.name = None` removes it so it does not show up.
- `reset_index()` turns the `region` index back into a normal first column.

## `pivot` vs `pivot_table`

`pivot` only **reshapes**; it fails if a region and quarter pair appears twice. `pivot_table` **aggregates** duplicates, which is what we need here.

## Walk through an example

North Q1 has 100 + 20 = 120, North Q3 has 70, South Q2 has 50. Q4 never appears, so there is no Q4 column. Missing pairs become 0.

## Common mistakes

- Using `pivot` (error on duplicates).
- Leaving `NaN` in empty cells.
- Adding columns for quarters that never appear.

## Full solution

```python
import pandas as pd


def quarter_table(sales):
    table = sales.pivot_table(index="region", columns="quarter", values="amount", aggfunc="sum", fill_value=0)
    table = table[sorted(table.columns)].sort_index()
    table.columns.name = None
    return table.reset_index()
```

## How fast is it?

- **Time:** O(n log n).
- **Extra memory:** O(regions × quarters).

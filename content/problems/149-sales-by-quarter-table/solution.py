import pandas as pd


def quarter_table(sales):
    table = sales.pivot_table(index="region", columns="quarter", values="amount", aggfunc="sum", fill_value=0)
    table = table[sorted(table.columns)].sort_index()
    table.columns.name = None
    return table.reset_index()

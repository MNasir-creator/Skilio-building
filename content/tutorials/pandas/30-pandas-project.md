---
title: "Project: analyse a shop's sales"
summary: A complete analysis from raw file to answers - load, inspect, clean, enrich, merge, group, compare over time and write a short report with your findings.
chapter: Analysis
minutes: 18
quiz:
  - q: "What should you do first with a new data file?"
    kind: single
    options: ["Build charts", "Inspect it: shape, types, missing values and a few rows", "Delete odd rows"]
    correct: [1]
    explain: "You cannot clean or analyse what you have not looked at."
  - q: "Why did the project merge with how=\"left\" and validate=\"many_to_one\"?"
    kind: single
    options: ["To keep every order and make sure each product appears once in the product table", "To make it faster", "To remove duplicates"]
    correct: [0]
    explain: "A left join keeps all orders; validate stops a duplicated product from multiplying rows."
  - q: "Why was the duplicate order removed before calculating revenue?"
    kind: single
    options: ["It looked untidy", "Counting it twice would overstate revenue", "Pandas cannot handle duplicates"]
    correct: [1]
    explain: "Cleaning decisions change the numbers, so they come before the analysis."
  - q: "What makes a good final report?"
    kind: single
    options: ["Every table you made", "A few clear findings with the numbers that support them and the cleaning decisions you made", "Only charts"]
    correct: [1]
    explain: "Readers want answers and to know how far they can trust them."
---
This page brings the whole course together in one realistic project. You are the new analyst at a small online stationery shop. The owner sends you an export of last quarter's orders and asks four questions:

1. How much did we sell each month, and is it growing?
2. Which products and categories bring in the most money?
3. Which cities should we focus on?
4. Who are our best customers?

The data is messy, as real exports always are. You will follow the same workflow professional analysts use: **load → inspect → clean → enrich → analyse → report**. Each step uses tools from earlier pages, which are named as you go. Every example starts by loading the data, so you can run any of them on its own.

## Step 1: Load the data

The orders arrive as CSV text. Here it is built into the code with `io.StringIO`, so the example runs anywhere; with a real file you would write `pd.read_csv("orders.csv")` (reading files page).

```python
import io
import pandas as pd

ORDERS_CSV = """order_id,date,customer,city,product_code,quantity,unit_price
1001,2026-01-04,Amina,Lahore,PEN-01,10,1.50
1002,2026-01-09,bilal ,karachi,NB-02,3,4.00
1003,2026-01-15,Chen,Lahore,BAG-01,1,25.00
1004,2026-01-21,Dara,Multan,PEN-01,,1.50
1005,2026-01-28,Amina,Lahore,NB-02,5,4.00
1006,2026-02-03,Eman,Islamabad,BAG-01,2,25.00
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1008,2026-02-14,Chen,lahore,NB-02,6,4.00
1009,2026-02-19,Faisal,Karachi,BAG-01,1,25.00
1010,2026-02-25,Amina,Lahore,PEN-02,15,0.80
1011,2026-03-02,Dara,Multan,NB-02,4,4.00
1012,2026-03-08,Eman,Islamabad,PEN-01,12,1.50
1013,2026-03-12,Bilal,Karachi,BAG-01,2,25.00
1014,2026-03-18,Gul,Lahore,NB-02,10,4.00
1015,2026-03-24,Amina,Lahore,BAG-01,1,25.00
1016,2026-03-30,Faisal,Karachi,PEN-01,-5,1.50
"""
orders = pd.read_csv(io.StringIO(ORDERS_CSV))
print(orders.shape)
print(orders.head())
```

```text
(17, 7)
   order_id        date customer     city product_code  quantity  unit_price
0      1001  2026-01-04    Amina   Lahore       PEN-01      10.0         1.5
1      1002  2026-01-09   bilal   karachi        NB-02       3.0         4.0
2      1003  2026-01-15     Chen   Lahore       BAG-01       1.0        25.0
3      1004  2026-01-21     Dara   Multan       PEN-01       NaN         1.5
4      1005  2026-01-28    Amina   Lahore        NB-02       5.0         4.0
```

17 rows and 7 columns. The product table, which the shop keeps separately, has the product names and categories:

```python
import pandas as pd

products = pd.DataFrame({
    "product_code": ["PEN-01", "PEN-02", "NB-02", "BAG-01"],
    "product": ["Gel pen", "Pencil", "Notebook A5", "School bag"],
    "category": ["Writing", "Writing", "Paper", "Bags"],
})
print(products)
```

```text
  product_code      product category
0       PEN-01      Gel pen  Writing
1       PEN-02       Pencil  Writing
2        NB-02  Notebook A5    Paper
3       BAG-01   School bag     Bags
```

## Step 2: Inspect before touching anything

Look at types, missing values, duplicates and odd values (inspecting page). The examples from here on load the data with a short helper, `load_orders()`, which holds exactly the CSV text from step 1:

```python
import io
import pandas as pd

def load_orders():
    return pd.read_csv(io.StringIO("""order_id,date,customer,city,product_code,quantity,unit_price
1001,2026-01-04,Amina,Lahore,PEN-01,10,1.50
1002,2026-01-09,bilal ,karachi,NB-02,3,4.00
1003,2026-01-15,Chen,Lahore,BAG-01,1,25.00
1004,2026-01-21,Dara,Multan,PEN-01,,1.50
1005,2026-01-28,Amina,Lahore,NB-02,5,4.00
1006,2026-02-03,Eman,Islamabad,BAG-01,2,25.00
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1008,2026-02-14,Chen,lahore,NB-02,6,4.00
1009,2026-02-19,Faisal,Karachi,BAG-01,1,25.00
1010,2026-02-25,Amina,Lahore,PEN-02,15,0.80
1011,2026-03-02,Dara,Multan,NB-02,4,4.00
1012,2026-03-08,Eman,Islamabad,PEN-01,12,1.50
1013,2026-03-12,Bilal,Karachi,BAG-01,2,25.00
1014,2026-03-18,Gul,Lahore,NB-02,10,4.00
1015,2026-03-24,Amina,Lahore,BAG-01,1,25.00
1016,2026-03-30,Faisal,Karachi,PEN-01,-5,1.50
"""))

orders = load_orders()
print(orders.dtypes)
print("missing:", orders.isna().sum()[lambda s: s > 0].to_dict())
print("duplicate rows:", orders.duplicated().sum())
print("cities:", sorted(orders["city"].unique().tolist()))
print("customers:", sorted(orders["customer"].unique().tolist()))
print(orders["quantity"].describe()[["min", "max"]])
```

```text
order_id          int64
date                str
customer            str
city                str
product_code        str
quantity        float64
unit_price      float64
dtype: object
missing: {'quantity': 1}
duplicate rows: 1
cities: ['Islamabad', 'Karachi', 'Lahore', 'Multan', 'karachi', 'lahore']
customers: ['Amina', 'Bilal', 'Chen', 'Dara', 'Eman', 'Faisal', 'Gul', 'bilal ']
min    -5.0
max    20.0
Name: quantity, dtype: float64
```

Write down what you found. This list becomes your cleaning plan:

- `date` is text (`str`), not a date.
- One `quantity` is missing (order 1004), and one is **negative** (order 1016, probably a return).
- Order 1007 appears **twice**: a duplicate from the export.
- Names and cities have inconsistent case and stray spaces: `bilal `, `karachi`, `lahore`.
- `quantity` is a float only because of the missing value.

## Step 3: Clean

Apply each fix in one clear block, and keep a note of every decision, because each one changes the final numbers (cleaning, duplicates, text and data types pages):

```python
import io
import pandas as pd

def load_orders():
    return pd.read_csv(io.StringIO("""order_id,date,customer,city,product_code,quantity,unit_price
1001,2026-01-04,Amina,Lahore,PEN-01,10,1.50
1002,2026-01-09,bilal ,karachi,NB-02,3,4.00
1003,2026-01-15,Chen,Lahore,BAG-01,1,25.00
1004,2026-01-21,Dara,Multan,PEN-01,,1.50
1005,2026-01-28,Amina,Lahore,NB-02,5,4.00
1006,2026-02-03,Eman,Islamabad,BAG-01,2,25.00
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1008,2026-02-14,Chen,lahore,NB-02,6,4.00
1009,2026-02-19,Faisal,Karachi,BAG-01,1,25.00
1010,2026-02-25,Amina,Lahore,PEN-02,15,0.80
1011,2026-03-02,Dara,Multan,NB-02,4,4.00
1012,2026-03-08,Eman,Islamabad,PEN-01,12,1.50
1013,2026-03-12,Bilal,Karachi,BAG-01,2,25.00
1014,2026-03-18,Gul,Lahore,NB-02,10,4.00
1015,2026-03-24,Amina,Lahore,BAG-01,1,25.00
1016,2026-03-30,Faisal,Karachi,PEN-01,-5,1.50
"""))

def clean(raw):
    df = raw.drop_duplicates().copy()
    df["date"] = pd.to_datetime(df["date"])
    df["customer"] = df["customer"].str.strip().str.title()
    df["city"] = df["city"].str.strip().str.title()
    df = df.dropna(subset=["quantity"])
    df = df[df["quantity"] > 0]
    df["quantity"] = df["quantity"].astype(int)
    return df.reset_index(drop=True)

raw = load_orders()
orders = clean(raw)
print(len(raw), "rows in,", len(orders), "rows out")
print(orders.dtypes)
print(sorted(orders["city"].unique().tolist()))
```

```text
17 rows in, 14 rows out
order_id                 int64
date            datetime64[us]
customer                   str
city                       str
product_code               str
quantity                 int64
unit_price             float64
dtype: object
['Islamabad', 'Karachi', 'Lahore', 'Multan']
```

The cleaning decisions, ready for the report:

| Issue | Decision | Rows |
|---|---|---|
| Duplicate order 1007 | removed the copy | 1 |
| Missing quantity (1004) | removed; cannot calculate revenue | 1 |
| Negative quantity (1016) | removed; returns are analysed separately | 1 |
| Case and spaces in names | standardised | (no rows lost) |

Putting the steps in a `clean` function means you can rerun them on next quarter's file unchanged.

## Step 4: Enrich: revenue, months and product details

Add the columns the questions need (adding columns and merging pages):

```python
import io
import pandas as pd

def load_orders():
    return pd.read_csv(io.StringIO("""order_id,date,customer,city,product_code,quantity,unit_price
1001,2026-01-04,Amina,Lahore,PEN-01,10,1.50
1002,2026-01-09,bilal ,karachi,NB-02,3,4.00
1003,2026-01-15,Chen,Lahore,BAG-01,1,25.00
1004,2026-01-21,Dara,Multan,PEN-01,,1.50
1005,2026-01-28,Amina,Lahore,NB-02,5,4.00
1006,2026-02-03,Eman,Islamabad,BAG-01,2,25.00
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1008,2026-02-14,Chen,lahore,NB-02,6,4.00
1009,2026-02-19,Faisal,Karachi,BAG-01,1,25.00
1010,2026-02-25,Amina,Lahore,PEN-02,15,0.80
1011,2026-03-02,Dara,Multan,NB-02,4,4.00
1012,2026-03-08,Eman,Islamabad,PEN-01,12,1.50
1013,2026-03-12,Bilal,Karachi,BAG-01,2,25.00
1014,2026-03-18,Gul,Lahore,NB-02,10,4.00
1015,2026-03-24,Amina,Lahore,BAG-01,1,25.00
1016,2026-03-30,Faisal,Karachi,PEN-01,-5,1.50
"""))

def clean(raw):
    df = raw.drop_duplicates().copy()
    df["date"] = pd.to_datetime(df["date"])
    df["customer"] = df["customer"].str.strip().str.title()
    df["city"] = df["city"].str.strip().str.title()
    df = df.dropna(subset=["quantity"])
    df = df[df["quantity"] > 0]
    df["quantity"] = df["quantity"].astype(int)
    return df.reset_index(drop=True)

products = pd.DataFrame({
    "product_code": ["PEN-01", "PEN-02", "NB-02", "BAG-01"],
    "product": ["Gel pen", "Pencil", "Notebook A5", "School bag"],
    "category": ["Writing", "Writing", "Paper", "Bags"],
})

orders = clean(load_orders())
orders["revenue"] = orders["quantity"] * orders["unit_price"]
orders["month"] = orders["date"].dt.to_period("M")
enriched = orders.merge(products, on="product_code", how="left", validate="many_to_one")
print(len(orders), "->", len(enriched), "rows | unmatched products:", enriched["product"].isna().sum())
print(enriched[["order_id", "month", "customer", "product", "category", "revenue"]].head(6))
print("total revenue:", enriched["revenue"].sum())
```

```text
14 -> 14 rows | unmatched products: 0
   order_id    month customer      product category  revenue
0      1001  2026-01    Amina      Gel pen  Writing     15.0
1      1002  2026-01    Bilal  Notebook A5    Paper     12.0
2      1003  2026-01     Chen   School bag     Bags     25.0
3      1005  2026-01    Amina  Notebook A5    Paper     20.0
4      1006  2026-02     Eman   School bag     Bags     50.0
5      1007  2026-02    Bilal       Pencil  Writing     16.0
total revenue: 348.0
```

The row count did not change and every product matched, so the merge is safe. Total revenue for the quarter is 348.0.

## Step 5: Analyse

The remaining examples need the same setup, so it is wrapped into one function, `build()`, which returns the enriched table. Each block below repeats it so the block can run on its own.

### Question 1: sales per month and growth

```python
import io
import pandas as pd

def build():
    raw = pd.read_csv(io.StringIO("""order_id,date,customer,city,product_code,quantity,unit_price
1001,2026-01-04,Amina,Lahore,PEN-01,10,1.50
1002,2026-01-09,bilal ,karachi,NB-02,3,4.00
1003,2026-01-15,Chen,Lahore,BAG-01,1,25.00
1004,2026-01-21,Dara,Multan,PEN-01,,1.50
1005,2026-01-28,Amina,Lahore,NB-02,5,4.00
1006,2026-02-03,Eman,Islamabad,BAG-01,2,25.00
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1008,2026-02-14,Chen,lahore,NB-02,6,4.00
1009,2026-02-19,Faisal,Karachi,BAG-01,1,25.00
1010,2026-02-25,Amina,Lahore,PEN-02,15,0.80
1011,2026-03-02,Dara,Multan,NB-02,4,4.00
1012,2026-03-08,Eman,Islamabad,PEN-01,12,1.50
1013,2026-03-12,Bilal,Karachi,BAG-01,2,25.00
1014,2026-03-18,Gul,Lahore,NB-02,10,4.00
1015,2026-03-24,Amina,Lahore,BAG-01,1,25.00
1016,2026-03-30,Faisal,Karachi,PEN-01,-5,1.50
"""))
    df = raw.drop_duplicates().copy()
    df["date"] = pd.to_datetime(df["date"])
    df["customer"] = df["customer"].str.strip().str.title()
    df["city"] = df["city"].str.strip().str.title()
    df = df.dropna(subset=["quantity"])
    df = df[df["quantity"] > 0].reset_index(drop=True)
    df["quantity"] = df["quantity"].astype(int)
    df["revenue"] = df["quantity"] * df["unit_price"]
    df["month"] = df["date"].dt.to_period("M")
    products = pd.DataFrame({
        "product_code": ["PEN-01", "PEN-02", "NB-02", "BAG-01"],
        "product": ["Gel pen", "Pencil", "Notebook A5", "School bag"],
        "category": ["Writing", "Writing", "Paper", "Bags"],
    })
    return df.merge(products, on="product_code", how="left", validate="many_to_one")

sales = build()
monthly = sales.groupby("month").agg(orders=("order_id", "size"), revenue=("revenue", "sum"))
monthly["avg_order"] = (monthly["revenue"] / monthly["orders"]).round(2)
monthly["growth_pct"] = (monthly["revenue"].pct_change() * 100).round(1)
print(monthly)
```

```text
         orders  revenue  avg_order  growth_pct
month                                          
2026-01       4     72.0       18.0         NaN
2026-02       5    127.0       25.4        76.4
2026-03       5    149.0       29.8        17.3
```

Revenue grew every month, most strongly in February (+76.4%), and the average order value rose too, from 18.0 in January to 29.8 in March (groupby, aggregation and time series pages).

### Question 2: products and categories

```python
import io
import pandas as pd

def build():
    raw = pd.read_csv(io.StringIO("""order_id,date,customer,city,product_code,quantity,unit_price
1001,2026-01-04,Amina,Lahore,PEN-01,10,1.50
1002,2026-01-09,bilal ,karachi,NB-02,3,4.00
1003,2026-01-15,Chen,Lahore,BAG-01,1,25.00
1004,2026-01-21,Dara,Multan,PEN-01,,1.50
1005,2026-01-28,Amina,Lahore,NB-02,5,4.00
1006,2026-02-03,Eman,Islamabad,BAG-01,2,25.00
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1008,2026-02-14,Chen,lahore,NB-02,6,4.00
1009,2026-02-19,Faisal,Karachi,BAG-01,1,25.00
1010,2026-02-25,Amina,Lahore,PEN-02,15,0.80
1011,2026-03-02,Dara,Multan,NB-02,4,4.00
1012,2026-03-08,Eman,Islamabad,PEN-01,12,1.50
1013,2026-03-12,Bilal,Karachi,BAG-01,2,25.00
1014,2026-03-18,Gul,Lahore,NB-02,10,4.00
1015,2026-03-24,Amina,Lahore,BAG-01,1,25.00
1016,2026-03-30,Faisal,Karachi,PEN-01,-5,1.50
"""))
    df = raw.drop_duplicates().copy()
    df["date"] = pd.to_datetime(df["date"])
    df["customer"] = df["customer"].str.strip().str.title()
    df["city"] = df["city"].str.strip().str.title()
    df = df.dropna(subset=["quantity"])
    df = df[df["quantity"] > 0].reset_index(drop=True)
    df["quantity"] = df["quantity"].astype(int)
    df["revenue"] = df["quantity"] * df["unit_price"]
    df["month"] = df["date"].dt.to_period("M")
    products = pd.DataFrame({
        "product_code": ["PEN-01", "PEN-02", "NB-02", "BAG-01"],
        "product": ["Gel pen", "Pencil", "Notebook A5", "School bag"],
        "category": ["Writing", "Writing", "Paper", "Bags"],
    })
    return df.merge(products, on="product_code", how="left", validate="many_to_one")

sales = build()
by_product = (
    sales.groupby(["category", "product"])
    .agg(units=("quantity", "sum"), revenue=("revenue", "sum"))
    .sort_values("revenue", ascending=False)
)
by_product["share_pct"] = (by_product["revenue"] / by_product["revenue"].sum() * 100).round(1)
print(by_product)
print(sales.pivot_table(index="category", columns="month", values="revenue", aggfunc="sum", fill_value=0))
```

```text
                      units  revenue  share_pct
category product                               
Bags     School bag       7    175.0       50.3
Paper    Notebook A5     28    112.0       32.2
Writing  Gel pen         22     33.0        9.5
         Pencil          35     28.0        8.0
month     2026-01  2026-02  2026-03
category                           
Bags         25.0     75.0     75.0
Paper        32.0     24.0     56.0
Writing      15.0     28.0     18.0
```

School bags are only 7 of the 92 units sold but **50.3%** of revenue. Pens and pencils sell in large numbers (57 units) but bring in only 17.5% of the money (pivot tables page).

### Question 3: cities

```python
import io
import pandas as pd

def build():
    raw = pd.read_csv(io.StringIO("""order_id,date,customer,city,product_code,quantity,unit_price
1001,2026-01-04,Amina,Lahore,PEN-01,10,1.50
1002,2026-01-09,bilal ,karachi,NB-02,3,4.00
1003,2026-01-15,Chen,Lahore,BAG-01,1,25.00
1004,2026-01-21,Dara,Multan,PEN-01,,1.50
1005,2026-01-28,Amina,Lahore,NB-02,5,4.00
1006,2026-02-03,Eman,Islamabad,BAG-01,2,25.00
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1008,2026-02-14,Chen,lahore,NB-02,6,4.00
1009,2026-02-19,Faisal,Karachi,BAG-01,1,25.00
1010,2026-02-25,Amina,Lahore,PEN-02,15,0.80
1011,2026-03-02,Dara,Multan,NB-02,4,4.00
1012,2026-03-08,Eman,Islamabad,PEN-01,12,1.50
1013,2026-03-12,Bilal,Karachi,BAG-01,2,25.00
1014,2026-03-18,Gul,Lahore,NB-02,10,4.00
1015,2026-03-24,Amina,Lahore,BAG-01,1,25.00
1016,2026-03-30,Faisal,Karachi,PEN-01,-5,1.50
"""))
    df = raw.drop_duplicates().copy()
    df["date"] = pd.to_datetime(df["date"])
    df["customer"] = df["customer"].str.strip().str.title()
    df["city"] = df["city"].str.strip().str.title()
    df = df.dropna(subset=["quantity"])
    df = df[df["quantity"] > 0].reset_index(drop=True)
    df["quantity"] = df["quantity"].astype(int)
    df["revenue"] = df["quantity"] * df["unit_price"]
    df["month"] = df["date"].dt.to_period("M")
    products = pd.DataFrame({
        "product_code": ["PEN-01", "PEN-02", "NB-02", "BAG-01"],
        "product": ["Gel pen", "Pencil", "Notebook A5", "School bag"],
        "category": ["Writing", "Writing", "Paper", "Bags"],
    })
    return df.merge(products, on="product_code", how="left", validate="many_to_one")

sales = build()
cities = sales.groupby("city").agg(
    customers=("customer", "nunique"),
    orders=("order_id", "size"),
    revenue=("revenue", "sum"),
)
cities["revenue_per_customer"] = (cities["revenue"] / cities["customers"]).round(2)
cities["share_pct"] = (cities["revenue"] / cities["revenue"].sum() * 100).round(1)
print(cities.sort_values("revenue", ascending=False))
```

```text
           customers  orders  revenue  revenue_per_customer  share_pct
city                                                                  
Lahore             3       7    161.0                 53.67       46.3
Karachi            2       4    103.0                 51.50       29.6
Islamabad          1       2     68.0                 68.00       19.5
Multan             1       1     16.0                 16.00        4.6
```

Lahore brings in the most revenue overall, but Islamabad earns the most **per customer**, from a single customer. Karachi is a solid second.

### Question 4: best customers

```python
import io
import pandas as pd

def build():
    raw = pd.read_csv(io.StringIO("""order_id,date,customer,city,product_code,quantity,unit_price
1001,2026-01-04,Amina,Lahore,PEN-01,10,1.50
1002,2026-01-09,bilal ,karachi,NB-02,3,4.00
1003,2026-01-15,Chen,Lahore,BAG-01,1,25.00
1004,2026-01-21,Dara,Multan,PEN-01,,1.50
1005,2026-01-28,Amina,Lahore,NB-02,5,4.00
1006,2026-02-03,Eman,Islamabad,BAG-01,2,25.00
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1008,2026-02-14,Chen,lahore,NB-02,6,4.00
1009,2026-02-19,Faisal,Karachi,BAG-01,1,25.00
1010,2026-02-25,Amina,Lahore,PEN-02,15,0.80
1011,2026-03-02,Dara,Multan,NB-02,4,4.00
1012,2026-03-08,Eman,Islamabad,PEN-01,12,1.50
1013,2026-03-12,Bilal,Karachi,BAG-01,2,25.00
1014,2026-03-18,Gul,Lahore,NB-02,10,4.00
1015,2026-03-24,Amina,Lahore,BAG-01,1,25.00
1016,2026-03-30,Faisal,Karachi,PEN-01,-5,1.50
"""))
    df = raw.drop_duplicates().copy()
    df["date"] = pd.to_datetime(df["date"])
    df["customer"] = df["customer"].str.strip().str.title()
    df["city"] = df["city"].str.strip().str.title()
    df = df.dropna(subset=["quantity"])
    df = df[df["quantity"] > 0].reset_index(drop=True)
    df["quantity"] = df["quantity"].astype(int)
    df["revenue"] = df["quantity"] * df["unit_price"]
    df["month"] = df["date"].dt.to_period("M")
    products = pd.DataFrame({
        "product_code": ["PEN-01", "PEN-02", "NB-02", "BAG-01"],
        "product": ["Gel pen", "Pencil", "Notebook A5", "School bag"],
        "category": ["Writing", "Writing", "Paper", "Bags"],
    })
    return df.merge(products, on="product_code", how="left", validate="many_to_one")

sales = build()
end = pd.Timestamp("2026-03-31")
customers = sales.groupby("customer").agg(
    orders=("order_id", "size"),
    spend=("revenue", "sum"),
    last_order=("date", "max"),
)
customers["days_since_last"] = (end - customers["last_order"]).dt.days
customers["segment"] = pd.cut(customers["spend"], bins=[0, 20, 50, float("inf")],
                              labels=["low", "medium", "high"])
print(customers.sort_values("spend", ascending=False).drop(columns="last_order"))
print(customers["segment"].value_counts(sort=False))
```

```text
          orders  spend  days_since_last segment
customer                                        
Bilal          3   78.0               19    high
Amina          4   72.0                7    high
Eman           2   68.0               23    high
Chen           2   49.0               45  medium
Gul            1   40.0               13  medium
Faisal         1   25.0               40  medium
Dara           1   16.0               29     low
segment
low       1
medium    3
high      3
Name: count, dtype: int64
```

Bilal and Amina are the top spenders, and Amina orders most often (4 times) and most recently. Chen has not ordered for 45 days and Faisal for 40: candidates for a reminder email (binning page).

## Step 6: Write the report

Analysis is only useful when someone can act on it. A good report is short: the answers, the numbers behind them, and what you did to the data. Pandas can produce the key numbers directly:

```python
import io
import pandas as pd

def build():
    raw = pd.read_csv(io.StringIO("""order_id,date,customer,city,product_code,quantity,unit_price
1001,2026-01-04,Amina,Lahore,PEN-01,10,1.50
1002,2026-01-09,bilal ,karachi,NB-02,3,4.00
1003,2026-01-15,Chen,Lahore,BAG-01,1,25.00
1004,2026-01-21,Dara,Multan,PEN-01,,1.50
1005,2026-01-28,Amina,Lahore,NB-02,5,4.00
1006,2026-02-03,Eman,Islamabad,BAG-01,2,25.00
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1007,2026-02-10,Bilal,Karachi,PEN-02,20,0.80
1008,2026-02-14,Chen,lahore,NB-02,6,4.00
1009,2026-02-19,Faisal,Karachi,BAG-01,1,25.00
1010,2026-02-25,Amina,Lahore,PEN-02,15,0.80
1011,2026-03-02,Dara,Multan,NB-02,4,4.00
1012,2026-03-08,Eman,Islamabad,PEN-01,12,1.50
1013,2026-03-12,Bilal,Karachi,BAG-01,2,25.00
1014,2026-03-18,Gul,Lahore,NB-02,10,4.00
1015,2026-03-24,Amina,Lahore,BAG-01,1,25.00
1016,2026-03-30,Faisal,Karachi,PEN-01,-5,1.50
"""))
    df = raw.drop_duplicates().copy()
    df["date"] = pd.to_datetime(df["date"])
    df["customer"] = df["customer"].str.strip().str.title()
    df["city"] = df["city"].str.strip().str.title()
    df = df.dropna(subset=["quantity"])
    df = df[df["quantity"] > 0].reset_index(drop=True)
    df["quantity"] = df["quantity"].astype(int)
    df["revenue"] = df["quantity"] * df["unit_price"]
    df["month"] = df["date"].dt.to_period("M")
    products = pd.DataFrame({
        "product_code": ["PEN-01", "PEN-02", "NB-02", "BAG-01"],
        "product": ["Gel pen", "Pencil", "Notebook A5", "School bag"],
        "category": ["Writing", "Writing", "Paper", "Bags"],
    })
    return df.merge(products, on="product_code", how="left", validate="many_to_one")

sales = build()
monthly = sales.groupby("month")["revenue"].sum()
growth = (monthly.iloc[-1] / monthly.iloc[0] - 1) * 100
top_category = sales.groupby("category")["revenue"].sum().idxmax()
top_city = sales.groupby("city")["revenue"].sum().idxmax()
top_customer = sales.groupby("customer")["revenue"].sum().idxmax()

print("Q1 2026 SALES REPORT")
print(f"- Revenue: {sales['revenue'].sum():.2f} from {len(sales)} orders by {sales['customer'].nunique()} customers.")
print(f"- Monthly revenue grew {growth:.0f}% from {monthly.index[0]} to {monthly.index[-1]}.")
print(f"- {top_category} is the top category; {top_city} the top city; {top_customer} the top customer.")
print("- Data notes: removed 1 duplicate order, 1 order with no quantity and 1 return.")

sales.groupby("month")[["quantity", "revenue"]].sum().to_csv("monthly_summary.csv")
print(open("monthly_summary.csv").read().strip())
```

```text
Q1 2026 SALES REPORT
- Revenue: 348.00 from 14 orders by 7 customers.
- Monthly revenue grew 107% from 2026-01 to 2026-03.
- Bags is the top category; Lahore the top city; Bilal the top customer.
- Data notes: removed 1 duplicate order, 1 order with no quantity and 1 return.
month,quantity,revenue
2026-01,19,72.0
2026-02,44,127.0
2026-03,29,149.0
```

The last lines save the monthly table to a CSV file for the owner's spreadsheet (writing files page).

## Recommendations

Based on the numbers, a sensible short report to the owner would say:

1. **Sales are growing:** revenue rose every month and more than doubled (+107%) from January to March.
2. **Bags drive revenue:** they are half of all revenue (50.3%). Keep them in stock and feature them first.
3. **Pens and pencils sell in volume, not value:** consider bundles (a notebook plus pens) to raise the order value.
4. **Lahore is the biggest market; Karachi is close behind.** Islamabad has one high-value customer and may be worth testing with ads.
5. **Win back quiet customers** such as Chen and Faisal, who have not ordered for over five weeks, with a reminder or a discount.
6. **Data quality:** the export contains duplicates and returns recorded as negative quantities. Ask for returns in a separate file.

Notice that every recommendation is backed by a number you calculated, and the report says what was removed from the data.

## Extend the project

Try these on your own, using the same data:

- Count how many customers ordered in more than one month (`groupby("customer")["month"].nunique()`).
- Analyse the removed return (order 1016) separately: which product and city?
- Draw a stacked bar chart of revenue by month and category (charts page).
- Rewrite the steps as functions `load`, `clean`, `enrich` and `report`, so next quarter's file needs no changes.

## Summary

- Real analysis follows a workflow: **load → inspect → clean → enrich → analyse → report**.
- Inspect first and turn what you find into a written cleaning plan.
- Record every cleaning decision, because each one changes the results.
- Check merges with row counts and `validate`.
- Answer the questions with `groupby`, pivot tables, time comparisons and bins.
- Finish with a short report: findings, supporting numbers, data notes and next steps.

Congratulations on finishing the Pandas course! You can now load, clean, reshape, combine, summarise and chart real data, which are the everyday skills of a data analyst.

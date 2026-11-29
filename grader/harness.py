# Grading harness. Shared by the sandbox runner (server) and the
# in-browser Run (Pyodide). It only converts values; it never sees expected
# outputs, because those never leave the app server.
import json
import math

MAX_DEPTH = 40


def _num(x):
    if isinstance(x, float):
        if math.isnan(x):
            return {"__float__": "nan"}
        if math.isinf(x):
            return {"__float__": "inf" if x > 0 else "-inf"}
    return x


def to_jsonable(v, depth=0):
    """Turn a return value (incl. NumPy / Pandas objects) into plain JSON data."""
    if depth > MAX_DEPTH:
        raise TypeError("value is nested too deeply")
    if v is None or isinstance(v, (bool, str)):
        return v
    if isinstance(v, int):
        return v
    if isinstance(v, float):
        return _num(v)
    mod = type(v).__module__ or ""
    if mod.startswith("numpy"):
        if hasattr(v, "tolist"):
            return to_jsonable(v.tolist(), depth + 1)
        if hasattr(v, "item"):
            return to_jsonable(v.item(), depth + 1)
    if mod.startswith("pandas"):
        name = type(v).__name__
        if name == "DataFrame":
            d = v.to_dict(orient="split")
            return {
                "__dataframe__": {
                    "columns": to_jsonable(list(d["columns"]), depth + 1),
                    "index": to_jsonable(list(d["index"]), depth + 1),
                    "data": to_jsonable(d["data"], depth + 1),
                }
            }
        if name == "Series":
            return {
                "__series__": {
                    "index": to_jsonable(list(v.index), depth + 1),
                    "data": to_jsonable(list(v.values), depth + 1),
                }
            }
        if hasattr(v, "item"):
            try:
                return to_jsonable(v.item(), depth + 1)
            except Exception:
                pass
        return str(v)
    if isinstance(v, (list, tuple)):
        return [to_jsonable(x, depth + 1) for x in v]
    if isinstance(v, (set, frozenset)):
        items = [to_jsonable(x, depth + 1) for x in v]
        return {"__set__": sorted(items, key=lambda x: json.dumps(x, sort_keys=True))}
    if isinstance(v, dict):
        return {str(k): to_jsonable(val, depth + 1) for k, val in v.items()}
    raise TypeError(f"cannot return a value of type {type(v).__name__}")


def from_jsonable(v):
    """Rebuild test inputs (DataFrame/Series markers) before calling the function."""
    if isinstance(v, list):
        return [from_jsonable(x) for x in v]
    if isinstance(v, dict):
        if set(v) == {"__dataframe__"}:
            import pandas as pd

            d = v["__dataframe__"]
            return pd.DataFrame(d["data"], columns=d["columns"])
        if set(v) == {"__series__"}:
            import pandas as pd

            d = v["__series__"]
            return pd.Series(d["data"], index=d.get("index"))
        if set(v) == {"__float__"}:
            return float(v["__float__"])
        return {k: from_jsonable(x) for k, x in v.items()}
    return v


def call_solution(code, function, args):
    """Run the learner's code and call their function. Returns (ok, payload)."""
    namespace = {"__name__": "solution"}
    exec(compile(code, "solution.py", "exec"), namespace)
    fn = namespace.get(function)
    if not callable(fn):
        return False, {"error": "NameError", "message": f"Define a function named {function}()."}
    result = fn(*from_jsonable(args))
    return True, {"value": to_jsonable(result)}

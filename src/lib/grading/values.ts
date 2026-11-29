/**
 * Values that pass between the app and Python, and how two of them are compared.
 * Used on the server (Submit, the real verdict) and in the browser (Run, a preview).
 *
 * Python values are encoded by grader/harness.py:
 *   NaN/inf     -> {"__float__": "nan" | "inf" | "-inf"}
 *   set         -> {"__set__": [...]} (sorted)
 *   DataFrame   -> {"__dataframe__": {columns, index, data}}
 *   Series      -> {"__series__": {index, data}}
 */
import { z } from "zod";

export type JsonValue =
  null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

export const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.null(),
    z.boolean(),
    z.number(),
    z.string(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
);

export const compareOptionsSchema = z
  .object({
    /** Absolute and relative tolerance for floats. */
    float_tolerance: z.number().min(0).max(1).default(1e-6),
    /** Ignore the row index of DataFrames (compare columns and rows only). */
    ignore_index: z.boolean().default(false),
  })
  .strict();
export type CompareOptions = z.infer<typeof compareOptionsSchema>;

function isObject(v: JsonValue): v is { [key: string]: JsonValue } {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function floatOf(v: JsonValue): number | null {
  if (typeof v === "number") return v;
  if (isObject(v) && Object.keys(v).length === 1 && typeof v.__float__ === "string") {
    if (v.__float__ === "nan") return Number.NaN;
    if (v.__float__ === "inf") return Number.POSITIVE_INFINITY;
    if (v.__float__ === "-inf") return Number.NEGATIVE_INFINITY;
  }
  return null;
}

function numbersMatch(a: number, b: number, tol: number) {
  if (Number.isNaN(a) || Number.isNaN(b)) return Number.isNaN(a) && Number.isNaN(b);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return a === b;
  // Whole numbers must match exactly; tolerance is only for decimals.
  if (Number.isInteger(a) && Number.isInteger(b)) return a === b;
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}

function arraysMatch(a: JsonValue[], b: JsonValue[], opts: CompareOptions): boolean {
  return a.length === b.length && a.every((x, i) => valuesMatch(x, b[i]!, opts));
}

function field(o: JsonValue, key: string): JsonValue | undefined {
  return isObject(o) ? o[key] : undefined;
}

/** True when the learner's value (actual) equals the expected value. */
export function valuesMatch(
  expected: JsonValue,
  actual: JsonValue,
  opts: CompareOptions = compareOptionsSchema.parse({}),
): boolean {
  const fe = floatOf(expected);
  const fa = floatOf(actual);
  if (fe !== null || fa !== null) {
    return fe !== null && fa !== null && numbersMatch(fe, fa, opts.float_tolerance);
  }
  if (expected === null || typeof expected !== "object") return expected === actual;
  if (Array.isArray(expected)) return Array.isArray(actual) && arraysMatch(expected, actual, opts);
  if (!isObject(actual)) return false;

  if ("__dataframe__" in expected) {
    const e = field(expected, "__dataframe__");
    const a = field(actual, "__dataframe__");
    if (!isObject(e!) || a === undefined || !isObject(a)) return false;
    const cols = valuesMatch(e.columns ?? [], a.columns ?? null, opts);
    const data = valuesMatch(e.data ?? [], a.data ?? null, opts);
    const index = opts.ignore_index || valuesMatch(e.index ?? [], a.index ?? null, opts);
    return cols && data && index;
  }
  if ("__series__" in expected) {
    const e = field(expected, "__series__");
    const a = field(actual, "__series__");
    if (!isObject(e!) || a === undefined || !isObject(a)) return false;
    const data = valuesMatch(e.data ?? [], a.data ?? null, opts);
    const index = opts.ignore_index || valuesMatch(e.index ?? [], a.index ?? null, opts);
    return data && index;
  }
  const keys = Object.keys(expected);
  if (keys.length !== Object.keys(actual).length) return false;
  return keys.every((k) => k in actual && valuesMatch(expected[k]!, actual[k]!, opts));
}

/** A short, readable Python-like rendering for the results panel. */
export function formatValue(v: JsonValue, max = 600): string {
  const text = render(v);
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

function render(v: JsonValue): string {
  if (typeof v === "number") return String(v).replace("Infinity", "inf");
  const f = floatOf(v);
  if (f !== null) return Number.isNaN(f) ? "nan" : String(f).replace("Infinity", "inf");
  if (v === null) return "None";
  if (typeof v === "boolean") return v ? "True" : "False";
  if (typeof v === "string") return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(render).join(", ")}]`;
  if ("__set__" in v && Array.isArray(v.__set__)) return `{${v.__set__.map(render).join(", ")}}`;
  if ("__dataframe__" in v && isObject(v.__dataframe__)) {
    const d = v.__dataframe__;
    const cols = Array.isArray(d.columns) ? d.columns.map(render).join(" | ") : "";
    const rows = Array.isArray(d.data)
      ? d.data.map((r) => (Array.isArray(r) ? r.map(render).join(" | ") : render(r)))
      : [];
    return `DataFrame\n${cols}\n${rows.join("\n")}`;
  }
  if ("__series__" in v && isObject(v.__series__)) {
    const s = v.__series__;
    const idx = Array.isArray(s.index) ? s.index : [];
    const data = Array.isArray(s.data) ? s.data : [];
    return `Series\n${data.map((x, i) => `${render(idx[i] ?? i)}: ${render(x)}`).join("\n")}`;
  }
  return `{${Object.entries(v)
    .map(([k, x]) => `${JSON.stringify(k)}: ${render(x)}`)
    .join(", ")}}`;
}

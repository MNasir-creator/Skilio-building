/**
 * Where the browser loads Python (Pyodide) for Run. Pinned to one version.
 * Pyodide 314.0.8 = Python 3.14, with NumPy 2.4 and Pandas 3.0 available.
 */
export const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

/** Run (in the browser) stops after this long. Submit has its own server-side limits. */
export const RUN_TIMEOUT_MS = 10_000;
/** First-time Python + package download may take a while on slow connections. */
export const RUN_LOAD_TIMEOUT_MS = 120_000;
/** Printed output shown per test in Run. */
export const RUN_MAX_STDOUT_CHARS = 10_000;

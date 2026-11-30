import { describe, expect, it } from "vitest";
import { parseThemePreference, resolveTheme, themeInitScript } from "@/lib/theme";

describe("theme", () => {
  it("falls back to system for unknown stored values", () => {
    expect(parseThemePreference("purple")).toBe("system");
    expect(parseThemePreference(null)).toBe("system");
    expect(parseThemePreference("dark")).toBe("dark");
  });

  it("resolves system preference from the OS setting", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("init script applies the stored theme before paint", () => {
    localStorage.setItem("skilio-theme", "dark");
    new Function(themeInitScript)();
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    localStorage.setItem("skilio-theme", "light");
    new Function(themeInitScript)();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

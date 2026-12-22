import { afterEach, describe, expect, it, vi } from "vitest";

import {
  THEME_STORAGE_KEY,
  applyTheme,
  readThemePreference,
  resolveTheme,
  saveThemePreference,
} from "@/lib/theme.js";

function addThemeColorMeta() {
  const meta = document.createElement("meta");
  meta.name = "theme-color";
  meta.content = "#000000";
  document.head.appendChild(meta);
  return meta;
}

describe("theme preference", () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("defaults to system when nothing is stored", () => {
    expect(readThemePreference()).toBe("system");
  });

  it("reads back a saved preference", () => {
    saveThemePreference("dark");

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(readThemePreference()).toBe("dark");
  });

  it("falls back to system on an unknown stored value", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "sepia");

    expect(readThemePreference()).toBe("system");
  });

  it("falls back to system when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });

    expect(readThemePreference()).toBe("system");
  });

  it("does not throw when storage refuses a write", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });

    expect(() => saveThemePreference("light")).not.toThrow();
  });
});

describe("resolveTheme", () => {
  it("follows the system only when the preference is system", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });
});

describe("applyTheme", () => {
  afterEach(() => {
    document.head.innerHTML = "";
    document.documentElement.className = "";
  });

  it("marks the root and the browser chrome with the theme", () => {
    const meta = addThemeColorMeta();

    applyTheme(document, "light");

    expect(document.documentElement).not.toHaveClass("dark");
    expect(document.documentElement.style.colorScheme).toBe("light");
    expect(meta.content).toBe("#f1f2f3");

    applyTheme(document, "dark");

    expect(document.documentElement).toHaveClass("dark");
    expect(meta.content).toBe("#000000");
  });

  it("drops the transition freeze after the next frame", async () => {
    applyTheme(document, "dark");
    expect(document.head.querySelectorAll("style")).toHaveLength(1);

    await new Promise((resolve) => requestAnimationFrame(resolve));

    expect(document.head.querySelectorAll("style")).toHaveLength(0);
  });
});

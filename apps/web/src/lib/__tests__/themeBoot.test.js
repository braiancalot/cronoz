import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  THEME_STORAGE_KEY,
  applyTheme,
  readThemePreference,
  resolveTheme,
} from "@/lib/theme.js";

const bootScript = readFileSync(
  path.resolve(__dirname, "../../../public/theme-boot.js"),
  "utf8",
);

function readRenderedTheme() {
  const root = document.documentElement;
  return {
    isDark: root.classList.contains("dark"),
    colorScheme: root.style.colorScheme,
    themeColor: document.querySelector('meta[name="theme-color"]').content,
  };
}

function resetDocument() {
  document.documentElement.className = "";
  document.documentElement.style.colorScheme = "";
  document.head.innerHTML = '<meta name="theme-color" content="#000000" />';
}

function stubSystemTheme(prefersDark) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: prefersDark })),
  );
}

const STORED_VALUES = [null, "system", "light", "dark", "sepia"];

describe("theme-boot.js", () => {
  beforeEach(resetDocument);

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  describe.each([true, false])("with the system in dark: %s", (prefersDark) => {
    it.each(STORED_VALUES)("renders %s like lib/theme.js", (stored) => {
      stubSystemTheme(prefersDark);
      if (stored) localStorage.setItem(THEME_STORAGE_KEY, stored);

      new Function(bootScript)();
      const booted = readRenderedTheme();

      resetDocument();
      applyTheme(document, resolveTheme(readThemePreference(), prefersDark));

      expect(booted).toEqual(readRenderedTheme());
    });
  });
});

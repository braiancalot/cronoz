import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

import { AppearanceCard } from "@/components/AppearanceCard.jsx";
import { THEME_STORAGE_KEY } from "@/lib/theme.js";
import { ThemeProvider } from "@/providers/ThemeProvider.jsx";

function makeFakeColorScheme(prefersDark) {
  const listeners = new Set();
  const colorScheme = {
    prefersDark,
    matchMedia: vi.fn(() => ({
      get matches() {
        return colorScheme.prefersDark;
      },
      addEventListener: (type, listener) => listeners.add(listener),
      removeEventListener: (type, listener) => listeners.delete(listener),
    })),
    switchTo(nextPrefersDark) {
      colorScheme.prefersDark = nextPrefersDark;
      listeners.forEach((listener) => listener({ matches: nextPrefersDark }));
    },
  };
  return colorScheme;
}

function renderCard() {
  render(
    <ThemeProvider>
      <AppearanceCard />
    </ThemeProvider>,
  );
}

const root = document.documentElement;

describe("AppearanceCard", () => {
  let colorScheme;

  beforeEach(() => {
    colorScheme = makeFakeColorScheme(false);
    vi.stubGlobal("matchMedia", colorScheme.matchMedia);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    root.className = "";
  });

  it("starts on Automático and follows the system", () => {
    colorScheme.prefersDark = true;
    renderCard();

    expect(screen.getByRole("radio", { name: "Automático" })).toBeChecked();
    expect(root).toHaveClass("dark");
  });

  it("switches live when the system theme changes in Automático", () => {
    renderCard();

    act(() => colorScheme.switchTo(true));

    expect(root).toHaveClass("dark");
  });

  it("applies and stores a forced theme", () => {
    renderCard();

    fireEvent.click(screen.getByRole("radio", { name: "Escuro" }));

    expect(root).toHaveClass("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("ignores the system while a theme is forced", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    renderCard();

    act(() => colorScheme.switchTo(true));

    expect(screen.getByRole("radio", { name: "Claro" })).toBeChecked();
    expect(root).not.toHaveClass("dark");
  });
});

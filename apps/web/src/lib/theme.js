export const THEME_STORAGE_KEY = "theme";
export const THEME_PREFERENCES = ["system", "light", "dark"];
export const DARK_QUERY = "(prefers-color-scheme: dark)";

const THEME_COLORS = { light: "#f1f2f3", dark: "#000000" };

export function readThemePreference() {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return THEME_PREFERENCES.includes(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

export function saveThemePreference(preference) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage can be unavailable (private mode); the choice lasts this session.
  }
}

export function resolveTheme(preference, prefersDark) {
  if (preference === "system") return prefersDark ? "dark" : "light";
  return preference;
}

function withoutTransitions(document, change) {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(style);
  change();
  document.defaultView.getComputedStyle(document.body).opacity;
  document.defaultView.requestAnimationFrame(() => style.remove());
}

export function markTheme(root, theme) {
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function applyTheme(document, theme) {
  withoutTransitions(document, () => {
    markTheme(document.documentElement, theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLORS[theme]);
  });
}

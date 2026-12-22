import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  DARK_QUERY,
  applyTheme,
  readThemePreference,
  resolveTheme,
  saveThemePreference,
} from "@/lib/theme.js";

const ThemeContext = createContext({
  preference: "system",
  theme: "dark",
  setPreference: () => {},
});

function usePrefersDark() {
  const [prefersDark, setPrefersDark] = useState(
    () => window.matchMedia(DARK_QUERY).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY);
    const onChange = (event) => setPrefersDark(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return prefersDark;
}

export function ThemeProvider({ children }) {
  const [preference, setStoredPreference] = useState(() =>
    readThemePreference(),
  );
  const prefersDark = usePrefersDark();
  const theme = resolveTheme(preference, prefersDark);

  useEffect(() => {
    applyTheme(document, theme);
  }, [theme]);

  const setPreference = useCallback((next) => {
    saveThemePreference(next);
    setStoredPreference(next);
  }, []);

  const value = useMemo(
    () => ({ preference, theme, setPreference }),
    [preference, theme, setPreference],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

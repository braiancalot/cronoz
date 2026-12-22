// Runs before first paint. MUST stay in step with src/lib/theme.js.
(function bootTheme() {
  var preference = "system";
  try {
    preference = localStorage.getItem("theme") || "system";
  } catch (error) {
    preference = "system";
  }
  var prefersDark =
    !!window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme =
    preference === "light" || preference === "dark"
      ? preference
      : prefersDark
        ? "dark"
        : "light";
  var root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    .setAttribute("content", theme === "dark" ? "#000000" : "#f1f2f3");
})();

const KEY = "tf-theme";

export function getInitialDark(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
  } catch {
    /* ignore */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(KEY, dark ? "dark" : "light");
  } catch {
    /* ignore */
  }
}

// Apply as early as possible to avoid flash
if (typeof document !== "undefined") {
  applyTheme(getInitialDark());
}

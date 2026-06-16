import type { Shelf } from "./db";

export type Prefs = {
  theme: "light" | "dark";
  defaultShelf: Shelf;
  resultsPerPage: number;
  lastQuery: string;
};

const KEY = "book-explorer:prefs";

export const defaultPrefs: Prefs = {
  theme: "light",
  defaultShelf: "want",
  resultsPerPage: 20,
  lastQuery: "",
};

export function loadPrefs(): Prefs {
  if (typeof window === "undefined") return defaultPrefs;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultPrefs;
    return { ...defaultPrefs, ...JSON.parse(raw) };
  } catch {
    return defaultPrefs;
  }
}

export function savePrefs(prefs: Prefs): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(prefs));
  window.dispatchEvent(new CustomEvent("prefs:changed"));
}

export function applyTheme(theme: "light" | "dark") {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

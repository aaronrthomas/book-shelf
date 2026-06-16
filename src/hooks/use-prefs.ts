import { useEffect, useState, useCallback } from "react";
import { loadPrefs, savePrefs, applyTheme, type Prefs } from "@/lib/prefs";

export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(() => loadPrefs());

  useEffect(() => {
    applyTheme(prefs.theme);
  }, [prefs.theme]);

  useEffect(() => {
    const sync = () => setPrefs(loadPrefs());
    window.addEventListener("storage", sync);
    window.addEventListener("prefs:changed", sync as EventListener);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("prefs:changed", sync as EventListener);
    };
  }, []);

  const update = useCallback((patch: Partial<Prefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      savePrefs(next);
      return next;
    });
  }, []);

  return { prefs, update };
}

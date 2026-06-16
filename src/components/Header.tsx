import { Link } from "@tanstack/react-router";
import { BookOpen, Library, Settings as SettingsIcon, Moon, Sun } from "lucide-react";
import { usePrefs } from "@/hooks/use-prefs";
import { Button } from "@/components/ui/button";

export function Header() {
  const { prefs, update } = usePrefs();
  return (
    <header className="border-b border-border bg-paper/80 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2 group">
          <BookOpen className="h-6 w-6 text-primary" />
          <span className="font-serif text-2xl font-semibold tracking-tight">
            Marginalia
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2 text-sm">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            activeProps={{ className: "bg-secondary" }}
            className="px-3 py-2 rounded-md hover:bg-secondary transition-colors"
          >
            Discover
          </Link>
          <Link
            to="/shelf"
            activeProps={{ className: "bg-secondary" }}
            className="px-3 py-2 rounded-md hover:bg-secondary transition-colors inline-flex items-center gap-1.5"
          >
            <Library className="h-4 w-4" /> Shelf
          </Link>
          <Link
            to="/settings"
            activeProps={{ className: "bg-secondary" }}
            className="px-3 py-2 rounded-md hover:bg-secondary transition-colors inline-flex items-center gap-1.5"
            aria-label="Settings"
          >
            <SettingsIcon className="h-4 w-4" />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() =>
              update({ theme: prefs.theme === "dark" ? "light" : "dark" })
            }
          >
            {prefs.theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
        </nav>
      </div>
    </header>
  );
}

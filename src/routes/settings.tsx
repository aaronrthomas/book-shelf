import { createFileRoute } from "@tanstack/react-router";
import { usePrefs } from "@/hooks/use-prefs";
import { useNotifications } from "@/hooks/use-notifications";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { Shelf } from "@/lib/db";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Marginalia" },
      { name: "description", content: "Customize your Marginalia preferences: theme, default shelf, and notifications." },
      { property: "og:title", content: "Settings — Marginalia" },
      { property: "og:description", content: "Customize your reading preferences." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { prefs, update } = usePrefs();
  const { permission, request } = useNotifications();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 space-y-10">
      <header>
        <h1 className="font-serif text-3xl font-semibold">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Preferences are stored in localStorage on this device.
        </p>
      </header>

      <section className="space-y-3">
        <Label>Theme</Label>
        <Select
          value={prefs.theme}
          onValueChange={(v) => update({ theme: v as "light" | "dark" })}
        >
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="light">Light (paper)</SelectItem>
            <SelectItem value="dark">Dark (reading lamp)</SelectItem>
          </SelectContent>
        </Select>
      </section>

      <section className="space-y-3">
        <Label>Default shelf when saving</Label>
        <Select
          value={prefs.defaultShelf}
          onValueChange={(v) => update({ defaultShelf: v as Shelf })}
        >
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="want">Want to read</SelectItem>
            <SelectItem value="reading">Reading</SelectItem>
            <SelectItem value="finished">Finished</SelectItem>
          </SelectContent>
        </Select>
      </section>

      <section className="space-y-3">
        <Label>Results per page</Label>
        <Select
          value={String(prefs.resultsPerPage)}
          onValueChange={(v) => update({ resultsPerPage: Number(v) })}
        >
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="20">20</SelectItem>
            <SelectItem value="40">40</SelectItem>
          </SelectContent>
        </Select>
      </section>

      <section className="space-y-3">
        <Label>Notifications</Label>
        <p className="text-sm text-muted-foreground">
          Permission status:{" "}
          <span className="font-medium text-foreground">{permission}</span>
        </p>
        {permission === "default" && (
          <Button variant="outline" onClick={() => request()}>
            Request permission
          </Button>
        )}
        {permission === "denied" && (
          <p className="text-sm text-destructive">
            Notifications are blocked. Re-enable them in your browser site settings.
          </p>
        )}
      </section>

      <section className="space-y-3 border-t border-border pt-8">
        <h2 className="font-serif text-xl">Web APIs in this app</h2>
        <ul className="text-sm text-muted-foreground space-y-1.5 list-disc pl-5">
          <li><strong>fetch</strong> — Open Library search & work detail</li>
          <li><strong>IndexedDB</strong> — your saved shelves</li>
          <li><strong>localStorage</strong> — these preferences</li>
          <li><strong>Geolocation</strong> — “Where am I?” on the home page</li>
          <li><strong>Web Share</strong> — share a book via the native sheet</li>
          <li><strong>Clipboard</strong> — copy citations</li>
          <li><strong>Notifications</strong> — optional reading reminders</li>
        </ul>
      </section>
    </div>
  );
}

# Book Explorer

A polished single-page web app that lets users search books via the Open Library API, build a personal reading list, and showcases several browser Web APIs.

## Features

1. **Search & browse** — Query Open Library (`https://openlibrary.org/search.json?q=...`) with debounced input, paginated results, cover thumbnails, author, year, and subject tags.
2. **Book details panel** — Click a result to open a detail drawer with description (fetched from `/works/{id}.json`), subjects, and action buttons.
3. **Reading list (IndexedDB)** — Save books to "Want to read", "Reading", or "Finished" shelves. Larger structured dataset persisted in IndexedDB via a tiny wrapper (no external lib).
4. **Preferences (localStorage)** — Theme (light/dark), default shelf, results-per-page, last search query. Restored on load.
5. **Geolocation API** — "Find my local library" button: gets coords, queries Open Library's library search nearby (or shows nearest big-city libraries via reverse-geocode against Open-Meteo's free geocoding API). Cached.
6. **Web Share API** — Share a book (title + Open Library link) via native share sheet, with Clipboard fallback when unsupported.
7. **Clipboard API** — "Copy citation" button copies a formatted citation string; toast confirms.
8. **Notifications API** — Optional reading reminders: user requests permission, sets a reminder, browser notification fires (using `setTimeout` while tab is open — documented limitation).

## Pages / Routes

- `/` — Search + results grid (homepage)
- `/shelf` — Reading list with tabs for the three shelves
- `/book/$workId` — Detail page (sharable URL, og tags from loader data)
- `/settings` — Preferences panel

All routes under TanStack Start file-based routing in `src/routes/`.

## Technical Details

- **Stack**: TanStack Start + Tailwind + shadcn (already set up). No backend / Lovable Cloud needed — fully client-side.
- **API client**: small `src/lib/openlibrary.ts` with typed fetch helpers; React Query for caching search results.
- **IndexedDB**: `src/lib/db.ts` thin wrapper exposing `getAll`, `put`, `delete`, `getByShelf` over a single `books` object store keyed by `workId`.
- **localStorage**: `src/lib/prefs.ts` with typed get/set + a `usePrefs` hook syncing across tabs via `storage` event.
- **Web API hooks**: `useGeolocation`, `useShare`, `useClipboard`, `useNotifications` in `src/hooks/`, each gracefully degrading when the API is unavailable.
- **Design**: clean editorial book-library aesthetic — serif display headings, warm paper background, card grid with cover art. Single distinctive direction (not generic).
- **SEO**: per-route `head()` with unique title/description; book detail page derives og:image from cover URL in loader.
- **Error/empty states**: each route defines `errorComponent` + `notFoundComponent`; empty shelves show illustrated prompts.

## Out of Scope

- User accounts / sync across devices (purely local).
- Service worker / offline (can be added later).
- Push notifications (only foreground Notification API).
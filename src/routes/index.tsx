import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, MapPin, Loader2 } from "lucide-react";
import { searchBooks } from "@/lib/openlibrary";
import { BookCard } from "@/components/BookCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/hooks/use-prefs";
import { useGeolocation } from "@/hooks/use-geolocation";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Marginalia — Discover books" },
      { name: "description", content: "Search millions of books from Open Library and build your personal reading shelf." },
      { property: "og:title", content: "Marginalia — Discover books" },
      { property: "og:description", content: "Search millions of books from Open Library and build your personal reading shelf." },
    ],
  }),
  component: Index,
});

const SUGGESTIONS = ["Ursula K. Le Guin", "Italo Calvino", "octavia butler", "haruki murakami", "borges"];

function useDebounced<T>(value: T, ms = 400): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Index() {
  const { prefs, update } = usePrefs();
  const [q, setQ] = useState(prefs.lastQuery);
  const [page, setPage] = useState(1);
  const debounced = useDebounced(q.trim(), 400);
  const geo = useGeolocation();

  useEffect(() => {
    if (debounced && debounced !== prefs.lastQuery) {
      update({ lastQuery: debounced });
      setPage(1);
    }
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  const query = useQuery({
    queryKey: ["search", debounced, page, prefs.resultsPerPage],
    queryFn: () => searchBooks(debounced, page, prefs.resultsPerPage),
    enabled: debounced.length > 0,
    staleTime: 60_000,
  });

  const total = query.data?.numFound ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / prefs.resultsPerPage));

  const placeQuery = useMemo(() => {
    if (geo.state.status !== "ok") return null;
    return `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${geo.state.lat}&longitude=${geo.state.lon}&count=1&language=en&format=json`;
  }, [geo.state]);

  const place = useQuery<{ results?: { name: string; admin1?: string; country?: string }[] }>({
    queryKey: ["reverse-geo", placeQuery],
    queryFn: async () => {
      const r = await fetch(placeQuery!);
      return r.json();
    },
    enabled: !!placeQuery,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight">
          Find your next chapter.
        </h1>
        <p className="mt-3 text-muted-foreground">
          Search millions of books from Open Library. Save favorites to your shelf —
          everything stays in your browser.
        </p>
      </section>

      <div className="relative max-w-2xl mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Title, author, subject…"
          className="pl-10 h-12 text-base bg-card"
          aria-label="Search books"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="text-muted-foreground">Try:</span>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setQ(s)}
            className="px-2.5 py-1 rounded-full border border-border hover:bg-secondary transition-colors"
          >
            {s}
          </button>
        ))}
        <Button
          variant="ghost"
          size="sm"
          className="text-xs"
          onClick={() => geo.request()}
        >
          <MapPin className="h-3.5 w-3.5 mr-1" />
          {geo.state.status === "loading" ? "Locating…" : "Where am I?"}
        </Button>
        {geo.state.status === "ok" && place.data?.results?.[0] && (
          <span className="text-muted-foreground">
            Reading from {place.data.results[0].name}
            {place.data.results[0].country ? `, ${place.data.results[0].country}` : ""}
          </span>
        )}
        {geo.state.status === "error" && (
          <span className="text-destructive">{geo.state.message}</span>
        )}
      </div>

      <div className="mt-10">
        {!debounced && (
          <p className="text-center text-muted-foreground">
            Type something above to begin browsing.
          </p>
        )}

        {query.isFetching && (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {query.isError && (
          <p className="text-center text-destructive py-12">
            Couldn't reach Open Library. Try again.
          </p>
        )}

        {query.data && (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              {total.toLocaleString()} results
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-5 gap-y-8">
              {query.data.docs.map((d) => (
                <BookCard key={d.key} doc={d} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex justify-center gap-2">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="px-3 py-2 text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

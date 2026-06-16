import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Library } from "lucide-react";
import { useShelfBooks } from "@/hooks/use-shelf-books";
import { coverUrl } from "@/lib/openlibrary";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { Shelf } from "@/lib/db";

export const Route = createFileRoute("/shelf")({
  head: () => ({
    meta: [
      { title: "Your shelf — Marginalia" },
      { name: "description", content: "Your saved books, organized into Want to read, Reading, and Finished shelves." },
      { property: "og:title", content: "Your shelf — Marginalia" },
      { property: "og:description", content: "Your personal reading list, stored privately in your browser." },
    ],
  }),
  component: ShelfPage,
});

const SHELVES: { value: Shelf; label: string }[] = [
  { value: "want", label: "Want to read" },
  { value: "reading", label: "Reading" },
  { value: "finished", label: "Finished" },
];

function ShelfPage() {
  const { books, loading } = useShelfBooks();
  const [tab, setTab] = useState<Shelf>("want");

  const grouped = useMemo(() => {
    const g: Record<Shelf, typeof books> = { want: [], reading: [], finished: [] };
    for (const b of books) g[b.shelf].push(b);
    for (const k of Object.keys(g) as Shelf[]) g[k].sort((a, b) => b.addedAt - a.addedAt);
    return g;
  }, [books]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-end justify-between flex-wrap gap-2 mb-8">
        <div>
          <h1 className="font-serif text-4xl font-semibold">Your shelf</h1>
          <p className="text-muted-foreground mt-1">
            {books.length} {books.length === 1 ? "book" : "books"} saved locally
          </p>
        </div>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : books.length === 0 ? (
        <EmptyShelf />
      ) : (
        <Tabs value={tab} onValueChange={(v) => setTab(v as Shelf)}>
          <TabsList>
            {SHELVES.map((s) => (
              <TabsTrigger key={s.value} value={s.value}>
                {s.label}
                <span className="ml-2 text-xs text-muted-foreground">
                  {grouped[s.value].length}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          {SHELVES.map((s) => (
            <TabsContent key={s.value} value={s.value} className="mt-8">
              {grouped[s.value].length === 0 ? (
                <p className="text-muted-foreground py-12 text-center">
                  Nothing in {s.label.toLowerCase()} yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-5 gap-y-8">
                  {grouped[s.value].map((b) => {
                    const cover = coverUrl(b.coverId, "M");
                    return (
                      <Link
                        to="/book/$workId"
                        params={{ workId: b.workId }}
                        key={b.workId}
                        className="group flex flex-col gap-3"
                      >
                        <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-secondary shadow-sm ring-1 ring-border transition-all group-hover:shadow-lg group-hover:-translate-y-0.5">
                          {cover ? (
                            <img src={cover} alt={b.title} className="h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center p-3 text-center font-serif text-sm text-muted-foreground">
                              {b.title}
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-serif text-base font-medium leading-snug line-clamp-2">{b.title}</h3>
                          <p className="text-xs text-muted-foreground line-clamp-1">
                            {b.authors[0] ?? "Unknown author"}
                            {b.year ? ` · ${b.year}` : ""}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}

function EmptyShelf() {
  return (
    <div className="text-center py-20 border border-dashed border-border rounded-lg bg-paper/50">
      <Library className="h-10 w-10 mx-auto text-muted-foreground" />
      <h2 className="font-serif text-xl mt-4">Your shelf is empty</h2>
      <p className="text-muted-foreground mt-2">
        Find a book you like and save it from its detail page.
      </p>
      <Link
        to="/"
        className="inline-block mt-6 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium"
      >
        Discover books
      </Link>
    </div>
  );
}

import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { coverUrl, describe, fetchWork } from "@/lib/openlibrary";
import { BookActions } from "@/components/BookActions";

export const Route = createFileRoute("/book/$workId")({
  head: ({ params }) => ({
    meta: [
      { title: `Book · ${params.workId} — Marginalia` },
      { name: "description", content: "Book details from Open Library." },
      { property: "og:title", content: "Book details — Marginalia" },
      { property: "og:description", content: "Open Library book details and reading actions." },
    ],
  }),
  component: BookDetail,
  errorComponent: ({ error, reset }) => {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-2xl">Couldn't load this book</h1>
        <p className="text-muted-foreground mt-2">{error.message}</p>
        <button
          onClick={reset}
          className="mt-6 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm"
        >
          Try again
        </button>
      </div>
    );
  },
});

function BookDetail() {
  const { workId } = Route.useParams();
  const router = useRouter();

  const work = useQuery({
    queryKey: ["work", workId],
    queryFn: () => fetchWork(workId),
    staleTime: 5 * 60_000,
  });

  if (work.isLoading) {
    return (
      <div className="flex justify-center py-32">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (work.isError || !work.data) {
    throw work.error ?? new Error("Failed to load");
  }

  const w = work.data;
  const cover = coverUrl(w.covers?.[0], "L");
  const desc = describe(w);
  const year = w.first_publish_date ? Number(w.first_publish_date.match(/\d{4}/)?.[0]) : undefined;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <button
        onClick={() => router.history.back()}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="grid md:grid-cols-[260px_1fr] gap-8 md:gap-10 items-start">
        <div className="aspect-[2/3] w-full max-w-[260px] mx-auto md:mx-0 overflow-hidden rounded-md bg-secondary shadow-md ring-1 ring-border">
          {cover ? (
            <img src={cover} alt={w.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-4 text-center font-serif text-muted-foreground">
              {w.title}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
              {w.title}
            </h1>
            {year && (
              <p className="mt-2 text-muted-foreground">First published {year}</p>
            )}
          </div>

          <BookActions
            workId={workId}
            title={w.title}
            authors={[]}
            year={year}
            coverId={w.covers?.[0]}
          />

          {desc && (
            <div className="prose prose-stone max-w-none">
              <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
                {desc.length > 800 ? desc.slice(0, 800) + "…" : desc}
              </p>
            </div>
          )}

          {w.subjects && w.subjects.length > 0 && (
            <div>
              <h2 className="font-serif text-lg mb-2">Subjects</h2>
              <div className="flex flex-wrap gap-1.5">
                {w.subjects.slice(0, 20).map((s) => (
                  <span
                    key={s}
                    className="text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Source:{" "}
            <a
              className="underline"
              target="_blank"
              rel="noreferrer"
              href={`https://openlibrary.org/works/${workId}`}
            >
              openlibrary.org/works/{workId}
            </a>
          </p>

          <div>
            <Link to="/shelf" className="text-sm text-primary underline">
              View your shelf →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

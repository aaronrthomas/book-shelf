import { Link } from "@tanstack/react-router";
import { coverUrl, workIdFromKey, type SearchDoc } from "@/lib/openlibrary";

export function BookCard({ doc }: { doc: SearchDoc }) {
  const workId = workIdFromKey(doc.key);
  const cover = coverUrl(doc.cover_i, "M");
  return (
    <Link
      to="/book/$workId"
      params={{ workId }}
      className="group flex flex-col gap-3"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-md bg-secondary shadow-sm ring-1 ring-border transition-all group-hover:shadow-lg group-hover:-translate-y-0.5">
        {cover ? (
          <img
            src={cover}
            alt={`Cover of ${doc.title}`}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-3 text-center font-serif text-sm text-muted-foreground">
            {doc.title}
          </div>
        )}
      </div>
      <div className="space-y-1">
        <h3 className="font-serif text-base font-medium leading-snug line-clamp-2">
          {doc.title}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-1">
          {doc.author_name?.[0] ?? "Unknown author"}
          {doc.first_publish_year ? ` · ${doc.first_publish_year}` : ""}
        </p>
      </div>
    </Link>
  );
}

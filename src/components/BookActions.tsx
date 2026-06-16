import { useEffect, useState } from "react";
import { BookmarkPlus, BookmarkCheck, Trash2, Share2, Copy, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  deleteBook,
  getBook,
  putBook,
  type Shelf,
  type ShelfBook,
} from "@/lib/db";
import { useShare } from "@/hooks/use-share";
import { useClipboard } from "@/hooks/use-clipboard";
import { useNotifications } from "@/hooks/use-notifications";
import { usePrefs } from "@/hooks/use-prefs";
import { toast } from "sonner";

const shelfLabel: Record<Shelf, string> = {
  want: "Want to read",
  reading: "Reading",
  finished: "Finished",
};

type Props = {
  workId: string;
  title: string;
  authors: string[];
  year?: number;
  coverId?: number;
};

export function BookActions({ workId, title, authors, year, coverId }: Props) {
  const [saved, setSaved] = useState<ShelfBook | null>(null);
  const { prefs } = usePrefs();
  const { share, canShare } = useShare();
  const { copy } = useClipboard();
  const { schedule } = useNotifications();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const b = await getBook(workId);
      if (!cancelled) setSaved(b ?? null);
    };
    load();
    const onChange = () => load();
    window.addEventListener("books:changed", onChange);
    return () => {
      cancelled = true;
      window.removeEventListener("books:changed", onChange);
    };
  }, [workId]);

  const url = `${typeof window !== "undefined" ? window.location.origin : ""}/book/${workId}`;
  const citation = `${authors.join(", ") || "Unknown"}. ${year ? `(${year}). ` : ""}${title}. Open Library, https://openlibrary.org/works/${workId}.`;

  const addOrUpdate = async (shelf: Shelf) => {
    await putBook({
      workId,
      title,
      authors,
      year,
      coverId,
      shelf,
      addedAt: saved?.addedAt ?? Date.now(),
    });
    toast.success(`Added to ${shelfLabel[shelf]}`);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {saved ? (
          <>
            <Select
              value={saved.shelf}
              onValueChange={(v) => addOrUpdate(v as Shelf)}
            >
              <SelectTrigger className="w-44">
                <BookmarkCheck className="h-4 w-4 mr-1 text-primary" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="want">Want to read</SelectItem>
                <SelectItem value="reading">Reading</SelectItem>
                <SelectItem value="finished">Finished</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              aria-label="Remove from shelf"
              onClick={async () => {
                await deleteBook(workId);
                toast.success("Removed from shelf");
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <Button onClick={() => addOrUpdate(prefs.defaultShelf)}>
            <BookmarkPlus className="h-4 w-4 mr-2" />
            Save to {shelfLabel[prefs.defaultShelf]}
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => share({ title, text: `Check out ${title}`, url })}
        >
          <Share2 className="h-4 w-4 mr-2" />
          {canShare ? "Share" : "Share link"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => copy(citation, "Citation copied")}
        >
          <Copy className="h-4 w-4 mr-2" />
          Copy citation
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            schedule(
              "Time to read",
              `Continue: ${title}`,
              30 * 60 * 1000,
            )
          }
        >
          <Bell className="h-4 w-4 mr-2" />
          Remind in 30 min
        </Button>
      </div>
    </div>
  );
}

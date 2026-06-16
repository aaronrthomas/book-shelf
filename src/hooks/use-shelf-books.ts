import { useEffect, useState } from "react";
import { getAllBooks, type ShelfBook } from "@/lib/db";

export function useShelfBooks() {
  const [books, setBooks] = useState<ShelfBook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const all = await getAllBooks();
      if (!cancelled) {
        setBooks(all);
        setLoading(false);
      }
    };
    load();
    const onChange = () => load();
    window.addEventListener("books:changed", onChange);
    return () => {
      cancelled = true;
      window.removeEventListener("books:changed", onChange);
    };
  }, []);

  return { books, loading };
}

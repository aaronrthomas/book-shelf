// Tiny IndexedDB wrapper for the books shelf.
export type Shelf = "want" | "reading" | "finished";

export type ShelfBook = {
  workId: string;
  title: string;
  authors: string[];
  year?: number;
  coverId?: number;
  shelf: Shelf;
  addedAt: number;
};

const DB_NAME = "book-explorer";
const DB_VERSION = 1;
const STORE = "books";

function isBrowser() {
  return typeof window !== "undefined" && "indexedDB" in window;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "workId" });
        store.createIndex("shelf", "shelf", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  if (!isBrowser()) return undefined as unknown as T;
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const store = t.objectStore(STORE);
    const req = fn(store);
    req.onsuccess = () => resolve(req.result as T);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllBooks(): Promise<ShelfBook[]> {
  if (!isBrowser()) return [];
  return (await tx<ShelfBook[]>("readonly", (s) => s.getAll())) ?? [];
}

export async function getBook(workId: string): Promise<ShelfBook | undefined> {
  if (!isBrowser()) return undefined;
  return tx<ShelfBook | undefined>("readonly", (s) => s.get(workId));
}

export async function putBook(book: ShelfBook): Promise<void> {
  await tx("readwrite", (s) => s.put(book));
  window.dispatchEvent(new CustomEvent("books:changed"));
}

export async function deleteBook(workId: string): Promise<void> {
  await tx("readwrite", (s) => s.delete(workId));
  window.dispatchEvent(new CustomEvent("books:changed"));
}

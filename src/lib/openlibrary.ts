export type SearchDoc = {
  key: string; // /works/OL...W
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  subject?: string[];
  edition_count?: number;
  isbn?: string[];
};

export type SearchResponse = {
  numFound: number;
  start: number;
  docs: SearchDoc[];
};

const BASE = "https://openlibrary.org";

export function workIdFromKey(key: string): string {
  return key.replace("/works/", "");
}

export function coverUrl(coverId?: number, size: "S" | "M" | "L" = "M"): string | null {
  if (!coverId) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

export async function searchBooks(
  q: string,
  page = 1,
  limit = 20,
): Promise<SearchResponse> {
  const url = new URL(`${BASE}/search.json`);
  url.searchParams.set("q", q);
  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(limit));
  url.searchParams.set(
    "fields",
    "key,title,author_name,first_publish_year,cover_i,subject,edition_count,isbn",
  );
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return res.json();
}

export type WorkDetail = {
  key: string;
  title: string;
  description?: string | { value: string };
  subjects?: string[];
  covers?: number[];
  first_publish_date?: string;
};

export async function fetchWork(workId: string): Promise<WorkDetail> {
  const res = await fetch(`${BASE}/works/${workId}.json`);
  if (!res.ok) throw new Error(`Work fetch failed: ${res.status}`);
  return res.json();
}

export function describe(work: WorkDetail): string {
  if (!work.description) return "";
  return typeof work.description === "string" ? work.description : work.description.value;
}

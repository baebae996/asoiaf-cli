import type { Result } from "../render/index.js";
export const wiki = (title: string) =>
  "https://gameofthrones.fandom.com/wiki/" +
  encodeURIComponent(title.replaceAll(" ", "_"));
export const bookSource =
  "George R. R. Martin, Fire & Blood (2018), Heirs of the Dragon and The Dying of the Dragons";

// Select once, before projecting rows into public data, sources or map pins.
// Plain arrays with only a shared source can use the runner's fallback.
export function selectRows<T>(rows: T[], { limit }: { limit?: number }): T[] {
  return limit !== undefined && rows.length > limit
    ? rows.slice(0, limit)
    : rows;
}
export function listResult<T, U>(
  rows: T[],
  options: { limit?: number },
  project: (row: T) => U,
  pages: (row: T) => string[],
  shared: string[] = [],
) {
  const selected = selectRows(rows, options);
  return {
    data: selected.map(project),
    pages: [...shared, ...selected.flatMap(pages)],
  };
}

export function finalizeResult(
  r: Result,
  o: { limit?: number; source?: boolean },
  canon: string,
  lineage?: string,
) {
  if (!r.root && Array.isArray(r.data) && o.limit)
    r.data = selectRows(r.data, o);
  r.canon = canon;
  if (lineage) r.lineage = lineage;
  if (o.source)
    r.sources =
      canon === "book"
        ? [bookSource]
        : [
            ...new Set(
              (r.pages ?? []).map((p) =>
                p.startsWith("https://") ? p : wiki(p),
              ),
            ),
          ];
}

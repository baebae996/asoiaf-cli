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

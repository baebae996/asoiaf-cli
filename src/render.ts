export interface Edge {
  from: string;
  to: string;
  label: string;
}
export interface Result {
  data: unknown;
  map?: import("./cartography.js").MapView;
  pages?: string[];
  sources?: string[];
  canon?: string;
  lineage?: string;
  edges?: Edge[];
  root?: string;
  notes?: string[];
}
const xml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function diagram(r: Result, format: string) {
  if (!r.root || !r.edges)
    throw Error("Diagram output requires a tree or relationship query");
  const names = [
    ...new Set([r.root, ...r.edges.flatMap((e) => [e.from, e.to])]),
  ];
  const id = (s: string) => "n" + names.indexOf(s);
  if (format === "mermaid")
    return [
      "flowchart TD",
      ...names.map((n) => id(n) + '["' + xml(n) + '"]'),
      ...r.edges.map((e) => id(e.from) + " -->|" + e.label + "| " + id(e.to)),
    ].join("\n");
  const positions = new Map<string, { x: number; y: number }>();
  const levels = new Map<string, number>([[r.root, 0]]);
  for (const e of r.edges) {
    if (levels.has(e.to)) continue;
    const step = ["spouse", "sibling"].includes(e.label)
      ? 0
      : e.label === "parent"
        ? -1
        : 1;
    levels.set(e.to, (levels.get(e.from) ?? 0) + step);
  }
  const min = Math.min(...levels.values());
  const counts = new Map<number, number>();
  for (const n of names) {
    const level = levels.get(n) ?? 0;
    const column = counts.get(level) ?? 0;
    positions.set(n, { x: 185 + column * 365, y: 54 + (level - min) * 145 });
    counts.set(level, column + 1);
  }
  const width = Math.max(...counts.values()) * 365;
  const height = (Math.max(...levels.values()) - min + 1) * 145;
  const lines = r.edges.map((edge, i) => {
    const a = positions.get(edge.from)!,
      b = positions.get(edge.to)!;
    const mid = (a.y + b.y) / 2 + (a.y === b.y ? -39 : ((i % 3) - 1) * 14);
    return (
      '<path d="M' +
      a.x +
      " " +
      a.y +
      " V" +
      mid +
      " H" +
      b.x +
      " V" +
      b.y +
      '" fill="none" stroke="#698498"/><text x="' +
      (a.x + b.x) / 2 +
      '" y="' +
      (mid - 3) +
      '" font-size="12">' +
      xml(edge.label) +
      "</text>"
    );
  });
  const boxes = names.map((n) => {
    const p = positions.get(n)!;
    return (
      '<rect x="' +
      (p.x - 162) +
      '" y="' +
      (p.y - 21) +
      '" width="324" height="42" rx="8" fill="' +
      (n === r.root ? "#ffe9bd" : "#e3eff5") +
      '"/><text x="' +
      p.x +
      '" y="' +
      (p.y + 5) +
      '">' +
      xml(n) +
      "</text>"
    );
  });
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      width +
      " " +
      height +
      '" font-family="sans-serif" text-anchor="middle" fill="#17324a">',
    '<rect width="100%" height="100%" fill="white"/>',
    ...lines,
    ...boxes,
    "</svg>",
  ].join("\n");
}
function display(v: unknown): string {
  if (Array.isArray(v)) return v.map(display).join(", ") || "None recorded";
  if (v && typeof v === "object")
    return Object.entries(v)
      .map(([k, value]) => k + ": " + display(value))
      .join(" / ");
  return String(v ?? "Unknown");
}
function tabulate(data: unknown, md: boolean) {
  function present(row: Record<string, unknown>) {
    return row.age === null &&
      ["stillborn", "not born"].includes(String(row.ageStatus))
      ? { ...row, age: "N/A" }
      : row;
  }
  const rows: Record<string, unknown>[] = Array.isArray(data)
    ? data.map((x) => (typeof x === "object" ? present(x) : { name: x }))
    : Object.entries(present(data as Record<string, unknown>)).map(
        ([field, value]) => ({
          field,
          value,
        }),
      );
  if (!rows.length) return "No records";
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const cells = [
    headers,
    ...rows.map((row) => headers.map((h) => display(row[h]))),
  ];
  const widths = headers.map((_, i) =>
    Math.max(...cells.map((row) => row[i].length)),
  );
  if (md)
    cells.splice(
      1,
      0,
      headers.map(() => "---"),
    );
  return cells
    .map((row) =>
      md
        ? "| " + row.map((v) => v.replaceAll("|", "&#124;")).join(" | ") + " |"
        : row
            .map((v, i) => v.padEnd(widths[i]))
            .join("  ")
            .trimEnd(),
    )
    .join("\n");
}
function tree(r: Result) {
  const seen = new Set<string>();
  function visit(n: string, indent: string): string {
    if (seen.has(n)) return " (see above)";
    seen.add(n);
    const kids = r.edges!.filter((e) => e.from === n);
    return kids
      .map((e, i) => {
        const last = i === kids.length - 1;
        return (
          "\n" +
          indent +
          (last ? "└── " : "├── ") +
          e.label +
          ": " +
          e.to +
          // A spouse or sibling may also have a separate descent line.
          (["spouse", "sibling"].includes(e.label) &&
          r.edges!.some(
            (other) =>
              other.to === e.to &&
              (other.label === "line" || other.label.startsWith("child")),
          )
            ? ""
            : visit(e.to, indent + (last ? "    " : "│   ")))
        );
      })
      .join("");
  }
  return r.root + visit(r.root!, "");
}
export function render(results: Result[], format: string) {
  if (format === "json")
    return JSON.stringify(results.length === 1 ? results[0] : results, null, 2);
  if (["mermaid", "svg"].includes(format)) {
    if (results.length !== 1)
      throw Error("Choose one canon and lineage per diagram");
    return diagram(results[0], format);
  }
  return results
    .map((r) => {
      if (format === "tree" && !r.root)
        throw Error("Tree output requires a tree or relationship query");
      const body =
        r.root && ["tree", "text"].includes(format)
          ? tree(r)
          : tabulate(r.data, format === "markdown");
      const label = [r.canon, r.lineage].filter(Boolean).join(" / ");
      return [
        format === "markdown" ? "### " + label : label,
        body,
        ...(r.notes ?? []),
        ...(r.sources ?? []),
      ].join("\n");
    })
    .join("\n\n");
}

function display(v: unknown): string {
  if (Array.isArray(v)) return v.map(display).join(", ") || "None recorded";
  if (v && typeof v === "object")
    return Object.entries(v)
      .map(([k, value]) => k + ": " + display(value))
      .join(" / ");
  return String(v ?? "Unknown");
}
export function tabulate(data: unknown, md: boolean) {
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

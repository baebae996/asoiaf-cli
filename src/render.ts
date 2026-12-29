import { diagram, tree } from "./diagram.js";
import { tabulate } from "./table.js";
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

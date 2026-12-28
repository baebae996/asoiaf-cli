import { register, positive } from "../cli.js";
import { house } from "../catalog.js";
import type { Person } from "../data.js";
import type { Edge } from "../render.js";
register(
  "house tree <house>",
  "Draw family lines with optional cadet branches and mounts",
  (db, [name], o) => {
    const h = house(name),
      members = db.members(h);
    const roots = members.filter(
      (p) => !db.parents(p).some((q) => q.house === h.name),
    );
    const edges: Edge[] = [];
    const title = (p: Person) => {
      const mounts = db.mounts(p).map((d) => d.name);
      return (
        p.name +
        (o.riders && mounts.length ? " [" + mounts.join(", ") + "]" : "")
      );
    };
    const seen = new Set<Person>();
    function visit(p: Person, depth: number) {
      if (seen.has(p)) return;
      seen.add(p);
      for (const s of db.spouses(p)) {
        if (o.includeSpouses && s.house !== h.name) {
          if (!seen.has(s))
            edges.push({ from: title(p), to: title(s), label: "spouse" });
        }
      }
      if (!depth) return;
      for (const child of db.children(p)) {
        if (child.house !== h.name && !o.includeBranches) continue;
        edges.push({ from: title(p), to: title(child), label: "child" });
        visit(child, depth - 1);
      }
    }
    const root = o.root ? db.person(o.root) : undefined;
    if (root && !members.includes(root))
      throw Error("Root must be a member of House " + h.name);
    const label = root ? title(root) : "House " + h.name;
    if (root) visit(root, o.depth ?? 2);
    else
      for (const p of roots) {
        edges.push({ from: label, to: title(p), label: "line" });
        visit(p, o.depth ?? 12);
      }
    if (o.includeBranches)
      for (const branch of h.branches ?? []) {
        edges.push({ from: label, to: "House " + branch, label: "branch" });
      }
    return {
      data: edges,
      edges,
      root: label,
      pages: ["House " + h.name, ...[...seen].map((p) => p.page)],
    };
  },
  (c) => {
    c.option(
      "--depth <generations>",
      "Number of generations below the root",
      positive,
    );
    c.option("--root <name>")
      .option("--include-spouses")
      .option("--include-branches")
      .option("--riders");
  },
);

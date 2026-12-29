import { defineCommand } from "../../core/command.js";
import { positive } from "../../core/options.js";
import { house } from "../../core/catalog.js";
import type { Person } from "../../core/types.js";
import type { Edge } from "../../render/index.js";
export default defineCommand(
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
    const root = o.root ? db.person(o.root) : undefined;
    if (root && !members.includes(root))
      throw Error("Root must be a member of House " + h.name);
    const label = root ? title(root) : "House " + h.name;
    // Visit the nearest occurrence first. A shared descendant may be reachable
    // through both a long branch and a short one in the same pedigree.
    const queue = (root ? [root] : roots).map((p) => ({
      p,
      depth: o.depth ?? (root ? 2 : Infinity),
    }));
    if (!root)
      for (const p of roots)
        edges.push({ from: label, to: title(p), label: "line" });
    const seen = new Set<Person>();
    const sources = new Set<Person>();
    for (const { p, depth } of queue) {
      if (seen.has(p)) continue;
      seen.add(p);
      sources.add(p);
      if (o.includeSpouses)
        for (const s of db.spouses(p)) {
          if (!seen.has(s))
            edges.push({ from: title(p), to: title(s), label: "spouse" });
          sources.add(s);
        }
      // Preserve sibling ties even when the parents' names aren't recorded.
      if (!root && roots.includes(p))
        for (const s of db.siblings(p)) {
          if (roots.includes(s) && !seen.has(s))
            edges.push({ from: title(p), to: title(s), label: "sibling" });
        }
      if (!depth) continue;
      for (const child of db.children(p)) {
        if (child.house !== h.name && !o.includeBranches) continue;
        const other =
          o.includeSpouses && db.parents(child).find((q) => q !== p);
        if (other) sources.add(other);
        edges.push({
          from: title(p),
          to: title(child),
          label: other ? "child with " + other.name : "child",
        });
        queue.push({ p: child, depth: depth - 1 });
      }
    }
    if (o.includeBranches)
      for (const branch of h.branches ?? []) {
        edges.push({ from: label, to: "House " + branch, label: "branch" });
      }
    return {
      data: edges,
      edges,
      root: label,
      pages: ["House " + h.name, ...[...sources].map((p) => p.page)],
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
  { splitLineage: true },
);

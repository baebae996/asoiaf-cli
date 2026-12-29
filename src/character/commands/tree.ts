import { defineCommand } from "../../core/command.js";
import { choice, treeOptions } from "../../core/options.js";
import type { Edge } from "../../render/index.js";
import type { Person } from "../../core/types.js";
export default defineCommand(
  "character tree <name>",
  "Draw a personal pedigree grouped by co-parent",
  (db, [name], o) => {
    const p = db.person(name),
      edges: Edge[] = [];
    const seen = new Set([p]);
    function link(a: Person, b: Person, label: string) {
      edges.push({ from: a.name, to: b.name, label });
    }
    function expand(a: Person, up: boolean, depth: number) {
      const queue = [{ person: a, remaining: depth }];
      for (const { person, remaining } of queue) {
        if (!remaining) continue;
        const relatives = up ? db.parents(person) : db.children(person);
        for (const b of relatives) {
          const partner =
            !up && o.spouses
              ? db.parents(b).find((x) => x !== person)
              : undefined;
          link(
            person,
            b,
            up ? "parent" : partner ? "child with " + partner.name : "child",
          );
          if (seen.has(b)) continue;
          seen.add(b);
          queue.push({ person: b, remaining: remaining - 1 });
        }
      }
    }
    if (o.siblings) for (const s of db.siblings(p)) link(p, s, "sibling");
    if (o.spouses) for (const s of db.spouses(p)) link(p, s, "spouse");
    if (o.direction !== "down") expand(p, true, o.depth);
    if (o.direction !== "up") expand(p, false, o.depth);
    return {
      root: p.name,
      edges,
      data: edges,
      pages: [...seen].map((v) => v.page),
    };
  },
  (c) => {
    treeOptions(c);
    choice(c, "direction", ["up", "down", "both"], "both");
    c.option("--spouses")
      .option("--no-spouses")
      .option("--siblings")
      .option("--no-siblings");
    c.setOptionValue("spouses", true);
    c.setOptionValue("siblings", true);
  },
  { splitLineage: true },
);

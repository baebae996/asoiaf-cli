import { defineCommand } from "../core/command.js";
import { choice, treeOptions } from "../core/options.js";
export default defineCommand(
  "character ancestors <name>",
  "Trace ancestors by generation and parental line",
  (db, [name], o) => {
    const p = db.person(name);
    const seen = new Set([p]),
      data = [];
    let level = [p];
    for (
      let generation = 1;
      generation <= o.depth && level.length;
      generation++
    ) {
      level = [...new Set(level.flatMap(db.parents))].filter(
        (v) =>
          !seen.has(v) &&
          (o.line === "both" ||
            v.gender === (o.line === "maternal" ? "female" : "male")),
      );
      for (const v of level) {
        seen.add(v);
        data.push({ generation, name: v.name });
      }
    }
    return { data, pages: [...seen].map((v) => v.page) };
  },
  (c) => {
    treeOptions(c);
    choice(c, "line", ["both", "paternal", "maternal"], "both");
  },
  { splitLineage: true },
);

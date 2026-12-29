import { defineCommand } from "../core/command.js";
import { treeOptions } from "../core/options.js";
export default defineCommand(
  "character descendants <name>",
  "List descendants once at their nearest generation",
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
      level = [...new Set(level.flatMap(db.children))].filter(
        (v) => !seen.has(v),
      );
      for (const v of level) {
        seen.add(v);
        data.push({ generation, name: v.name });
      }
    }
    return { data, pages: [...seen].map((v) => v.page) };
  },
  treeOptions,
  { splitLineage: true },
);

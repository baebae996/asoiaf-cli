import { defineCommand } from "../../core/command.js";
import { positive } from "../../core/options.js";
import { house } from "../../core/catalog.js";
import type { Person } from "../../core/types.js";
export default defineCommand(
  "house members <house>",
  "Filter birth-house members by generation or dragon bond",
  (db, [name], o) => {
    const h = house(name);
    function generation(p: Person): number {
      const parents = db.parents(p).filter((x) => x.house === h.name);
      return 1 + Math.max(0, ...parents.map(generation));
    }
    const data = db
      .members(h)
      .map((p) => ({
        name: p.name,
        generation: generation(p),
        mounts: db.mounts(p).map((d) => d.name),
      }))
      .filter(
        (r) =>
          (!o.generation || r.generation === o.generation) &&
          (!o.rider || r.mounts.length),
      )
      .sort((a, b) => a.generation - b.generation);
    return {
      data,
      pages: ["House " + h.name],
      notes: ["Generation 1 starts at each earliest recorded family line."],
    };
  },
  (c) =>
    c
      .option("--generation <n>", "Generation within house", positive)
      .option("--rider"),
);

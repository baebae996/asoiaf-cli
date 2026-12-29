import { listResult } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { house, houses } from "../../core/catalog.js";
import type { House } from "../../core/types.js";
export default defineCommand(
  "house liege <house>",
  "Trace the chain of formal allegiance",
  (_, [name], o) => {
    let h: House | undefined = house(name);
    const data = [],
      seen = new Set<string>();
    while (h && !seen.has(h.name)) {
      seen.add(h.name);
      const liege: string = h.liege;
      data.push({ house: h.name, liege });
      if (!o.recursive) break;
      h = houses.find((x) => x.name === liege);
    }
    return listResult(
      data,
      o,
      (r) => r,
      (r) => ["House " + r.house],
    );
  },
  (c) => c.option("--recursive"),
);

import { listResult } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { house, houses } from "../../core/catalog.js";
export default defineCommand(
  "house vassals <house>",
  "Follow feudal ties down through sworn houses",
  (_, [name], o) => {
    const h = house(name),
      seen = new Set([h.name]),
      data = [];
    for (const liege of seen) {
      for (const v of houses.filter(
        (x) => x.liege === liege && !seen.has(x.name),
      )) {
        data.push({ house: v.name, liege });
        if (o.recursive) seen.add(v.name);
      }
    }
    return {
      ...listResult(
        data,
        o,
        (r) => r,
        (x) => ["House " + x.house],
        ["House " + h.name],
      ),
    };
  },
  (c) => c.option("--recursive"),
);

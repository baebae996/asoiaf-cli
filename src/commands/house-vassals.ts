import { register } from "../cli.js";
import { house, houses } from "../catalog.js";
register(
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
      data,
      pages: ["House " + h.name, ...data.map((x) => "House " + x.house)],
    };
  },
  (c) => c.option("--recursive"),
);

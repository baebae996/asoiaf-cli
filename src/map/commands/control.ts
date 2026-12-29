import { defineCommand } from "../../core/command.js";

import { place } from "../places.js";
import { houses } from "../../core/catalog.js";
import { holdings } from "../holdings.js";
import { historical, describe } from "../../core/snapshot.js";
export default defineCommand(
  "map control <place>",
  "Separate traditional rule from military control",
  (_, [name], o) => {
    const p = place(name),
      h = houses.find((x) => x.name === p.house),
      r = describe(holdings[p.name] ?? [], o);
    return {
      ...r,
      data: {
        place: p.name,
        traditionalHouse: p.house ?? "Unknown",
        liege: h?.liege ?? "Unknown",
        ...r.data,
        holder: r.data.holder ?? "Unknown",
      },
      pages: [p.page, ...(h ? ["House " + h.name] : []), ...r.pages],
    };
  },
  historical,
);

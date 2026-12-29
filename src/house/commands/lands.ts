import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { house } from "../../core/catalog.js";
export default defineCommand(
  "house lands <house>",
  "List seats and recorded holdings by type",
  (_, [name], o) => {
    const h = house(name);
    const places = { ...h.lands, castle: [h.seat, ...(h.lands?.castle ?? [])] };
    return {
      data: Object.entries(places)
        .filter(([type]) => !o.type || type === o.type)
        .flatMap(([type, names]) => names.map((place) => ({ type, place }))),
      pages: ["House " + h.name],
    };
  },
  (c) => choice(c, "type", ["city", "castle", "estate", "port"]),
);

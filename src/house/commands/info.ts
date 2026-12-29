import { affiliation } from "../../faction/allegiance.js";
import { defineCommand } from "../../core/command.js";

import { house } from "../../core/catalog.js";
export default defineCommand(
  "house info <house>",
  "Describe a house, its seat, heraldry and income",
  (db, [name], o) => {
    const h = house(name);
    return {
      data: {
        name: "House " + h.name,
        seat: h.seat,
        region: h.region,
        words: h.words,
        arms: h.arms,
        liege: h.liege,
        faction:
          db.canon === "show"
            ? affiliation("House " + h.name, o, h.faction)
            : h.faction,
        wealth: h.wealth,
        ...(o.detail === "detailed"
          ? {
              heads: db.heads(h),
              lands: h.lands,
              members: db.members(h).map((p) => p.name),
            }
          : {}),
      },
      pages: ["House " + h.name],
    };
  },
);

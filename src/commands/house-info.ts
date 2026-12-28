import { register } from "../cli.js";
import { house } from "../catalog.js";
register(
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
        faction: h.faction,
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

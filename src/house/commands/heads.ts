import { defineCommand } from "../../core/command.js";

import { house } from "../../core/catalog.js";
export default defineCommand(
  "house heads <house>",
  "List the latest or historical recorded heads",
  (db, [name], o) => {
    const h = house(name),
      heads = db.heads(h);
    return {
      data: { house: h.name, heads: o.history ? heads : heads.slice(-1) },
      pages: ["House " + h.name],
      notes: [
        "Partial chronology. Rival claimants are listed under succession.",
      ],
    };
  },
  (c) => c.option("--history"),
);

import { listResult } from "../../core/result.js";
import { factionKey } from "../../faction/data.js";
import { affiliation } from "../../faction/allegiance.js";
import { defineCommand } from "../../core/command.js";

import { houses, matches } from "../../core/catalog.js";
export default defineCommand(
  "house list",
  "Filter houses by region or allegiance",
  (db, args, o) => {
    const data = houses
      .filter(
        (h) =>
          matches(h.region, o.region?.replace(/^the /i, "")) &&
          matches(
            db.canon === "show"
              ? affiliation("House " + h.name, o, h.faction)
              : h.faction,
            factionKey(o.faction),
          ),
      )
      .map((h) => ({
        name: h.name,
        region: h.region,
        faction:
          db.canon === "show"
            ? affiliation("House " + h.name, o, h.faction)
            : h.faction,
      }));
    return {
      ...listResult(
        data,
        o,
        (r) => r,
        (h) => ["House " + h.name],
      ),
    };
  },
  (c) => c.option("--region <name>").option("--faction <side>"),
);

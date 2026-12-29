import { factionKey } from "../factions.js";
import { affiliation } from "../allegiance.js";
import { register } from "../cli.js";
import { houses, matches } from "../catalog.js";
register(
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
      data,
      pages: data.slice(0, o.limit).map((h) => "House " + h.name),
    };
  },
  (c) => c.option("--region <name>").option("--faction <side>"),
);

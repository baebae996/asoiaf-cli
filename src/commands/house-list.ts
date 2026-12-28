import { register } from "../cli.js";
import { houses, matches } from "../catalog.js";
register(
  "house list",
  "Filter houses by region or allegiance",
  (_, args, o) => {
    const data = houses
      .filter(
        (h) =>
          matches(h.region, o.region?.replace(/^the /i, "")) &&
          matches(h.faction, o.faction),
      )
      .map(({ name, region, faction }) => ({ name, region, faction }));
    return {
      data,
      pages: data.slice(0, o.limit).map((h) => "House " + h.name),
    };
  },
  (c) => c.option("--region <name>").option("--faction <side>"),
);

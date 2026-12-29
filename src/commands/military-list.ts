import { selectRows } from "../core/result.js";
import { seasons, duringSeason } from "../core/episode.js";
import { register, choice } from "../cli.js";
import { matches } from "../catalog.js";
import { battles, brief, sideFilter } from "../battles.js";
register(
  "military list",
  "Filter battles by season, side and action types",
  (_, __, o) => {
    const types = o.actions;
    const side = sideFilter(o.faction);
    const rows = selectRows(
      battles.filter(
        (b) =>
          duringSeason(b.episodes, o.season) &&
          matches(b.region, o.region?.replace(/^the /i, "")) &&
          (!side || b.forces.some((f) => f.side === side)) &&
          (!types || types.some((t) => b.types.includes(t))),
      ),
      o,
    );
    return { data: rows.map(brief), pages: rows.map((b) => b.page) };
  },
  (c) => {
    choice(c, "season", seasons);
    c.option("--region <name>")
      .option("--faction <side>")
      .option(
        "--type <kind>",
        "Repeat for any matching action",
        (v: string, prev: string[] = []) => {
          if (
            ![
              "land",
              "naval",
              "siege",
              "dragon",
              "raid",
              "occupation",
            ].includes(v)
          )
            throw Error("Unsupported action type: " + v);
          return [...prev, v];
        },
      );
  },
);

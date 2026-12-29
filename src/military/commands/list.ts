import { selectRows } from "../../core/result.js";
import { seasons, duringSeason } from "../../core/episode.js";
import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { matches } from "../../core/catalog.js";
import { battles, brief, sideFilter } from "../battles.js";
export default defineCommand(
  "military list",
  "Filter battles by season, side and action types",
  (_, __, o) => {
    const types: string[] | undefined = Array.isArray(o.type)
      ? o.type
      : undefined;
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

import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { faction } from "../data.js";
import { timed, scope } from "../../core/snapshot.js";
import { territories } from "../forces.js";
import { atlas } from "../../map/places.js";
export default defineCommand(
  "faction territories <faction>",
  "List documented holdings or map their markers",
  (_, [name], o) => {
    const side = faction(name).name,
      rows = selectRows(territories(side, o), o);
    return {
      data: rows.map(({ p, e }) => ({
        name: p.name,
        region: p.region,
        holder: e.holder,
        episode: e.episode,
      })),
      pages: [...rows.map((r) => r.e.page), atlas],
      notes: [scope(o), "Control records only, not territorial boundaries."],
      map: {
        pins: rows.map((r) => r.p).filter((p) => p.point),
        title:
          side +
          " • " +
          (o.at ??
            (o.detail === "simple" ? "First records" : "Latest records")),
      },
    };
  },
  (c) => {
    timed(c);
    c.option("--region <name>").option("--type <kind>");
  },
);

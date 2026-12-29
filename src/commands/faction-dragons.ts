import { register } from "../cli.js";
import { faction } from "../factions.js";
import { timed, scope } from "../timeline.js";
import { mounts } from "../forces.js";
register(
  "faction dragons <faction>",
  "Show dragons by rider's allegiance",
  (_, [name], o) => {
    const rows = mounts(faction(name).name, o).slice(0, o.limit);
    return {
      data: rows.map(({ page, ...r }) => r),
      pages: rows.flatMap((r) => [r.page, r.dragon]),
      notes: [scope(o), "Rider affiliations, not combat readiness."],
    };
  },
  (c) => {
    timed(c);
    c.option("--rider <name>");
  },
);

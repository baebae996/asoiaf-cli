import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { faction } from "../data.js";
import { timed, scope } from "../../core/snapshot.js";
import { mounts } from "../forces.js";
export default defineCommand(
  "faction dragons <faction>",
  "Show dragons by rider's allegiance",
  (_, [name], o) => {
    const rows = selectRows(mounts(faction(name).name, o), o);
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

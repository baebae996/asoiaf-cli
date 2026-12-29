import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { roster } from "../allegiance.js";
import { faction } from "../data.js";
import { timed, scope } from "../../core/snapshot.js";
export default defineCommand(
  "faction members <faction>",
  "List recorded supporters",
  (_, [name], o) => {
    const rows = selectRows(roster(faction(name).name, o), o);
    return {
      data: rows.map(({ page, ...r }) => r),
      pages: rows.map((r) => r.page),
      notes: [scope(o)],
    };
  },
  (c) => {
    timed(c);
    choice(c, "type", ["all", "house", "character", "organization"], "all");
    c.option("--region <name>");
  },
);

import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { faction } from "../data.js";
import { timed, scope } from "../../core/snapshot.js";
import { mounts, territories } from "../forces.js";
import { roster } from "../allegiance.js";
export default defineCommand(
  "faction compare <first> <second>",
  "Compare documented forces and holdings",
  (_, names, o) => {
    const pages: string[] = [];
    const data = selectRows(names, o).map((n) => {
      const side = faction(n).name;
      const result: Record<string, string | number | string[]> = { side };
      function add(kind: string, rows: { name: string; page: string }[]) {
        if (o.type === "all" || o.type === kind) {
          result[kind + "Count"] = rows.length;
          result[kind === "territory" ? "territories" : kind + "s"] = rows.map(
            (r) => r.name,
          );
          pages.push(...rows.map((r) => r.page));
        }
      }
      add("house", roster(side, { ...o, type: "house" }));
      add(
        "dragon",
        mounts(side, { ...o, type: "all" }).map((r) => ({
          name: r.dragon,
          page: r.page,
        })),
      );
      add(
        "territory",
        territories(side, { ...o, type: undefined }).map(({ p, e }) => ({
          name: p.name,
          page: e.page,
        })),
      );
      return result;
    });
    return {
      data,
      pages,
      notes: [
        scope(o),
        "Counts cover recorded entries only. Zero means no records.",
      ],
    };
  },
  (c) => {
    timed(c);
    choice(c, "type", ["all", "dragon", "house", "territory"], "all");
  },
);

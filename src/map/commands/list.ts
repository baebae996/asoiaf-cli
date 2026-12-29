import { listResult } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { coverage, filters, places, summary } from "../places.js";
export default defineCommand(
  "map list",
  "Filter places by geography or traditional holding",
  (_, __, o) => {
    const rows = places.filter((p) => filters(p, o));
    return {
      ...listResult(rows, o, summary, (p) => [p.page]),
      notes: [coverage],
    };
  },
  (c) =>
    c
      .option("--region <name>")
      .option("--house <name>")
      .option("--type <kind>")
      .option("--continent <name>"),
);

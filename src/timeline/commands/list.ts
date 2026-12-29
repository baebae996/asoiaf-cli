import { selectRows } from "../../core/result.js";
import { seasons } from "../../core/episode.js";
import { defineCommand } from "../../core/command.js";
import { choice, range } from "../../core/options.js";
import { history, eventRow, eventPages } from "../history.js";
import { timed } from "../../core/snapshot.js";
export default defineCommand(
  "timeline list",
  "Selected events by AC year and disclosure episode",
  (db, _, o) => {
    const rows = selectRows(
      history(db, o).filter((e) => !o.type || o.type === e.type),
      o,
    );
    return {
      data: rows.map(eventRow),
      pages: eventPages(rows),
      notes: [
        "AC years. Episode marks disclosure or the end of a covered battle span.",
      ],
    };
  },
  (c) => {
    range(c);
    timed(c);
    choice(c, "season", seasons);
    choice(c, "type", ["political", "family", "military", "other"]);
  },
);

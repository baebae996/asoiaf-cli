import { seasons } from "../core/episode.js";
import { register, choice, range } from "../cli.js";
import { history, eventRow, eventPages } from "../history.js";
import { timed } from "../timeline.js";
register(
  "timeline list",
  "Selected events by AC year and disclosure episode",
  (db, _, o) => {
    const rows = history(db, o)
      .filter((e) => !o.type || o.type === e.type)
      .slice(0, o.limit);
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

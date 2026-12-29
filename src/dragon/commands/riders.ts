import { defineCommand } from "../../core/command.js";

import { timed } from "../../core/snapshot.js";
import { showEnd, dragonState, wildNote, records } from "../state.js";
export default defineCommand(
  "dragon riders <dragon>",
  "Latest known rider, current bond or chronological history",
  (db, [name], o) => {
    if (o.history && o.current)
      throw Error("Choose either --current or --history");
    const d = db.dragon(name);
    if (!o.at && !o.current) {
      const riders = db.names(d.riders);
      return {
        data: { dragon: d.name, riders: o.history ? riders : riders.slice(-1) },
        pages: [d.name],
        notes:
          db.canon === "show" && records[d.name]?.inferred
            ? [wildNote]
            : o.history
              ? []
              : ["Last recorded bond only. Use --current for current status."],
      };
    }
    const at = showEnd(db, o.at),
      s = dragonState(db, d, at);
    return {
      data: {
        dragon: d.name,
        at,
        ...(o.history
          ? { riders: s.history }
          : { rider: s.rider, relation: s.relation }),
      },
      pages: s.pages,
      notes: s.inferred ? [wildNote] : [],
    };
  },
  (c) => {
    timed(c);
    c.option("--current", "Current rider or bond at the cutoff").option(
      "--history",
      "All riders recorded through the cutoff",
    );
  },
);

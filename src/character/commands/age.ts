import { defineCommand } from "../../core/command.js";

import { ageAt } from "../age.js";
import { chronology } from "../../timeline/chronology.js";
import { episodeEnd } from "../../core/episode.js";
import { timed } from "../../core/snapshot.js";

export default defineCommand(
  "character age <name>",
  "Estimate age at the end of a show episode or season",
  (db, [name], o) => {
    if (db.canon !== "show") throw Error("Age estimates require --canon show");
    const p = db.person(name),
      at = episodeEnd(o.at),
      result = ageAt(p, at);
    return {
      data: { name: p.name, at, ...result },
      pages: result.ageStatus === "not born" ? [] : [p.page, chronology],
    };
  },
  timed,
);

import { defineCommand } from "../../core/command.js";
import { episodeKey } from "../../core/episode.js";
import { listResult } from "../../core/result.js";
import { timed } from "../../core/snapshot.js";
import { scenes, describe, evidence } from "../indexed.js";
import { matchesScene, recapSpan, partial, empty } from "../filter.js";
export default defineCommand(
  "episode recap [scope]",
  "Review an episode, season, inclusive range or the story through --at",
  (db, [key], o) => {
    const { start, end } = recapSpan(key, o);
    const matches = matchesScene(db, o, true);
    const detailed = o.detail === "detailed";
    const rows = scenes.filter(
      (r) => r.episode >= start && r.episode <= end && matches(r),
    );
    // Prefer the curated turns, then fill short summaries in broadcast order.
    const selected = detailed
      ? rows
      : [...new Set(rows.map((r) => r.episode))].flatMap((ep) => {
          const group = rows.filter((r) => r.episode === ep);
          const max = start === end ? 5 : 2;
          const selected = new Set(
            [
              ...group.filter((r) => r.highlight),
              ...group.filter((r) => !r.highlight),
            ].slice(0, max),
          );
          return group.filter((r) => selected.has(r));
        });
    return {
      ...listResult(selected, o, (r) => describe(db, r, detailed), evidence),
      notes: [rows.length ? partial : empty],
    };
  },
  (c) => {
    timed(c);
    c.option("--from <episode>", "First included episode", episodeKey)
      .option("--to <episode>", "Last included episode", episodeKey)
      .option("--character <name>", "Follow one character")
      .option("--house <name>", "Follow one house")
      .option(
        "--faction <name>",
        "Follow participants by documented allegiance at that episode",
      );
  },
);

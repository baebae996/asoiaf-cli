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
    // Keep both the opening context and the closing turn in short summaries.
    const selected = detailed
      ? rows
      : [...new Set(rows.map((r) => r.episode))].flatMap((ep) => {
          const group = rows.filter((r) => r.episode === ep);
          const max = start === end ? 5 : 2;
          return group.length <= max
            ? group
            : [...group.slice(0, max - 1), group.at(-1)!];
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

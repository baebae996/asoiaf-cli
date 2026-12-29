import { seasons } from "../core/episode.js";
import { defineCommand } from "../core/command.js";
import { choice } from "../core/options.js";
import { visible } from "../history.js";
import { ageAt, chronology } from "../character-age.js";
import { timed } from "../timeline.js";
const jumps = [
  ["S01E01 prologue", "S01E01", "~11 years"],
  ["S01E01", "S01E02", "~6 months"],
  ["S01E02", "S01E03", "nearly 3 years"],
  ["S01E03", "S01E04", "over a year"],
  ["S01E04", "S01E05", "days to weeks"],
  ["S01E05", "S01E06", "10 years"],
  ["S01E06", "S01E07", "days to weeks"],
  ["S01E07", "S01E08", "6 years"],
  ["S01E08", "S01E09", "a few hours"],
  ["S01E09", "S01E10", "a few hours"],
  ["S01E10", "S02E01", "~8 days"],
  ["S02E01", "S02E02", "minutes"],
  ["S02E02", "S02E03", "~half a day"],
];
export default defineCommand(
  "timeline jumps",
  "Show documented time jumps and optional approximate ages",
  (db, _, o) => {
    const p = o.character ? db.person(o.character) : undefined;
    function age(ep: string) {
      if (!p || ep.includes(" ")) return "Unknown";
      const r = ageAt(p, ep);
      return r.ageStatus === "estimated"
        ? "~" + r.age
        : r.ageStatus === "not born"
          ? "Not born"
          : "Unknown";
    }
    const data = jumps
      .filter(([, to]) => visible(to, o))
      .map(([from, to, elapsed]) => ({
        from,
        to,
        elapsed,
        ...(p ? { character: p.name, before: age(from), after: age(to) } : {}),
      }));
    return {
      data,
      notes: [
        data.length
          ? "Estimated gaps between scenes or episodes. Ages use approximate episode years, including time within each episode."
          : "Unknown — no documented jumps in this selection.",
      ],
      pages: [chronology, ...(p ? [p.page] : [])],
    };
  },
  (c) => {
    timed(c);
    choice(c, "season", seasons);
    c.option("--character <name>");
  },
);

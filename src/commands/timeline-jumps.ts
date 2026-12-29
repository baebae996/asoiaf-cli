import { register, choice } from "../cli.js";
import { visible } from "../history.js";
import { ageAt, chronology } from "../character-age.js";
import { timed } from "../timeline.js";
const jumps = [
  ["S01E01 prologue", "S01E01", "~11 years"],
  ["S01E01", "S01E02", "~6 months"],
  ["S01E02", "S01E03", "~3 years"],
  ["S01E03", "S01E04", "over a year"],
  ["S01E05", "S01E06", "10 years"],
  ["S01E06", "S01E07", "days to weeks"],
  ["S01E07", "S01E08", "6 years"],
];
register(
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
          ? "Selected jumps. Ages use approximate episode years."
          : "Unknown — no documented jumps in this selection.",
      ],
      pages: [chronology, ...(p ? [p.page] : [])],
    };
  },
  (c) => {
    timed(c);
    choice(c, "season", ["1", "2", "3"]);
    c.option("--character <name>");
  },
);

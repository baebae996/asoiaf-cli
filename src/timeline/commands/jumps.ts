import { seasons } from "../../core/episode.js";
import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { visible } from "../history.js";
import { ageAt } from "../../character/age.js";
import { chronology, jumps } from "../chronology.js";
import { timed } from "../../core/snapshot.js";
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

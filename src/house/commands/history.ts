import { defineCommand } from "../../core/command.js";
import { range } from "../../core/options.js";
import { house } from "../../core/catalog.js";
import { events } from "../../timeline/events.js";
export default defineCommand(
  "house history <house>",
  "Trace house milestones across a range of years",
  (db, [name], o) => {
    const h = house(name);
    const members = db.members(h).map((p) => p.id);
    const dated =
      db.canon === "show" ? events : events.filter(([year]) => year <= 103);
    return {
      data: dated
        .filter(
          ([year, ids]) =>
            year >= (o.from ?? 0) &&
            year <= (o.to ?? Infinity) &&
            ids.some((id) => members.includes(id)),
        )
        .map(([year, , event]) => ({ year, event })),
      pages: ["House " + h.name],
    };
  },
  range,
);

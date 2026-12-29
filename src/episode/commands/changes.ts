import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { listResult } from "../../core/result.js";
import { faction } from "../../faction/data.js";
import { changes, involves, kinds } from "../changes.js";
import { span, partial, empty } from "../filter.js";
export default defineCommand(
  "episode changes <scope>",
  "Review documented transitions during one episode or season",
  (db, [key], o) => {
    const { start, end } = span(key);
    const person = o.character ? db.person(o.character).name : undefined;
    const side = o.faction ? faction(o.faction).name : undefined;
    const rows = changes(db).filter(
      (r) =>
        r.episode >= start &&
        r.episode <= end &&
        (!o.type || o.type === r.type) &&
        (!person || r.people.includes(person)) &&
        (!side || involves(r, side)),
    );
    return {
      ...listResult(
        rows,
        o,
        ({ episode, type, entity, before, after, evidence }) => ({
          episode,
          type,
          entity,
          before,
          after,
          ...(o.detail === "detailed" ? { evidence } : {}),
        }),
        (r) => r.pages,
      ),
      notes: [
        rows.length ? partial : empty,
        "Episode denotes disclosure. Unknown is not a vacancy, death or loss of control.",
      ],
    };
  },
  (c) => {
    choice(c, "type", [...kinds]);
    c.option("--character <name>", "Filter by named participant").option(
      "--faction <name>",
      "Filter by affected faction",
    );
  },
);

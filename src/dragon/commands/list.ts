import { selectRows } from "../../core/result.js";
import { factionKey } from "../../faction/data.js";
import { dragonSide } from "../../faction/forces.js";
import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { matches } from "../../core/catalog.js";
import { timed } from "../../core/snapshot.js";
import { dragonState, showEnd, wildNote, records } from "../state.js";
import {
  life,
  pairing,
  asOf,
  sizeAt,
  sizeNote,
  orderDragons,
  allegianceAt,
} from "../view.js";

export default defineCommand(
  "dragon list",
  "Filter dragons by life status, condition, rider and wild status",
  (db, _, o) => {
    const dated = !!(o.at || o.status || o.condition || o.wild || o.riders);
    const at = dated || o.sort === "size" ? showEnd(db, o.at) : undefined;
    const rider = typeof o.rider === "string" ? db.person(o.rider) : null;
    const rows = selectRows(
      orderDragons([...db.dragons], o.sort, at ?? "").flatMap((d) => {
        const s = dated && at ? dragonState(db, d, at) : undefined;
        if (s) {
          if (!s.known) return [];
          if (
            !matches(s.status, o.status) ||
            !matches(s.condition, o.condition) ||
            (o.wild && !s.wild)
          )
            return [];
        }
        if (rider && (s ? s.active !== rider.id : !d.riders.includes(rider.id)))
          return [];
        if (o.faction) {
          const side =
            s && at
              ? allegianceAt(d.name, o, at)
              : db.canon === "show"
                ? dragonSide(d.name, o, d.faction)
                : d.faction;
          if (!matches(side, factionKey(o.faction))) return [];
        }
        const row = {
          name: d.name,
          ...(o.sort === "size" && at ? { size: sizeAt(d, at) } : {}),
          ...(s ? life(s) : {}),
          ...(s && o.riders ? pairing(s) : {}),
          ...(o.wild ? { wild: true } : {}),
          ...(!dated || o.detail === "detailed" ? { trait: d.trait } : {}),
        };
        return [
          {
            row,
            pages: s?.pages ?? [d.name],
            inferred: db.canon === "show" && records[d.name]?.inferred,
          },
        ];
      }),
      o,
    );
    return {
      data: rows.map((r) => r.row),
      pages: rows.flatMap((r) => r.pages),
      notes: [
        ...(dated && at ? [asOf(at)] : []),
        ...(o.sort === "size" ? [sizeNote] : []),
        ...(rows.some((r) => r.inferred) ? [wildNote] : []),
      ],
    };
  },
  (c) => {
    timed(c);
    c.option("--faction <side>")
      .option(
        "--rider <name>",
        "Any recorded bond, or only the current bond for dated queries",
      )
      .option("--riders", "Include the current rider and bond type")
      .option("--wild", "Only wild dragons at the cutoff");
    choice(c, "status", ["alive", "dead", "unknown"]);
    choice(c, "condition", ["injured", "missing", "unknown"]);
    choice(c, "sort", ["name", "size"]);
  },
);

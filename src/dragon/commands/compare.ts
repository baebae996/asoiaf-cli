import { selectRows } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { timed } from "../../core/snapshot.js";
import { dragonState, showEnd, wildNote, records } from "../state.js";
import {
  life,
  pairing,
  asOf,
  sizeAt,
  sizeNote,
  orderDragons,
} from "../view.js";
export default defineCommand(
  "dragon compare <first> <others...>",
  "Compare dragons and their riders at a given episode",
  (db, args, o) => {
    const list = [...new Set(args.map(db.dragon))];
    if (list.length < 2) throw Error("Specify at least two different dragons");
    const at = o.at || o.sort === "size" ? showEnd(db, o.at) : undefined;
    const pages: string[] = [];
    const selected = selectRows(orderDragons(list, o.sort, at ?? ""), o);
    const data = selected.map((d) => {
      const s = at ? dragonState(db, d, at) : undefined;
      pages.push(...(s?.pages ?? [d.name]));
      return {
        name: d.name,
        size: at ? sizeAt(d, at) : d.size,
        trait: s && !s.known ? "Unknown" : d.trait,
        ...(s
          ? { ...life(s), ...pairing(s) }
          : { rider: db.names(d.riders).at(-1) ?? "None" }),
        ...(o.detail === "detailed"
          ? { riders: s?.history ?? db.names(d.riders) }
          : {}),
      };
    });
    return {
      data,
      pages,
      notes: [
        ...(at ? [asOf(at)] : []),
        ...(o.sort === "size" ? [sizeNote] : []),
        ...(db.canon === "show" &&
        (!at || at >= "S01E10") &&
        selected.some((d) => records[d.name]?.inferred)
          ? [wildNote]
          : []),
      ],
    };
  },
  (c) => {
    timed(c);
    choice(c, "sort", ["name", "size"]);
  },
);

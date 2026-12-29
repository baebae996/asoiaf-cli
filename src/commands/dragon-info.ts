import { defineCommand } from "../core/command.js";

import { timed } from "../timeline.js";
import { dragonState, showEnd, wildNote, records } from "../dragon-state.js";
import { life, pairing, allegianceAt, asOf, sizeAt } from "../dragon-view.js";
export default defineCommand(
  "dragon info <dragon>",
  "Show traits, size and optional episode status",
  (db, [name], o) => {
    const d = db.dragon(name),
      detail = o.detail === "detailed";
    const at =
      o.at || (detail && db.canon === "show") ? showEnd(db, o.at) : undefined;
    const s = at ? dragonState(db, d, at) : undefined;
    const model =
      s?.known && detail && db.canon === "show" && d.name === "Vhagar";
    return {
      data: {
        name: d.name,
        aliases: s && !s.known ? [] : d.aliases,
        size: o.at && at ? sizeAt(d, at) : d.size,
        trait: s && !s.known ? "Unknown" : d.trait,
        ...(s && at ? { at, ...life(s), ...pairing(s), wild: s.wild } : {}),
        ...(detail
          ? {
              riders: s?.history ?? db.names(d.riders),
              faction: at ? allegianceAt(d.name, o, at) : d.faction,
              productionModel: model
                ? "Approx. 90 m long, 150 m wingspan (VFX model)"
                : undefined,
            }
          : {}),
      },
      pages: [
        ...(s?.pages ?? [d.name]),
        ...(model
          ? [
              "https://www.artofvfx.com/house-of-the-dragon-sven-martin-vfx-supervisor-pixomondo/",
            ]
          : []),
      ],
      notes: [
        ...(at ? [asOf(at)] : []),
        ...(db.canon === "show" && (s ? s.inferred : records[d.name]?.inferred)
          ? [wildNote]
          : []),
      ],
    };
  },
  timed,
);

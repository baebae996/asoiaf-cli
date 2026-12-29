import { defineCommand } from "../../core/command.js";

import { action } from "../battles.js";
import { places, atlas } from "../../map/places.js";
import { nearby } from "../../map/spatial.js";
export default defineCommand(
  "military map <battle>",
  "Locate a documented battlefield landmark",
  (_, [name]) => {
    const b = action(name),
      p = places.find((x) => x.name === b.location);
    if (!p?.point)
      throw Error(
        "No verified battlefield marker for " +
          b.name +
          " (" +
          b.location +
          ")",
      );
    const pins = [p, ...nearby(p, undefined, 3).map((n) => n.q)];
    return {
      data: {
        battle: b.name,
        landmark: p.name,
        nearby: pins.slice(1).map((q) => q.name),
      },
      map: { title: b.name, pins, zoom: "local" },
      notes: ["Approximate landmark only. No troop positions."],
      pages: [b.page, atlas],
    };
  },
);

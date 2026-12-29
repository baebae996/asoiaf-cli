import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { place, atlas, summary } from "../places.js";
import { nearby, point, approximation } from "../spatial.js";
export default defineCommand(
  "map locate <place>",
  "Locate a marker or export an annotated map",
  (_, [name], o) => {
    const p = place(name);
    point(p);
    const pins = [
      p,
      ...(o.nearby
        ? nearby(p, undefined, Math.min(o.limit ?? 5, 5)).map((r) => r.q)
        : []),
    ];
    return {
      data: {
        ...summary(p),
        zoom: o.zoom,
        landmarks: pins.slice(1).map((x) => x.name),
      },
      map: { title: p.name, pins, zoom: o.zoom },
      notes: [approximation],
      pages: [p.page, atlas],
    };
  },
  (c) => {
    choice(c, "zoom", ["continent", "region", "local"], "region");
    c.option("--nearby");
  },
);

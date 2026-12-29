import { defineCommand } from "../../core/command.js";

import { place, atlas } from "../places.js";
import { nearby, approximation } from "../spatial.js";
export default defineCommand(
  "map nearby <place>",
  "Nearest mapped landmarks by compass direction",
  (_, [name], o) => {
    const p = place(name);
    return {
      data: nearby(p, o.type, o.limit).map(({ q, direction }) => ({
        name: q.name,
        direction,
        region: q.region,
        type: q.types,
      })),
      notes: ["From " + p.name, approximation],
      pages: [atlas],
    };
  },
  (c) => c.option("--type <kind>"),
);

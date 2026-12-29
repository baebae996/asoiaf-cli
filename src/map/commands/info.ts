import { defineCommand } from "../../core/command.js";

import { place, summary, coverage, atlas } from "../places.js";
import { nearby, approximation } from "../spatial.js";
import { importance } from "../strategy.js";
export default defineCommand(
  "map info <place>",
  "Show a place and local landmarks",
  (_, [name]) => {
    const p = place(name);
    return {
      data: {
        ...summary(p),
        nearby: p.point
          ? nearby(p, undefined, 3).map(
              ({ q, direction }) => q.name + " (" + direction + ")",
            )
          : undefined,
        importance: importance(p.name),
      },
      notes: [coverage, p.point ? approximation : "No verified marker."],
      pages: [p.page, ...(p.point ? [atlas] : [])],
    };
  },
);

import { defineCommand } from "../../core/command.js";

import { roster } from "../allegiance.js";
import { faction } from "../data.js";
import { timed, scope } from "../../core/snapshot.js";
export default defineCommand(
  "faction info <faction>",
  "Describe a political group",
  (_, [name], o) => {
    const f = faction(name),
      rows = roster(f.name, o);
    if (!rows.length)
      return { data: { name: f.name, status: "Unknown" }, notes: [scope(o)] };
    return {
      data: {
        name: f.name,
        goal: f.goal,
        foundingCenter:
          f.name === "black"
            ? "Dragonstone"
            : f.name === "green"
              ? "King's Landing"
              : "Lys, Myr and Tyrosh",
        characters: rows
          .filter((r) => r.type === "character")
          .map((r) => r.name),
        supporters: rows
          .filter((r) => r.type !== "character")
          .map((r) => r.name),
      },
      pages: [f.page, ...rows.map((r) => r.page)],
      notes: [scope(o)],
    };
  },
  timed,
);

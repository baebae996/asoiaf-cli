import { defineCommand } from "../../core/command.js";
import { choice } from "../../core/options.js";
import { action, sideFilter } from "../battles.js";
export default defineCommand(
  "military participants <battle>",
  "List combatants at the time of the action",
  (_, [name], o) => {
    const b = action(name),
      side = sideFilter(o.faction);
    const data = b.forces
      .filter((f) => !side || f.side === side)
      .flatMap((f) => {
        const rows = (type: string, names: string[]) =>
          names.map((name) => ({ name, type, side: f.side }));
        return [
          ...rows("character", [...f.leaders, ...f.others]),
          ...rows("dragon", f.dragons),
          ...rows("house", f.houses),
        ];
      })
      .filter((r) => o.type === "all" || r.type === o.type);
    return {
      data,
      pages: [b.page],
      notes: [b.name + " • " + b.episodes + " • Selected participants only."],
    };
  },
  (c) => {
    choice(c, "type", ["all", "character", "house", "dragon"], "all");
    c.option("--faction <side>");
  },
);

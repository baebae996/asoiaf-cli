import { defineCommand } from "../../core/command.js";

import { action, brief } from "../battles.js";
export default defineCommand(
  "military info <battle>",
  "Show military objectives and belligerents",
  (_, [name], o) => {
    const b = action(name);
    return {
      data: {
        ...brief(b),
        war:
          b.location === "Bloodstone"
            ? "War for the Stepstones"
            : "Dance of the Dragons",
        goal: b.goal,
        sides: b.forces.map((f) => f.side),
        leaders: b.forces.flatMap((f) => f.leaders),
        dragons: b.forces.flatMap((f) => f.dragons),
        ...(o.detail === "detailed" ? { outcome: b.outcome } : {}),
      },
      pages: [b.page],
      notes: [
        "Selected participants only. Episode ranges include background or reports.",
      ],
    };
  },
);

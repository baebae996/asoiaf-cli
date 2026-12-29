import { defineCommand } from "../../core/command.js";

import { member } from "../allegiance.js";
import { historical, describe } from "../../core/snapshot.js";
export default defineCommand(
  "faction allegiance <name>",
  "Trace documented allegiance",
  (_, [name], o) => {
    const m = member(name),
      r = describe(m.events, o);
    return { ...r, data: { name: m.name, ...r.data } };
  },
  historical,
);

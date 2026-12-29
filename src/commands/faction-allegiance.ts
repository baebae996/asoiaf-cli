import { register } from "../cli.js";
import { member } from "../allegiance.js";
import { historical, describe } from "../timeline.js";
register(
  "faction allegiance <name>",
  "Trace documented allegiance",
  (_, [name], o) => {
    const m = member(name),
      r = describe(m.events, o);
    return { ...r, data: { name: m.name, ...r.data } };
  },
  historical,
);

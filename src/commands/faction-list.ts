import { listResult } from "../core/result.js";
import { register } from "../cli.js";
import { factions } from "../factions.js";
register("faction list", "List indexed political groups", (_, __, o) =>
  listResult(
    factions,
    o,
    ({ name, aliases }) => ({ name, aliases }),
    (f) => [f.page],
  ),
);

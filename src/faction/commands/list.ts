import { listResult } from "../../core/result.js";
import { defineCommand } from "../../core/command.js";

import { factions } from "../data.js";
export default defineCommand(
  "faction list",
  "List indexed political groups",
  (_, __, o) =>
    listResult(
      factions,
      o,
      ({ name, aliases }) => ({ name, aliases }),
      (f) => [f.page],
    ),
);

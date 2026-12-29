import { defineCommand } from "../core/command.js";

import { relation, relationOptions } from "./relation.js";
export default defineCommand(
  "character relation <a> <b>",
  "Trace relationships between two characters",
  relation("character"),
  relationOptions,
  { splitLineage: true, bloodDefault: true },
);

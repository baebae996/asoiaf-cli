import { defineCommand } from "../../core/command.js";
import { relation } from "../relationship.js";
import { relationOptions } from "../relation-options.js";
export default defineCommand(
  "character relation <a> <b>",
  "Trace relationships between two characters",
  relation("character"),
  relationOptions,
  { splitLineage: true, bloodDefault: true },
);

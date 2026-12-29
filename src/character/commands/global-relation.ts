import { defineCommand } from "../../core/command.js";
import { relation } from "../relationship.js";
import { relationOptions } from "../relation-options.js";
export default defineCommand(
  "relation <a> <b>",
  "Find directed relationships between two entities",
  relation(),
  relationOptions,
  { splitLineage: true, bloodDefault: true },
);

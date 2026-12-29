import { defineCommand } from "../../core/command.js";
import { relation } from "../../character/relationship.js";
import { relationOptions } from "../../character/relation-options.js";
export default defineCommand(
  "house relation <a> <b>",
  "Trace relationships between two houses",
  relation("house"),
  relationOptions,
  { bloodDefault: true },
);

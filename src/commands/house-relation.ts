import { defineCommand } from "../core/command.js";

import { relation, relationOptions } from "./relation.js";
export default defineCommand(
  "house relation <a> <b>",
  "Trace relationships between two houses",
  relation("house"),
  relationOptions,
  { bloodDefault: true },
);

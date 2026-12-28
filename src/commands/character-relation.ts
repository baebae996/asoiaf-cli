import { register } from "../cli.js";
import { relation, relationOptions } from "./relation.js";
register(
  "character relation <a> <b>",
  "Trace relationships between two characters",
  relation("character"),
  relationOptions,
);

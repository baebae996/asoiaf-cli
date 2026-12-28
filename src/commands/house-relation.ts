import { register } from "../cli.js";
import { relation, relationOptions } from "./relation.js";
register(
  "house relation <a> <b>",
  "Trace relationships between two houses",
  relation("house"),
  relationOptions,
);

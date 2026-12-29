import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import type { Person, House, Dragon } from "./types.js";
const db = new DatabaseSync(
  fileURLToPath(new URL("../hotd.db", import.meta.url)),
  { readOnly: true },
);
function rows<T>(kind: string): T[] {
  return db
    .prepare("SELECT payload FROM entities WHERE series=? AND kind=?")
    .all("hotd", kind)
    .map((row) => JSON.parse(String(row.payload)));
}
export const people = rows<Person>("character");
export const houses = rows<House>("house");
export const dragons = rows<Dragon>("dragon");
db.close();

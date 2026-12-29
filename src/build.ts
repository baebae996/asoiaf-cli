import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { houses } from "./house/data.js";
import { dragons } from "./dragon/data.js";
import { siblings } from "./character/siblings.js";
import { events } from "./timeline/events.js";
import type { Person } from "./core/types.js";

const people: Person[] = JSON.parse(
  readFileSync(new URL("../data/characters.json", import.meta.url), "utf8"),
);
const ids = new Set(people.map((p) => p.id));
if (ids.size !== people.length) throw Error("Duplicate character id");
const references = [
  ...people.flatMap((p) => [...(p.parents ?? []), ...(p.partners ?? [])]),
  ...dragons.flatMap((d) => d.riders),
  ...houses.flatMap((h) => h.heads),
  ...siblings.flat(),
  ...events.flatMap((e) => e[1]),
];
for (const id of references)
  if (!ids.has(id)) throw Error("Missing person " + id);
const db = new DatabaseSync(
  fileURLToPath(new URL("./hotd.db", import.meta.url)),
);
db.exec(
  "BEGIN; DROP TABLE IF EXISTS entities; CREATE TABLE entities(series TEXT, kind TEXT, id TEXT, payload TEXT, PRIMARY KEY(series, kind, id))",
);
const insert = db.prepare("INSERT INTO entities VALUES (?,?,?,?)");
for (const [kind, items] of Object.entries({
  character: people,
  house: houses,
  dragon: dragons,
})) {
  for (const row of items)
    insert.run(
      "hotd",
      kind,
      "id" in row ? row.id : row.name,
      JSON.stringify(row),
    );
}
db.exec("COMMIT");
db.close();

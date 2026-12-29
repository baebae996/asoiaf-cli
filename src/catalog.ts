import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import Fuse from "fuse.js";
import {
  type Person,
  type House,
  type Dragon,
  type Canon,
  siblings,
} from "./data.js";

const db = new DatabaseSync(
  fileURLToPath(new URL("./hotd.db", import.meta.url)),
  { readOnly: true },
);
function rows<T>(kind: string): T[] {
  return db
    .prepare("SELECT payload FROM entities WHERE series=? AND kind=?")
    .all("hotd", kind)
    .map((row) => JSON.parse(String(row.payload)));
}
const people = rows<Person>("character");
export const houses = rows<House>("house");
const dragons = rows<Dragon>("dragon");
db.close();
export const unknown = "Unknown";
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function matches(a: string | undefined, b: string | undefined) {
  return !b || normalize(a ?? "") === normalize(b);
}
export class NoMatch extends Error {}
export class UnavailableInCanon extends Error {}
// Resolve known names before fuzzy matching. A missing person in one
// adaptation must never turn into a similarly spelled relative.
let knownNames: Set<string> | undefined;
function knownName(q: string) {
  if (!knownNames) {
    const show = new Catalog("show", "legal"),
      book = new Catalog("book", "legal");
    knownNames = new Set(
      [
        ...show.people,
        ...book.people,
        ...show.dragons,
        ...book.dragons,
      ].flatMap((x) => [x.name, ...(x.aliases ?? [])].map(normalize)),
    );
  }
  return (
    knownNames.has(q) || [...knownNames].some((n) => n.startsWith(q + " "))
  );
}
export function find<T extends { name: string; aliases?: string[] }>(
  items: T[],
  input: string,
): T {
  const q = normalize(input);
  if (!q) throw Error("Enter an English name");
  const entries = items.map((item) => ({
    item,
    names: [item.name, ...(item.aliases ?? [])].map(normalize),
  }));
  let hits = entries.filter((e) => e.names.includes(q));
  if (!hits.length)
    hits = entries.filter((e) => e.names.some((n) => n.startsWith(q + " ")));
  if (!hits.length && knownName(q))
    throw new UnavailableInCanon(
      "No matching entry in this catalog for " + input,
    );
  if (!hits.length) {
    const fuzzy = new Fuse(entries, {
      keys: ["names"],
      threshold: 0.32,
      ignoreLocation: true,
      includeScore: true,
    }).search(q);
    hits = fuzzy
      .filter((r) => r.score! <= (fuzzy[0].score ?? 0) + 0.04)
      .map((r) => r.item);
  }
  if (!hits.length) throw new NoMatch("No match for " + input);
  if (hits.length > 1)
    throw Error(
      "Choose a full name: " + hits.map((e) => e.item.name).join(", "),
    );
  return hits[0].item;
}
export const house = (n: string) => find(houses, n.replace(/^house +/i, ""));

export const wiki = (title: string) =>
  "https://gameofthrones.fandom.com/wiki/" +
  encodeURIComponent(title.replaceAll(" ", "_"));
export const bookSource =
  "George R. R. Martin, Fire & Blood (2018), Heirs of the Dragon and The Dying of the Dragons";
export class Catalog {
  dragons = structuredClone(dragons);
  dragon = (name: string) => find(this.dragons, name);
  people: Person[];
  siblingPairs: string[][];
  constructor(
    public canon: Canon,
    public lineage: string,
  ) {
    this.people = structuredClone(people);
    this.siblingPairs = structuredClone(siblings);
    if (canon === "book") {
      // Only retain shared kinship where the adaptation agrees with the books.
      const showOnly = ["hobert", "lynesse", "alyrie", "davos", "ceira"];
      this.people = this.people.filter((p) => !showOnly.includes(p.id));
      this.siblingPairs = this.siblingPairs.filter(
        (pair) => !pair.some((id) => showOnly.includes(id) || id === "vaemond"),
      );
      for (const p of this.people) {
        p.parents = p.parents?.filter((id) => !showOnly.includes(id));
        p.partners = p.partners?.filter((id) => !showOnly.includes(id));
        delete p.actors;
        delete p.location;
        delete p.biography;
        delete p.episodes;
        delete p.age;
        delete p.ageSeason;
        delete p.birth;
        if (["alyn", "addam"].includes(p.id)) {
          // Marilda's attribution to Laenor is disputed in Fire & Blood.
          p.parents = ["marilda"];
          p.house = "Velaryon";
        }
        if (p.id === "hugh") p.parents = [];
        if (p.id === "vaemond") p.parents = ["vaemondFather"];
        if (p.id === "ormund") p.parents = ["ormundFather"];
        if (p.id === "oscar") p.parents = ["elmo"];
      }
      this.dragons.find((d) => d.name === "Sheepstealer")!.riders = ["nettles"];
      this.dragons.find((d) => d.name === "Balerion")!.riders = [
        "aegon1",
        "maegor",
        "aerea",
        "viserys",
      ];
      this.dragons.push({
        name: "Morning",
        riders: ["rhaena"],
        trait: "Pink scales and black horns",
        size: "Small",
        faction: "black",
        aliases: [],
      });
      this.people.push({
        id: "nettles",
        name: "Nettles",
        page: "Nettles",
        gender: "female",
        aliases: ["Netty"],
      });
      this.siblingPairs.push(["otto", "ormundFather"]);
      this.people.push(
        {
          id: "ormundFather",
          name: "Unnamed elder brother of Otto Hightower",
          page: "Ormund Hightower",
          house: "Hightower",
          gender: "male",
        },
        {
          id: "vaemondFather",
          name: "Unnamed brother of Corlys Velaryon",
          page: "Vaemond Velaryon",
          house: "Velaryon",
          gender: "male",
          parents: ["corwyn"],
        },
        {
          id: "elmo",
          name: "Elmo Tully",
          page: "Elmo Tully",
          house: "Tully",
          gender: "male",
          parents: ["tullySon"],
        },
        {
          id: "kermit",
          name: "Kermit Tully",
          page: "Kermit Tully",
          house: "Tully",
          gender: "male",
          parents: ["elmo"],
        },
        {
          id: "maelor",
          name: "Maelor Targaryen",
          page: "Maelor Targaryen",
          gender: "male",
          house: "Targaryen",
          parents: ["aegon", "helaena"],
        },
      );
    }
    for (const p of this.people) {
      if (["jace", "luke", "joff"].includes(p.id) && lineage === "biological")
        p.parents = canon === "show" ? ["harwin", "rhaenyra"] : ["rhaenyra"];
    }
  }
  person = (name: string) => find(this.people, name);
  byId = (id: string) => {
    const p = this.people.find((p) => p.id === id);
    if (!p) throw Error("Missing character: " + id);
    return p;
  };
  names = (ids: string[] = []) =>
    ids
      .filter((id) => this.people.some((p) => p.id === id))
      .map((id) => this.byId(id).name);
  parents = (p: Person) => (p.parents ?? []).map(this.byId);
  children = (p: Person) =>
    this.people.filter((c) => c.parents?.includes(p.id));
  spouses = (p: Person) =>
    this.people.filter(
      (c) => p.partners?.includes(c.id) || c.partners?.includes(p.id),
    );
  siblings = (p: Person) =>
    this.people.filter(
      (c) =>
        c !== p &&
        (c.parents?.some((id) => p.parents?.includes(id)) ||
          this.siblingPairs.some(
            (pair) => pair.includes(p.id) && pair.includes(c.id),
          )),
    );
  mounts = (p: Person) => this.dragons.filter((d) => d.riders.includes(p.id));
  membershipRegion = (p: Person) =>
    houses.find((h) => h.name === p.house)?.region ?? unknown;
  members = (h: House) => this.people.filter((p) => p.house === h.name);
  heads = (h: House) =>
    this.names(
      this.canon === "book" && h.name === "Tully"
        ? ["grover", "elmo", "kermit"]
        : h.heads,
    );
}

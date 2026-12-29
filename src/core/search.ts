import Fuse from "fuse.js";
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
export function search<T extends { name: string; aliases?: string[] }>(
  items: T[],
  input: string,
  knownName: (q: string) => boolean,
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

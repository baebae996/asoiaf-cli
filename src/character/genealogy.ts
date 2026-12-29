import type { Person } from "../core/types.js";

// Breadth first so a shared ancestor appears only at the nearest generation.
export function traverseGenerations(
  root: Person,
  depth: number,
  next: (person: Person) => Person[],
) {
  const seen = new Set([root]);
  const rows: { generation: number; person: Person }[] = [];
  let level = [root];
  for (let generation = 1; generation <= depth && level.length; generation++) {
    level = level.flatMap(next).filter((person) => {
      if (seen.has(person)) return false;
      seen.add(person);
      rows.push({ generation, person });
      return true;
    });
  }
  return rows;
}

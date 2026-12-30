import type { Edge } from "./index.js";

export interface Family {
  parents: string[];
  children: string[];
  married: boolean;
}

// Build a view of the selected edges only. No extra catalog lookups: depth,
// lineage and the caller's spouse/branch filters already apply here.
export function pedigree(root: string, edges: Edge[]) {
  const house = root.startsWith("House ");
  const people = new Set(house ? [] : [root]);
  // --riders decorates node names but not the co-parent in a child label.
  const labels = new Map(
    edges.flatMap((e) => [e.from, e.to]).map((n) => [n.split(" [")[0], n]),
  );
  const parents = new Map<string, Set<string>>();
  const families = new Map<string, Family>();
  const siblings: Edge[] = [];
  const branches: string[] = [];
  function family(names: string[]) {
    const key = JSON.stringify([...names].sort());
    if (!families.has(key))
      families.set(key, { parents: names, children: [], married: false });
    return families.get(key)!;
  }
  function parent(child: string, name: string) {
    people.add(name);
    if (!parents.has(child)) parents.set(child, new Set());
    parents.get(child)!.add(name);
  }
  for (const e of edges) {
    if (e.label === "branch") {
      branches.push(e.to);
      continue;
    }
    people.add(e.to);
    if (e.label === "line") continue;
    people.add(e.from);
    if (e.label === "parent") parent(e.from, e.to);
    else if (e.label === "spouse") family([e.from, e.to]).married = true;
    else if (e.label === "sibling") siblings.push(e);
    else if (e.label.startsWith("child")) {
      parent(e.to, e.from);
      if (e.label.startsWith("child with ")) {
        const other = e.label.slice("child with ".length);
        parent(e.to, labels.get(other) ?? other);
      }
    }
  }
  for (const [child, set] of parents) family([...set]).children.push(child);

  // Only descent determines a generation. Align otherwise unplaced partners
  // with their relatives, never pull a niece up to her uncle's generation.
  const level = new Map<string, number>();
  const active = new Set<string>();
  function rank(name: string): number {
    if (level.has(name)) return level.get(name)!;
    if (active.has(name)) throw Error("Cyclic parentage in family tree");
    active.add(name);
    const ancestors = parents.get(name);
    let value = 0;
    if (ancestors) value = 1 + Math.max(...[...ancestors].map(rank));
    else {
      const peers = siblings.flatMap((e) =>
        e.from === name ? [e.to] : e.to === name ? [e.from] : [],
      );
      for (const f of families.values())
        if (f.parents.includes(name))
          peers.push(...f.parents.filter((p) => p !== name));
      const peer = peers.find((p) => parents.has(p) && !active.has(p));
      if (peer) value = rank(peer);
    }
    active.delete(name);
    level.set(name, value);
    return value;
  }
  for (const name of people) rank(name);
  return {
    house,
    people: [...people],
    families: [...families.values()],
    parents,
    siblings,
    branches,
    level,
  };
}
export type Pedigree = ReturnType<typeof pedigree>;

import type { Pedigree } from "./pedigree.js";

export const pitch = 206,
  cardWidth = 166;
export const center = (xs: number[]) => (Math.min(...xs) + Math.max(...xs)) / 2;

// Join adjacent partners into chains, e.g. Aemma — Viserys — Alicent.
// Keep the endpoints available for another union or a sibling tie.
function order(row: string[], t: Pedigree, anchor: Map<string, number>) {
  const blocks = row.map((n) => [n]);
  const links = [
    ...t.families.map((f) => f.parents),
    ...t.siblings.map((e) => [e.from, e.to]),
  ];
  for (const [a, b] of links) {
    const l = blocks.find((g) => g.includes(a)),
      r = blocks.find((g) => g.includes(b));
    if (
      !l ||
      !r ||
      l === r ||
      !(l[0] === a || l.at(-1) === a) ||
      !(r[0] === b || r.at(-1) === b)
    )
      continue;
    if (l[0] === a) l.reverse();
    if (r.at(-1) === b) r.reverse();
    l.push(...r);
    blocks.splice(blocks.indexOf(r), 1);
  }
  const target = (g: string[]) => {
    const xs = g.filter((n) => anchor.has(n)).map((n) => anchor.get(n)!);
    return xs.length ? center(xs) : 0;
  };
  for (const g of blocks) {
    const placed = g.filter((n) => anchor.has(n));
    if (
      placed.length > 1 &&
      anchor.get(placed[0])! > anchor.get(placed.at(-1)!)!
    )
      g.reverse();
  }
  const ordered = blocks.sort((a, b) => target(a) - target(b));
  // Face the relevant marriage toward an older-generation partner of
  // one of its children. This keeps the two descendant groups separate.
  for (const g of ordered) {
    if (g.length < 3) continue;
    for (const f of t.families) {
      if (!f.children.length || !f.parents.every((n) => g.includes(n)))
        continue;
      const peer = t.families
        .flatMap((other) =>
          other.parents.some((n) => f.children.includes(n))
            ? other.parents
            : [],
        )
        .find((n) => row.includes(n) && !g.includes(n));
      if (!peer) continue;
      const left = ordered.flat().indexOf(peer) < ordered.flat().indexOf(g[0]);
      if (left !== f.parents.includes(g[0])) g.reverse();
      break;
    }
  }
  return ordered.flat();
}

// Pool overlapping groups until the required separation holds. With ranks
// fixed, this minimizes squared displacement from the preferred centers.
function spread(goals: number[]) {
  const pools: { start: number; sum: number; count: number }[] = [];
  for (const [i, goal] of goals.entries()) {
    const group = { start: i, sum: goal - i * pitch, count: 1 };
    while (pools.length) {
      const last = pools.at(-1)!;
      if (last.sum / last.count <= group.sum / group.count) break;
      pools.pop();
      group.start = last.start;
      group.sum += last.sum;
      group.count += last.count;
    }
    pools.push(group);
  }
  return pools.flatMap((g) =>
    Array.from({ length: g.count }, (_, i) =>
      Math.round(g.sum / g.count + (g.start + i) * pitch),
    ),
  );
}

export function layout(t: Pedigree) {
  const rows: string[][] = Array.from(
    { length: Math.max(0, ...t.level.values()) + 1 },
    () => [],
  );
  const x = new Map<string, number>();
  const pos = (name: string) => x.get(name)!;
  for (const n of t.people) rows[t.level.get(n)!].push(n);
  for (const [i, row] of rows.entries()) {
    const anchors = new Map<string, number>();
    for (const n of row) {
      const parents = [...(t.parents.get(n) ?? [])].filter(
        (p) => t.level.get(p) === i - 1,
      );
      if (parents.length) anchors.set(n, center(parents.map(pos)));
    }
    rows[i] = order(row, t, anchors);
    rows[i].forEach((n, j) => x.set(n, (j - (row.length - 1) / 2) * pitch));
  }
  // Pull parents toward their children's midpoint and children toward their
  // nearest parents. Keep childless partners adjacent to their family.
  for (let pass = 0; pass < 8; pass++) {
    for (const row of pass % 2 ? rows : [...rows].reverse()) {
      const goals = row.map((n) => {
        const targets: number[] = [];
        for (const f of t.families) {
          if (f.children.includes(n)) {
            const nearest = f.parents.filter(
              (p) => t.level.get(p) === t.level.get(n)! - 1,
            );
            targets.push(center(nearest.map(pos)));
          }
          if (!f.parents.includes(n)) continue;
          const peer = f.parents.find(
            (p) => p !== n && t.level.get(p) === t.level.get(n),
          );
          const offset = peer ? (Math.sign(pos(n) - pos(peer)) * pitch) / 2 : 0;
          if (
            f.children.length &&
            t.level.get(f.children[0]) === t.level.get(n)! + 1
          )
            targets.push(center(f.children.map(pos)) + offset);
          if (peer) targets.push(pos(peer) + 2 * offset);
        }
        return targets.length
          ? targets.reduce((a, b) => a + b) / targets.length
          : pos(n);
      });
      const placed = spread(goals);
      const shift = Math.round(center(placed) * 0.45);
      placed.forEach((v, i) => x.set(row[i], v - shift));
    }
  }
  return { rows, pos };
}

import type { Edge } from "./index.js";
import { pedigree } from "./pedigree.js";
import { layout, center, cardWidth } from "./layout.js";

function wrap(name: string) {
  const [full, ...extra] = name.split(/ (?=[(\[])/);
  const words = full.split(" ");
  const last = words.length > 1 ? words.pop() : undefined;
  const lines = [words.join(" "), last, ...extra].filter(
    (v): v is string => !!v,
  );
  return lines.flatMap((line) => {
    const result: string[] = [];
    for (const word of line.split(" ")) {
      if (!result.length || result.at(-1)!.length + word.length >= 21)
        result.push(word);
      else result[result.length - 1] += " " + word;
    }
    return result;
  });
}
export function familySvg(
  root: string,
  edges: Edge[],
  xml: (s: string) => string,
) {
  const t = pedigree(root, edges),
    { rows, pos } = layout(t);
  const half = cardWidth / 2;
  const xs = t.people.map(pos);
  const mid = xs.length ? center(xs) : 0;
  const titleWidth = Math.max(264, root.length * 12);
  const radius =
    Math.max(
      t.house ? titleWidth / 2 : 0,
      ...xs.map((x) => Math.abs(x - mid) + half),
      ...t.branches.map((b) => (b.length + 8) * 5),
    ) + 25;
  const left = mid - radius,
    right = mid + radius;
  const paths: string[] = [],
    cards: string[] = [];
  function text(x: number, y: number, s: string, size = 15, bold = false) {
    return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${bold ? 600 : 400}">${xml(s)}</text>`;
  }
  function rect(x: number, y: number, w: number, h: number, fill: string) {
    return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="9" fill="${fill}"/>`;
  }
  function path(d: string, double = false) {
    const stroke = (width: number, color: string) =>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
    paths.push(
      stroke(double ? 10 : 6, "white") +
        stroke(double ? 6 : 2, "#698498") +
        (double ? stroke(2, "white") : ""),
    );
  }
  let top = 22;
  if (t.house) {
    cards.push(
      rect(mid, top + 22, titleWidth, 44, "#ffe9bd"),
      text(mid, top + 29, root, 20, true),
    );
    top += 70;
  }
  const y = new Map<string, number>();
  const heights = rows.map((row) =>
    Math.max(64, ...row.map((n) => wrap(n).length * 20 + 20)),
  );
  const rowY: number[] = [];
  for (const [i, row] of rows.entries()) {
    const siblings = t.siblings.filter(
      (e) => row.includes(e.from) && row.includes(e.to),
    );
    if (siblings.length) top += 46;
    const h = heights[i],
      cy = top + h / 2;
    rowY.push(cy);
    for (const n of row) {
      const x = pos(n),
        lines = wrap(n);
      y.set(n, cy);
      cards.push(
        `<g><title>${xml(n)}</title>`,
        rect(x, cy, cardWidth, h, n === root ? "#ffe9bd" : "#e3eff5"),
        ...lines.map((s, j) =>
          text(
            x,
            cy + (j - (lines.length - 1) / 2) * 20 + 5,
            s,
            j === 0 ? 17 : 14,
            j === 0,
          ),
        ),
        "</g>",
      );
    }
    if (siblings.length) {
      const xs = [
        ...new Set(
          siblings
            .flatMap((e) => [e.from, e.to])
            .map((n) => pos(n) + (t.parents.has(n) ? 32 : 0)),
        ),
      ].sort((a, b) => a - b);
      const ty = top - 26,
        label = (xs[0] + xs[1]) / 2;
      path(
        `M${xs[0]} ${ty} H${xs.at(-1)} ` +
          xs.map((x) => `M${x} ${ty} V${top}`).join(" "),
      );
      cards.push(
        rect(label, ty, 82, 23, "white"),
        text(label, ty + 5, "Siblings"),
      );
    }
    top += h + 88;
  }
  // A joint descent is not necessarily a marriage. Only explicit spouse
  // records get double strokes. Children share a single orthogonal rail.
  for (const [i, row] of rows.entries()) {
    const cy = rowY[i],
      bottom = cy + heights[i] / 2;
    const unions = t.families.filter(
      (f) => Math.max(...f.parents.map((n) => t.level.get(n)!)) === i,
    );
    const descents: {
      joint: number;
      start: number;
      xs: number[];
      lo: number;
      hi: number;
    }[] = [];
    for (const f of unions) {
      const [a, b] = [...f.parents].sort(
        (u, v) => y.get(v)! - y.get(u)! || pos(u) - pos(v),
      );
      let joint = pos(a),
        start = bottom;
      if (b) {
        const ax = pos(a),
          bx = pos(b);
        if (y.get(b) === cy) {
          joint = (ax + bx) / 2;
          start = cy;
          if (row.indexOf(b) - row.indexOf(a) === 1)
            path(`M${ax + half} ${cy} H${bx - half}`, f.married);
          else {
            start = bottom + 16;
            path(
              `M${ax + 26} ${bottom} V${start} H${bx - 26} V${bottom}`,
              f.married,
            );
          }
        } else {
          // For a cross-generation couple, join beside the younger partner,
          // leaving both bloodlines attached to their own generation.
          const adjacent = unions.find(
            (other) =>
              other !== f &&
              other.parents.includes(a) &&
              other.parents.every((n) => row.includes(n)) &&
              other.parents.length === 2,
          );
          const side = adjacent
            ? Math.sign(ax - pos(adjacent.parents.find((n) => n !== a)!))
            : Math.sign(bx - ax) || -1;
          joint = ax + side * (half + 18);
          const bend = cy - heights[i] / 2 - 19;
          const partners = unions
            .filter((other) => other.parents.includes(b))
            .map((other) => other.parents.find((n) => n !== b)!)
            .sort((u, v) => pos(u) - pos(v));
          const origin =
            bx +
            (partners.indexOf(a) - (partners.length - 1) / 2) *
              Math.min(64, 120 / partners.length);
          path(
            `M${origin} ${y.get(b)! + heights[t.level.get(b)!] / 2} V${bend} H${joint} V${cy} H${ax + side * half}`,
            f.married,
          );
          start = cy;
        }
      }
      if (!f.children.length) continue;
      const xs = f.children.map(pos);
      const lo = Math.min(joint, ...xs),
        hi = Math.max(joint, ...xs);
      descents.push({ joint, start, xs, lo, hi });
    }
    // Route the outward runs before the inner ones. A line to a far
    // subtree can then pass below the nearer union without crossing it.
    descents.sort(
      (a, b) => Math.abs(center(b.xs) - mid) - Math.abs(center(a.xs) - mid),
    );
    const rails: [number, number][][] = [];
    for (const { joint, start, xs, lo, hi } of descents) {
      let lane = rails.findIndex((r) =>
        r.every(([l, h]) => h + 8 < lo || hi + 8 < l),
      );
      if (lane < 0) {
        lane = rails.length;
        rails.push([]);
      }
      rails[lane].push([lo, hi]);
      const bus = bottom + 36 + lane * 14;
      const end = rowY[i + 1] - heights[i + 1] / 2;
      path(
        `M${joint} ${start} V${bus} M${lo} ${bus} H${hi} ` +
          xs.map((x) => `M${x} ${bus} V${end}`).join(" "),
      );
    }
  }
  top -= 88;
  for (const branch of t.branches) {
    top += 32;
    cards.push(text(mid, top, "Branch: " + branch));
  }
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} 0 ${right - left} ${top + 22}" font-family="Arial, sans-serif" text-anchor="middle" fill="#17324a">`,
    `<rect x="${left}" width="${right - left}" height="${top + 22}" fill="white"/>`,
    ...paths,
    ...cards,
    "</svg>",
  ].join("\n");
}

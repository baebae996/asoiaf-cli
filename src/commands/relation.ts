import {
  defineCommand,
  type Handler,
  type Configure,
} from "../core/command.js";
import { choice } from "../core/options.js";
import { type Person } from "../data.js";
import { type Edge } from "../render.js";
import { type Catalog, house, houses, normalize, find } from "../catalog.js";

type Link = { from: string; to: string; type: string; label: string };
function linksFor(db: Catalog) {
  const links: Link[] = [];
  function pair(
    a: string,
    b: string,
    type: string,
    label: string,
    reverse: string,
  ) {
    links.push(
      { from: a, to: b, type, label },
      { from: b, to: a, type, label: reverse },
    );
  }
  for (const p of db.people) {
    for (const parent of db.parents(p))
      pair(p.name, parent.name, "blood", "parent", "child");
    for (const other of db.siblings(p))
      if (p.id < other.id)
        pair(p.name, other.name, "blood", "sibling", "sibling");
    for (const other of db.spouses(p))
      if (p.id < other.id)
        pair(p.name, other.name, "marriage", "spouse", "spouse");
    if (p.house)
      pair(p.name, "House " + p.house, "membership", "member of", "member");
    for (const d of db.mounts(p))
      pair(p.name, d.name, "rider", "rides", "ridden by");
  }
  for (const h of houses) {
    const name = "House " + h.name;
    if (h.liege !== "Iron Throne")
      pair(name, "House " + h.liege, "feudal", "sworn to", "overlord of");
    else if (h.name !== "Targaryen")
      pair(name, "House Targaryen", "feudal", "sworn to", "overlord of");
    for (const land of [h.seat, ...Object.values(h.lands ?? {}).flat()])
      if (
        land !== "Unknown" &&
        !links.some((e) => e.from === name && e.to === land)
      )
        pair(name, land, "land", "holds", "held by");
  }
  for (const p of db.people) {
    for (const other of db.spouses(p)) {
      if (p.house && other.house && p.house !== other.house)
        links.push({
          from: "House " + p.house,
          to: "House " + other.house,
          type: "marriage",
          label: "marriage of " + p.name + " and " + other.name,
        });
    }
  }
  pair("House Bracken", "House Blackwood", "rivalry", "rivals", "rivals");
  pair("House Targaryen", "House Velaryon", "alliance", "allies", "allies");
  pair(
    db.byId("daeron").name,
    db.byId("ormund").name,
    "social",
    "squire to",
    "knight of",
  );
  pair(
    db.byId("otto").name,
    db.byId("viserys").name,
    "political",
    "Hand of",
    "advised by",
  );
  pair(
    db.byId("corlys").name,
    db.byId("rhaenyra").name,
    "political",
    "Hand of",
    "advised by",
  );
  return links;
}

// For kinship, walk toward an ancestor first, then toward descendants.
// Reversing through a shared child would incorrectly make spouses blood relatives.
function kinship(a: Person, b: Person, links: Link[], all: boolean) {
  const paths: Link[][] = [];
  function visit(current: string, path: Link[], down: boolean) {
    if (current === b.name) {
      paths.push(path);
      return;
    }
    if (path.length >= 12) return;
    for (const e of links) {
      if (
        e.from !== current ||
        e.type !== "blood" ||
        (down && e.label !== "child")
      )
        continue;
      if (path.some((x) => x.from === e.to)) continue;
      if (path.at(-1)?.label === "parent" && e.label === "child") continue;
      // Suppress paths that detour through a closer relative on the same line.
      if (
        path.some((x) =>
          links.some(
            (y) => y.type === "blood" && y.from === x.from && y.to === e.to,
          ),
        )
      )
        continue;
      visit(e.to, path.concat(e), down || e.label !== "parent");
    }
  }
  visit(a.name, [], false);
  paths.sort((x, y) => x.length - y.length);
  return all ? paths : paths.slice(0, 1);
}
function term(p: Person, steps: string[]) {
  const f = p.gender === "female";
  const up = steps.filter((x) => x === "parent").length,
    down = steps.filter((x) => x === "child").length;
  if (!steps.includes("sibling")) {
    const depth = up + down;
    return (
      "great-".repeat(Math.max(0, depth - 2)) +
      (depth > 1 ? "grand" : "") +
      (up ? (f ? "daughter" : "son") : f ? "mother" : "father")
    );
  }
  if (!up && !down) return f ? "sister" : "brother";
  if (!up) return "great-".repeat(down - 1) + (f ? "aunt" : "uncle");
  if (!down) return "great-".repeat(up - 1) + (f ? "niece" : "nephew");
  const n = Math.min(up, down),
    removed = Math.abs(up - down);
  return (
    (["", "first", "second", "third"][n] ?? n + "th") +
    " cousin" +
    (removed === 1
      ? " once removed"
      : removed === 2
        ? " twice removed"
        : removed
          ? " " + removed + " times removed"
          : "")
  );
}
function resolve(db: Catalog, input: string, kind?: string) {
  if (kind === "house" || /^house /i.test(input))
    return "House " + house(input).name;
  if (kind === "character") return db.person(input).name;
  const options = [
    ...db.people,
    ...db.dragons,
    ...houses,
    ...houses.flatMap((h) =>
      [h.seat, ...Object.values(h.lands ?? {}).flat()].map((name) => ({
        name,
      })),
    ),
  ];
  const item = find(
    [...new Map(options.map((x) => [normalize(x.name), x])).values()],
    input,
  );
  return houses.some((h) => h.name === item.name)
    ? "House " + item.name
    : item.name;
}
export function relation(kind?: string): Handler {
  return (db, [left, right], o) => {
    const a = resolve(db, left, kind),
      b = resolve(db, right, kind);
    if (a === b) throw Error("Choose two different entities");
    const links = linksFor(db);
    const p = db.people.find((x) => x.name === a),
      q = db.people.find((x) => x.name === b);
    const paths: Link[][] = [];
    if (p && q && ["all", "blood"].includes(o.type ?? "all"))
      paths.push(...kinship(p, q, links, !!o.all));
    for (const edge of links.filter(
      (e) =>
        e.from === a &&
        e.to === b &&
        e.type !== "blood" &&
        (o.type === "all" || o.type === e.type),
    ))
      paths.push([edge]);
    if (o.type === "all" && o.all === true && p && q) {
      for (const e of links.filter(
        (e) => e.from === a && e.type === "marriage",
      )) {
        const indirect = links.find(
          (x) => x.from === e.to && x.to === b && x.type === "blood",
        );
        if (indirect) paths.push([e, indirect]);
      }
    }
    if (!paths.length && o.type !== "blood") {
      const queue: { name: string; path: Link[] }[] = [{ name: a, path: [] }];
      const seen = new Set([a]);
      for (const node of queue) {
        if (node.name === b) {
          paths.push(node.path);
          break;
        }
        for (const edge of links) {
          if (edge.from !== node.name || seen.has(edge.to)) continue;
          if (o.type !== "all" && edge.type !== o.type) continue;
          if (o.type === "marriage" && node.path.length) continue;
          seen.add(edge.to);
          queue.push({ name: edge.to, path: node.path.concat(edge) });
        }
      }
    }
    paths.sort((x, y) => x.length - y.length);
    const chosen = paths.slice(0, o.all ? o.limit : 1);
    const data = chosen.map((path) => {
      const blood = path.every((e) => e.type === "blood");
      const labels = path.map((e) => e.label);
      const inverse = labels
        .slice()
        .reverse()
        .map((l) => (l === "parent" ? "child" : l === "child" ? "parent" : l));
      const forward = blood && p ? term(p, labels) : labels.join(" → ");
      const reverse =
        blood && q
          ? term(q, inverse)
          : path
              .slice()
              .reverse()
              .map(
                (e) =>
                  links.find(
                    (x) =>
                      x.from === e.to && x.to === e.from && x.type === e.type,
                  )?.label,
              )
              .join(" → ");
      return {
        from: a,
        relationship: forward,
        to: b,
        reverse,
        path: path.map((e) => e.from + " → " + e.to).join(" / "),
      };
    });
    const edges: Edge[] = [
      ...new Map(
        chosen.flat().map((edge) => [JSON.stringify(edge), edge]),
      ).values(),
    ];
    return {
      data,
      root: a,
      edges,
      notes: data.length
        ? [
            ...new Set(
              data.map(
                (x) =>
                  a +
                  " → " +
                  b +
                  ": " +
                  x.relationship +
                  "; reverse: " +
                  x.reverse,
              ),
            ),
          ]
        : ["No recorded path for this filter."],
      pages: [...new Set(edges.flatMap((e) => [e.from, e.to]))],
    };
  };
}
export const relationOptions: Configure = (c) => {
  choice(
    c,
    "type",
    [
      "all",
      "blood",
      "marriage",
      "political",
      "social",
      "feudal",
      "alliance",
      "rivalry",
      "membership",
      "land",
      "rider",
    ],
    "all",
  );
  c.option("--all", "Include alternate paths");
  c.addHelpText(
    "after",
    "--type blood uses biological ancestry unless --lineage is specified.",
  );
};
export default defineCommand(
  "relation <a> <b>",
  "Find directed relationships between two entities",
  relation(),
  relationOptions,
  { splitLineage: true, bloodDefault: true },
);

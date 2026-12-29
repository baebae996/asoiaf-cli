import { places } from "../map/places.js";
import { Catalog, houses, find } from "./catalog.js";
import type { Command } from "commander";
export function shortcuts(app: Command, groups: Command[], input: string[]) {
  const argv = [...input];
  const values = new Set(
    app.options.filter((o) => o.required).flatMap((o) => [o.short, o.long]),
  );
  function positional(start: number) {
    for (let i = start; i < argv.length; i++) {
      if (values.has(argv[i])) {
        i++;
        continue;
      }
      if (!argv[i].startsWith("-")) return i;
    }
    return -1;
  }
  const i = positional(0);
  function lookup(parent: Command, word: string) {
    return parent.commands.find(
      (c) => c.name() === word || c.aliases().includes(word),
    );
  }
  if (i >= 0) {
    const group = lookup(app, argv[i]);
    if (!group && argv[i] !== "help") {
      const canon =
        argv.includes("book") || argv.includes("--canon=book")
          ? "book"
          : "show";
      const db = new Catalog(canon, "legal");
      const items = [
        ...places.map((p) => ({
          ...p,
          aliases: p.aliases.filter((a) => !houses.some((h) => h.name === a)),
        })),
        ...db.people,
        ...db.dragons,
        ...houses.map((h) => ({ ...h, aliases: ["House " + h.name] })),
      ];
      if (
        argv.some(
          (v, i) =>
            v === "--canon=both" || (v === "--canon" && argv[i + 1] === "both"),
        )
      ) {
        const book = new Catalog("book", "legal");
        const names = new Set(items.map((x) => x.name));
        items.push(
          ...[...book.people, ...book.dragons].filter(
            (x) => !names.has(x.name),
          ),
        );
      }
      const match = find(items, argv[i]);
      const kind =
        "types" in match
          ? "map"
          : "id" in match
            ? "character"
            : "seat" in match
              ? "house"
              : "dragon";
      argv.splice(i, 1, kind, "info", match.name);
    } else if (group && groups.includes(group)) {
      const j = positional(i + 1);
      if (j >= 0 && !lookup(group, argv[j]) && lookup(group, "info"))
        argv.splice(j, 0, "info");
    }
  }
  return argv;
}

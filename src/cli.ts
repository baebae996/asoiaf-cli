#!/usr/bin/env node
import { selectRows } from "./core/result.js";
import { places } from "./places.js";
import { Command, Option, InvalidArgumentError } from "commander";
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import {
  Catalog,
  UnavailableInCanon,
  bookSource,
  wiki,
  houses,
  find,
} from "./catalog.js";
import { render, type Result } from "./render.js";

export interface Flags {
  character?: string;
  organization?: string;
  detail: "simple" | "detailed";
  continent?: string;
  at?: string;
  ages?: boolean;
  lineage?: string;
  current?: boolean;
  wild?: boolean;
  status?: string;
  condition?: string;
  season?: string;
  actions?: string[];
  zoom?: string;
  nearby?: boolean;
  depth: number;
  from?: number;
  to?: number;
  limit?: number;
  house?: string;
  gender?: string;
  faction?: string;
  region?: string;
  rider?: string | boolean;
  title?: string;
  episode?: string;
  appeared?: boolean;
  sort?: string;
  type?: string;
  history?: boolean;
  line?: string;
  direction?: string;
  siblings?: boolean;
  spouses?: boolean;
  generation?: number;
  recursive?: boolean;
  riders?: boolean;
  root?: string;
  includeSpouses?: boolean;
  includeBranches?: boolean;
  all?: boolean;
}
export type Handler = (db: Catalog, args: string[], opts: Flags) => Result;
export type Configure = (command: Command) => void;
export function positive(value: string) {
  if (
    !/^\d+$/.test(value) ||
    Number(value) < 1 ||
    !Number.isSafeInteger(Number(value))
  )
    throw new InvalidArgumentError("Expected a positive integer");
  return Number(value);
}
export function choice(
  command: Command,
  key: string,
  choices: string[],
  fallback?: string,
) {
  const option = new Option("--" + key + " <value>").choices(choices);
  if (fallback) option.default(fallback);
  command.addOption(option);
}
export function range(command: Command) {
  command
    .option("--from <year>", "Start year AC", positive)
    .option("--to <year>", "End year AC", positive);
}
export function treeOptions(c: Command) {
  c.option("--depth <generations>", "Generations to expand", positive, 2);
}
const app = new Command("asoiaf")
  .description("Explore House of the Dragon")
  .version("0.4.0")
  .addHelpText(
    "after",
    "\nShortcuts: asoiaf Daemon | hotd Vhagar | asoiaf house Hightower\nData: curated HOTD records. Missing entries do not imply absence.",
  )
  .showHelpAfterError();
choice(app, "series", ["hotd"], "hotd");
choice(app, "canon", ["show", "book", "both"], "show");
choice(app, "lineage", ["legal", "biological", "both"], "legal");
choice(app, "detail", ["simple", "detailed"], "simple");
choice(
  app,
  "format",
  ["text", "json", "table", "markdown", "tree", "svg", "png", "mermaid"],
  "text",
);
app
  .option("--source", "Include references")
  .option("--limit <count>", "Maximum results", positive)
  .option("-o, --output <file>", "Write the result to a file");
const groups = [
  app.command("timeline").alias("t"),
  app.command("institution").alias("i"),
  app.command("military").alias("mil"),
  app.command("faction").alias("f"),
  app.command("map").alias("m"),
  app.command("character").alias("c"),
  app.command("house").alias("h"),
  app.command("dragon").alias("d"),
];
export function register(
  path: string,
  description: string,
  handler: Handler,
  configure?: Configure,
) {
  const [prefix, ...tail] = path.split(" ");
  const parent = groups.find((g) => g.name() === prefix);
  const cmd = (parent ?? app)
    .command(parent ? tail.join(" ") : path)
    .description(description);
  configure?.(cmd);
  cmd.action(async (...params) => {
    const o = cmd.optsWithGlobals<
      Flags & {
        format: string;
        canon: "book" | "show" | "both";
        lineage: string;
        source?: boolean;
        output?: string;
      }
    >();
    if (
      prefix === "military" &&
      cmd.name() === "list" &&
      Array.isArray(o.type)
    ) {
      o.actions = o.type;
      delete o.type;
    }
    const args = params.slice(0, -2).flat() as string[];
    if (o.from && o.to && o.from > o.to)
      throw Error("--from cannot exceed --to");
    if (o.depth > 32) throw Error("Maximum depth is 32");
    if (
      cmd.name() === "relation" &&
      o.type === "blood" &&
      app.getOptionValueSource("lineage") === "default"
    )
      o.lineage = "biological";
    const results: Result[] = [];
    let missing: UnavailableInCanon | undefined;
    let matched = false;
    const showOnly = [
      "map",
      "faction",
      "military",
      "timeline",
      "institution",
    ].includes(prefix);
    if (showOnly && o.canon !== "show")
      throw Error("Only show records are available for " + prefix);
    const split =
      !showOnly &&
      [
        "tree",
        "relation",
        "ancestors",
        "descendants",
        "family",
        "info",
      ].includes(cmd.name()) &&
      prefix !== "dragon" &&
      !(prefix === "house" && cmd.name() !== "tree");
    for (const canon of o.canon === "both" ? ["show", "book"] : [o.canon]) {
      for (const line of o.lineage === "both" && split
        ? ["legal", "biological"]
        : [o.lineage === "both" ? "legal" : o.lineage]) {
        const db = new Catalog(canon === "book" ? "book" : "show", line);
        let r: Result;
        try {
          r = handler(db, args, o);
          matched = true;
        } catch (error) {
          if (o.canon !== "both" || !(error instanceof UnavailableInCanon))
            throw error;
          missing = error;
          results.push({
            canon,
            lineage: split ? line : undefined,
            data: [],
            notes: [error.message],
          });
          continue;
        }
        if (!r.root && Array.isArray(r.data) && o.limit)
          r.data = selectRows(r.data, o);
        r.canon = canon;
        if (split) r.lineage = line;
        if (o.source)
          r.sources =
            canon === "book"
              ? [bookSource]
              : [
                  ...new Set(
                    (r.pages ?? []).map((p) =>
                      p.startsWith("https://") ? p : wiki(p),
                    ),
                  ),
                ];
        if (r.map && ["png", "svg"].includes(o.format)) {
          if (!o.output && o.format === "png")
            throw Error("PNG requires -o <file>");
          const { draw } = await import("./cartography.js");
          const image = await draw(r.map, o.format);
          if (o.output) writeFileSync(o.output, image);
          else console.log(image.toString());
          return;
        }
        if (o.format === "png") throw Error("PNG requires a map query");
        delete r.map;
        delete r.pages;
        results.push(r);
      }
    }
    if (!matched && missing) throw missing;
    const out = render(results, o.format);
    if (o.output) writeFileSync(o.output, out + "\n");
    else console.log(out);
  });
}

async function main() {
  const modules = new URL("./commands/", import.meta.url);
  if (existsSync(modules))
    for (const file of readdirSync(modules).sort()) {
      if (file.endsWith(".js")) await import(new URL(file, modules).href);
    }
  const argv = process.argv.slice(2);
  const values = new Set([
    "--canon",
    "--detail",
    "--series",
    "--format",
    "--lineage",
    "--limit",
    "-o",
    "--output",
  ]);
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
  await app.parseAsync(argv, { from: "user" });
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

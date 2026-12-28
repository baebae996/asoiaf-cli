#!/usr/bin/env node
import { Command, Option, InvalidArgumentError } from "commander";
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { Catalog, bookSource, wiki } from "./catalog.js";
import { render, type Result } from "./render.js";

export type Flags = Record<string, any>;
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
  .version("0.1.0")
  .showHelpAfterError();
choice(app, "series", ["hotd"], "hotd");
choice(app, "canon", ["show", "book", "both"], "show");
choice(app, "lineage", ["legal", "biological", "both"], "legal");
choice(app, "detail", ["simple", "detailed"], "simple");
choice(
  app,
  "format",
  ["text", "json", "table", "markdown", "tree", "svg", "mermaid"],
  "text",
);
app
  .option("--source", "Include references")
  .option("--limit <count>", "Maximum results", positive)
  .option("-o, --output <file>", "Write the result to a file");
const groups = [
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
  cmd.action((...params) => {
    const o = cmd.optsWithGlobals();
    const args = params.slice(0, -2).flat() as string[];
    if (o.from > o.to) throw Error("--from cannot exceed --to");
    if (o.depth > 32) throw Error("Maximum depth is 32");
    const results: Result[] = [];
    const split =
      [
        "tree",
        "relation",
        "ancestors",
        "descendants",
        "family",
        "info",
      ].includes(cmd.name()) && prefix !== "dragon";
    for (const canon of o.canon === "both" ? ["show", "book"] : [o.canon]) {
      for (const line of o.lineage === "both" && split
        ? ["legal", "biological"]
        : [o.lineage === "both" ? "legal" : o.lineage]) {
        const db = new Catalog(canon, line);
        const r = handler(db, args, o);
        if (Array.isArray(r.data) && o.limit) r.data = r.data.slice(0, o.limit);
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
        delete r.pages;
        results.push(r);
      }
    }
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
    if (!group && lookup(app, "info")) argv.splice(i, 0, "info");
    else if (group && groups.includes(group)) {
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

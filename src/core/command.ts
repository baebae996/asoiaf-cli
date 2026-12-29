import { readFileSync } from "node:fs";
import { Command } from "commander";
import { Catalog, UnavailableInCanon } from "./catalog.js";
import type { Result } from "../render/index.js";
import { finalizeResult } from "./result.js";
import { choice, positive, type Flags } from "./options.js";
import { output } from "./output.js";
export type Handler = (db: Catalog, args: string[], opts: Flags) => Result;
export type Configure = (command: Command) => void;

interface Policy {
  splitLineage?: boolean;
  bloodDefault?: boolean;
}
export function defineCommand(
  path: string,
  description: string,
  handler: Handler,
  configure?: Configure,
  policy: Policy = {},
) {
  return { path, description, handler, configure, policy };
}
const definitions = [
  { name: "episode", alias: "ep", showOnly: true },
  { name: "timeline", alias: "t", showOnly: true },
  { name: "institution", alias: "i", showOnly: true },
  { name: "military", alias: "mil", showOnly: true },
  { name: "faction", alias: "f", showOnly: true },
  { name: "map", alias: "m", showOnly: true },
  { name: "character", alias: "c", showOnly: false },
  { name: "house", alias: "h", showOnly: false },
  { name: "dragon", alias: "d", showOnly: false },
];
export function createApp(commands: ReturnType<typeof defineCommand>[]) {
  const app = new Command("asoiaf")
    .description("Explore House of the Dragon")
    .version(
      JSON.parse(
        readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
      ).version,
    )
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

  const groups = definitions.map((g) => app.command(g.name).alias(g.alias));
  for (const { path, description, handler, configure, policy } of commands) {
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
      const args = params.slice(0, -2).flat() as string[];
      if (o.from && o.to && o.from > o.to)
        throw Error("--from cannot exceed --to");
      if (o.depth > 32) throw Error("Maximum depth is 32");
      if (
        policy.bloodDefault &&
        o.type === "blood" &&
        app.getOptionValueSource("lineage") === "default"
      )
        o.lineage = "biological";
      const results: Result[] = [];
      let missing: UnavailableInCanon | undefined;
      let matched = false;

      const showOnly = definitions.find((g) => g.name === prefix)?.showOnly;
      if (showOnly && o.canon !== "show")
        throw Error("Only show records are available for " + prefix);
      const split = policy.splitLineage;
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
          finalizeResult(r, o, canon, split ? line : undefined);
          results.push(r);
        }
      }
      if (!matched && missing) throw missing;
      await output(results, o);
    });
  }
  return { app, groups };
}

#!/usr/bin/env node
import { createApp } from "./core/command.js";
import { shortcuts } from "./core/shortcuts.js";
import { commands } from "./commands/index.js";
async function main() {
  const { app, groups } = createApp(commands);
  await app.parseAsync(shortcuts(app, groups, process.argv.slice(2)), {
    from: "user",
  });
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});

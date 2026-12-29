# asoiaf-cli

An offline, English-language companion to *House of the Dragon* in the world of *A Song of Ice and Fire*. The `asoiaf` and `hotd` commands use the same data. A separate *Game of Thrones* dataset is outside the current scope.

## Install

Requires Node.js 24.15 or newer. Try it without a global install.

```sh
npx asoiaf-cli character info Daemon
```

Or install both commands globally. The local database is included.

```sh
npm install -g asoiaf-cli
asoiaf --version
hotd dragon compare Vhagar Caraxes
```

For example, run `hotd dragon riders Sheepstealer --canon both` to compare the recorded riders in each adaptation.

```text
show
field   value
dragon  Sheepstealer
riders  Rhaena Targaryen

book
field   value
dragon  Sheepstealer
riders  Nettles
```

This is an unofficial fan project. Coverage is partial and queries may reveal plot details.

## Run from source

Use Node.js 24.15 or newer. Run these commands in the repository directory. The install builds the TypeScript CLI and its local SQLite database.

```sh
npm ci
node dist/cli.js "Ormund Hightower"
npm test
```

Optionally run `npm link` to make both commands available on your PATH.

```sh
asoiaf "Ormund Hightouwer"
asoiaf relation "Ormund Hightower" "Daeron Targaryen" --type blood
hotd character family "Rhaenyra Targaryen" --lineage both
hotd house tree Hightower --format svg -o hightower.svg
hotd dragon compare Vhagar Caraxes
```

## Commands

Use `hotd <group> <command> --help` for arguments and filters. Quote names containing spaces. Short names and approximate English spellings are supported.

| Group | Commands |
| --- | --- |
| `character` (`c`) | list, info, family, tree, relation, ancestors, descendants, titles, dragon, timeline, aliases |
| `house` (`h`) | list, info, members, tree, heads, succession, branches, vassals, liege, relation, lands, dragons, history |
| `dragon` (`d`) | list, info, riders, compare |
| `relation <a> <b>` | Trace connections across the catalog. Use `--type blood` to trace biological ancestry. An explicit `--lineage` overrides this default. |

The defaults are `--series hotd --canon show --lineage legal --detail simple`. Select `--canon book` or `--canon both` for recorded book differences. Use `--lineage biological` or `--lineage both` for alternative parentage. Simple profiles omit death details. Trees, timelines, rider histories and detailed profiles can reveal plot developments.

Use `--source` for references, `--limit` to cap results and `-o <file>` to save output. Text, table, Markdown and JSON suit records. Use tree, Mermaid or SVG for supported relationship diagrams.

## Coverage and credits

The show catalog has 82 characters, 22 houses and 19 dragons. The book catalog has 83 characters, 22 houses and 20 dragons. It includes selected historical relatives. Missing records do not establish that a person had no children or that a house had no heirs. Timelines, succession claims, biographies and book differences are partial. Dragon sizes are qualitative comparisons.

Character credits and episode data draw on the [Game of Thrones Wiki](https://gameofthrones.fandom.com/wiki/Game_of_Thrones_Wiki) and its contributors (CC BY-SA, see individual pages for terms). Other references include George R. R. Martin’s *Fire & Blood* and [Pixomondo’s discussion of dragon visual effects](https://www.artofvfx.com/house-of-the-dragon-sven-martin-vfx-supervisor-pixomondo/).

Queries do not contact external services. See [data checks and sources](DATA.md) for adaptation differences. Edit `data/characters.json`, `src/data.ts` and the book overrides in `src/catalog.ts` to maintain the snapshot, then run `npm test` to rebuild and verify it.

The [MIT license](LICENSE) covers the code. Third-party content retains its original terms.

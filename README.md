# asoiaf-cli

An offline, English-language companion to _House of the Dragon_ in the world of _A Song of Ice and Fire_. The `asoiaf` and `hotd` commands use the same data. A separate _Game of Thrones_ dataset is outside the current scope.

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

| Group              | Commands                                                                                                                               |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `character` (`c`)  | list, info, family, tree, relation, ancestors, descendants, titles, dragon, timeline, aliases                                          |
| `house` (`h`)      | list, info, members, tree, heads, succession, branches, vassals, liege, relation, lands, dragons, history                              |
| `dragon` (`d`)     | list, info, riders, compare                                                                                                            |
| `relation <a> <b>` | Trace connections across the catalog. Use `--type blood` to trace biological ancestry. An explicit `--lineage` overrides this default. |

The defaults are `--series hotd --canon show --lineage legal --detail simple`. Select `--canon book` or `--canon both` for recorded book differences. Use `--lineage biological` or `--lineage both` for alternative parentage. Simple profiles omit death details. Trees, timelines, rider histories and detailed profiles can reveal plot developments.

Use `--source` for references, `--limit` to cap results and `-o <file>` to save output. Text, table, Markdown and JSON suit records. Use tree, Mermaid or SVG for supported relationship diagrams.

## Dragon status and riders

```sh
hotd dragon list --status alive --at S03E08 --sort size --riders
hotd d list --wild --at S02E08
hotd d list --condition injured --at S03E07
hotd d info Sunfyre --at S02E08 --source
hotd d riders Dreamfyre --current
hotd d riders Vhagar --history --at S01E06
hotd d compare Syrax Vermithor Vhagar --sort size --at S03
```

Use `--at` for the end of a show episode or season. Status queries without a cutoff use the latest indexed episode. Ordinary `riders` returns the last recorded bond. Use `--current` or `--at` for the current one and `--history` for earlier bonds. Without a date or state filter, `list --rider` searches all recorded bonds. A dated list searches only current ones. Add `--riders` to display them.

- `--status alive|dead|unknown` uses the last documented life status. Check `lastRecord` for the most recent supporting episode. Unknown life status is excluded from living results.
- `--condition injured|missing|unknown` describes the dragon. An unknown condition does not establish health. The relation column distinguishes a missing rider, a bonded young dragon, an unclaimed dragon and a wild dragon.
- `--wild` includes inferred names, marked in the notes. `--sort size` groups comparable dragons, then places unknown sizes last. Ties are alphabetical. Use `--sort name` for name order.
- Episode queries, current bonds and size ordering use the show catalog. Book and combined queries still support undated rider histories.

## Coverage and credits

The show catalog has 82 characters, 22 houses and 21 dragons. The book catalog has 83 characters, 22 houses and 22 dragons. It includes selected historical relatives. Missing records do not establish that a person had no children or that a house had no heirs. Timelines, succession claims, biographies and book differences are partial. Dragon sizes are qualitative comparisons.

Character credits and episode data draw on the [Game of Thrones Wiki](https://gameofthrones.fandom.com/wiki/Game_of_Thrones_Wiki) and its contributors (CC BY-SA, see individual pages for terms). Other references include George R. R. Martin’s _Fire & Blood_ and [Pixomondo’s discussion of dragon visual effects](https://www.artofvfx.com/house-of-the-dragon-sven-martin-vfx-supervisor-pixomondo/).

Queries do not contact external services. See [data checks and sources](DATA.md) for adaptation differences. Edit `data/characters.json`, `src/data.ts` and the book overrides in `src/catalog.ts` to maintain the snapshot, then run `npm test` to rebuild and verify it.

The [MIT license](LICENSE) covers the code. Third-party content retains its original terms.

## Geography, factions and battles

These show-only commands use English names and offline records. Add `--source` for article links. The links themselves may contain later plot details.

```sh
hotd map list --region Reach --type port
hotd map Tumbleton
hotd m nearby Harrenhal --type castle --limit 3
hotd m control Harrenhal --at S02E03
hotd m strategy Dragonstone
hotd m compare Dragonstone Harrenhal Oldtown
hotd faction list
hotd f greens --at S02
hotd f members black --type house --region Riverlands --at S02E08
hotd f allegiance Bracken --detail detailed --history --at S02
hotd f dragons black --rider Ulf --at S02E08
hotd f compare black green --type territory --at S02
hotd military list --season 3 --type naval --type siege
hotd mil Fishfeed
hotd mil participants "The Gullet" --type dragon
```

Simple queries use each entry's first documented allegiance. These records can span episodes. Use `--at S02` or `--at S02E08` for the last documented state through that point. Detailed queries default to the end of the indexed episodes and may include changes and outcomes. Control and allegiance histories require `--detail detailed --history`. Battle participants reflect the event itself. Battle names, participants and episode filters can reveal plot details.

Coverage is selective. Unknown fields and empty lists indicate insufficient records. A traditional house, a military occupier and a rider's allegiance are recorded separately. Counts cover indexed entries only. Repeat battle types to match any listed type.

### Optional offline maps

Download the original [natural map JPEG](https://www.sermountaingoat.co.uk/map/versions/map_natural.jpg) separately and set `ASOIAF_MAP` to the file path. The CLI verifies the edition before placing markers. Text and JSON work without the image.

```sh
export ASOIAF_MAP="$HOME/Downloads/map_natural.jpg"
hotd m locate Tumbleton --zoom local --nearby --format png -o town.png
hotd f territories black --at S02 --format svg -o holdings.svg
hotd mil map "First Battle of Tumbleton" --format png -o battle.png
```

Use `continent`, `region` (default) or `local` for map zoom. Only indexed markers are eligible. An image shows approximate landmarks on a speculative map. Borders, deployments, routes and mileage are unavailable. See [map attribution and noncommercial share-alike terms](DATA.md#geography).

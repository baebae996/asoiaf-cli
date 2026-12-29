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

**Which dragons are alive at the end of season 3, and who rides them?** Run this show query for a [size-grouped list with riders](#dragon-status-and-riders). The results contain spoilers through the selected episode.

```sh
hotd dragon list --status alive --at S03E08 --sort size --riders
```

Run `hotd dragon riders Sheepstealer --canon both` to compare the recorded riders in each adaptation.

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

## Viewing assistant skill

Use the [asoiaf skill](skills/asoiaf/SKILL.md) to ask in English or Chinese about family connections, dragons, places, factions and battles. Run this in your project and choose your agent when prompted.

```sh
npx skills add baebae996/asoiaf-cli --skill asoiaf
```

In a new chat, try “$asoiaf 奥蒙德·海塔尔和戴伦是什么亲戚？只说身世。” or “Who held Harrenhal as of S02E03, and whose seat was it traditionally?”

The skill uses a compatible installed CLI or, when allowed, runs version 0.4.0 via npx. The CLI works offline after installation. The assistant may look up missing facts online and link the sources unless you request offline answers. Episode limits apply where dated records exist. For best results, specify your viewing progress and what to leave out.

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
| `character` (`c`)  | list, info, age, children, family, tree, relation, ancestors, descendants, titles, dragon, timeline, aliases                           |
| `house` (`h`)      | list, info, members, tree, heads, succession, branches, vassals, liege, relation, lands, dragons, history                              |
| `dragon` (`d`)     | list, info, riders, compare                                                                                                            |
| `timeline` (`t`) | list, info, jumps |
| `institution` (`i`) | list, info, members, holders |
| `relation <a> <b>` | Trace connections across the catalog. Use `--type blood` to trace biological ancestry. An explicit `--lineage` overrides this default. |

The defaults are `--series hotd --canon show --lineage legal --detail simple`. Select `--canon book` or `--canon both` for recorded book differences. Use `--lineage biological` or `--lineage both` for alternative parentage. Simple profiles omit death details. Trees, timelines, rider histories and detailed profiles can reveal plot developments.

Use `--source` for references, `--limit` to cap results and `-o <file>` to save output. Text, table, Markdown and JSON suit records. Use tree, Mermaid or SVG for supported relationship diagrams.

## History and offices

Use a build with the `timeline` and `institution` groups. These examples use the TV continuity.

```sh
hotd t list --from 101 --to 116 --type political
hotd t info "Great Council" --detail detailed --source
hotd t jumps --season 1 --character Rhaenyra
hotd i list --organization "Small Council"
hotd i info "Prince Regent" --detail detailed
hotd i holders Hand --faction greens --at S03E01
hotd i members "Small Council" --at S03E01
hotd c titles Criston --at S03E01
hotd c list --title Hand --at S03E01
hotd c timeline Otto --type office --at S02E06
```

For offices, `--season 3` covers service at any point during that season. `--at S03` is the season finale snapshot. `--at S03E01` uses the end of the premiere. Without a date, role snapshots use the latest covered episode. Use `--history` for earlier terms and proposals. The cast filter `c list --title` searches across terms unless given a cutoff. A season list alone cannot establish simultaneous service.

The timeline uses AC years and episode evidence. Year filters omit undated intervals. First evidence can come after an appointment. Rosters are partial. Unknown indicates missing evidence. Vacant requires a documented vacancy. See [data notes](DATA.md) for scope.

## Ages and children

With asoiaf-cli 0.4.0 or newer, try these queries:

```sh
hotd character age Rhaenyra --at S03E01
hotd character children Rhaenyra --at S03E01 --lineage both --ages
```

Use `hotd character --help` to check an installed CLI for support. Ages are approximate at episode end. Season-only cutoffs use the finale. Without a date, age estimates use the latest indexed episode. Age at death, stillbirth, not yet born and missing evidence are distinct.

The children command lists direct children only, including deceased children. Use `--lineage both` for one row per child with both fathers, `--ages` to add ages and `--detail detailed` for their basis. An explicit date filters to [documented parent links](DATA.md#dated-parent-links). Undated lists include additional background relatives. Only undated lists without ages support books. Results can reveal outcomes through the cutoff.

## Dragon status and riders

Choose a season or episode with `--at S03` or `--at S03E08`. Status queries default to the latest indexed episode. The `lastRecord` column shows when the dragon's life status was last documented. A dragon may have last appeared several episodes earlier.

| Question                                    | Example                                                      |
| ------------------------------------------- | ------------------------------------------------------------ |
| Which dragons were wild?                    | `hotd d list --wild --at S02E08`                             |
| Which dragons were injured?                 | `hotd d list --condition injured --at S03E07`                |
| Who is the current rider?                   | `hotd d riders Dreamfyre --current`                          |
| Who had ridden this dragon by that episode? | `hotd d riders Vhagar --history --at S01E06`                 |
| How do these dragons compare in size?       | `hotd d compare Syrax Vermithor Vhagar --sort size --at S03` |

- **Survival** — `--status` accepts `alive`, `dead` or `unknown`. The living list excludes unconfirmed cases. Wild dragons with inferred names are flagged in the notes.
- **Riders** — `riders` alone shows the last recorded bond. Add `--current` or `--at` to check whether it still holds. On a list, `--riders` displays the bond and `--rider <name>` filters by it. Undated searches without a state filter also match former riders.
- **Condition** — `--condition` accepts `injured`, `missing` or `unknown` for the dragon. A missing rider is marked separately under `relation`.
- **Size** — `--sort size` groups dragons by available evidence. Names within a group are alphabetical, with unknown sizes last. Only the two largest living dragons have an explicit ranking.

Dated queries, current bonds and size sorting use the show catalog. Undated rider histories also support `--canon book` and `--canon both`.

## Coverage and credits

The show catalog has 89 characters, 22 houses and 21 dragons. The book catalog has 90 characters, 22 houses and 22 dragons. It includes selected historical relatives. Missing records do not establish that a person had no children or that a house had no heirs. Timelines, succession claims, biographies and book differences are partial. Dragon sizes are qualitative comparisons.

Character credits and episode data draw on the [Game of Thrones Wiki](https://gameofthrones.fandom.com/wiki/Game_of_Thrones_Wiki) and its contributors (CC BY-SA, see individual pages for terms). Other references include George R. R. Martin’s _Fire & Blood_ and [Pixomondo’s discussion of dragon visual effects](https://www.artofvfx.com/house-of-the-dragon-sven-martin-vfx-supervisor-pixomondo/).

Queries do not contact external services. See [data checks and sources](DATA.md) for adaptation differences. Edit `data/characters.json`, `src/house/data.ts`, `src/dragon/data.ts`, `src/character/siblings.ts` and the book overrides in `src/core/catalog.ts` to maintain the snapshot, then run `npm test` to rebuild and verify it.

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

### Adding a command

Keep each handler in its domain under `src/<domain>/commands/` and register it in that directory's `index.ts`. The CLI loads the domain lists through `src/commands.ts`. Put shared option parsing, episode bounds and result handling in `src/core/`, and output formats in `src/render/`. Update `test/contracts.mjs` and add a behavior test for the command. Run `npm test` to rebuild the generated `dist/` directory and database from scratch.

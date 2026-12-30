# asoiaf-cli

<p align="center"><strong>English</strong> | <a href="https://github.com/baebae996/asoiaf-cli/blob/main/README.zh-CN.md">简体中文</a></p>

An offline, English-language companion to _House of the Dragon_ in the world of _A Song of Ice and Fire_. The `asoiaf` and `hotd` commands use the same data. A separate _Game of Thrones_ dataset is outside the current scope.

This is an unofficial fan project. Coverage is partial. Even simple queries can reveal plot details.

| What do you want to know?                                          | Where to start                                                                      |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| Who are Rhaenyra’s children? Who rides Vhagar?                     | [Characters and houses](#characters-and-houses) · `character`, `house`, `dragon`    |
| Where is Harrenhal? Who controls it? Who fought at the Gullet?     | [Geography and factions](#geography-and-factions) · `map`, `faction`, `military`    |
| How much time passed? Which offices did Criston Cole hold at once? | [History and worldbuilding](#history-and-worldbuilding) · `timeline`, `institution` |
| What did I miss? When was that oath sworn?                         | [Viewing aids](#viewing-aids) · `episode`                                           |
| How do I trace a connection, cite sources or export results?       | [Shared features](#shared-features) · `relation` and common options                 |
| Can I ask in Chinese or follow up in English?                      | [Viewing assistant skill](#viewing-assistant-skill)                                 |

## Install

### Doubao Work desktop

Download `asoiaf-doubao-<version>.zip` from [GitHub Releases](https://github.com/baebae996/asoiaf-cli/releases). In **插件 · 技能 → 添加 → 上传插件**, upload the ZIP without unpacking it. Start a new **本地电脑** task and ask “How are Ormund Hightower and Daeron Targaryen related? No spoilers.”

The plugin can fetch Node.js and the CLI through npx on first use. See the [Doubao Work setup guide](https://github.com/baebae996/asoiaf-cli/blob/main/scripts/doubao/README.md#english) for requirements, updates and map downloads.

### WorkBuddy desktop

Download `asoiaf-workbuddy-<version>.zip` from [GitHub Releases](https://github.com/baebae996/asoiaf-cli/releases). Go to **专家·技能·连接器 → 技能 → 添加技能 → 上传技能** and upload the ZIP as-is. After the security check, start a new task and ask “Who rides Vhagar at the end of House of the Dragon S01E07? No later spoilers.”

WorkBuddy needs terminal access and npx to fetch missing tools. See the [WorkBuddy setup guide](https://github.com/baebae996/asoiaf-cli/blob/main/scripts/workbuddy/README.md#english) for updates, offline use and image exports.

### Command line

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

The episode guide requires asoiaf-cli 0.6.0 or newer. If `hotd --help` lacks `episode`, update with `npm install -g asoiaf-cli@latest`. Use English names and quote names containing spaces. Short names and approximate spellings work too.

## Characters and houses

### Characters and family ties (`character`, `c`)

Start with a name, trace a blood relationship, or check a character’s age and parents at a specific episode.

```sh
asoiaf "Ormund Hightouwer"
hotd character relation "Ormund Hightower" "Daeron Targaryen" --type blood
hotd character family Rhaenyra --lineage both
hotd character age Rhaenyra --at S03E01
hotd character children Rhaenyra --at S03E01 --lineage both --ages
```

Ages are approximate at episode end. Season-only cutoffs use the finale. Without a date, age estimates use the latest indexed episode. Age at death, stillbirth, not yet born and missing evidence are distinct.

The children command lists direct children only, including deceased children. Use `--lineage both` for one row per child with both fathers, `--ages` to add ages and `--detail detailed` for their basis. An explicit date filters to [documented parent links](DATA.md#dated-parent-links). Undated lists include additional background relatives. Only undated lists without ages support books. Results can reveal outcomes through the cutoff.

### Houses (`house`, `h`)

Look up House Hightower, follow its chain of allegiance or save a family tree.

```sh
hotd house info Hightower
hotd house members Hightower
hotd house liege Hightower --recursive
hotd house tree Hightower --format svg -o hightower.svg
```

### Dragons and riders (`dragon`, `d`)

Which dragons are confirmed alive at the end of season 3, and who rides them?

```sh
hotd dragon list --status alive --at S03E08 --sort size --riders
hotd dragon riders Vhagar --at S01E06
```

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

## Geography and factions

These commands use the TV continuity. Add `--source` for references. The linked pages may reveal later events.

### Places and maps (`map`, `m`)

Compare Harrenhal’s traditional house with its wartime controller, then find nearby castles.

```sh
hotd map info Harrenhal
hotd map control Harrenhal --at S02E03
hotd map nearby Harrenhal --type castle --limit 3
hotd map list --region Reach --type port
hotd map strategy Dragonstone
hotd map compare Dragonstone Harrenhal Oldtown
```

### Factions and allegiances (`faction`, `f`)

Find the Riverlands houses supporting the Blacks, trace a house’s allegiance or compare territory at the same cutoff.

```sh
hotd faction list
hotd faction members black --type house --region Riverlands --at S02E08
hotd faction allegiance Bracken --detail detailed --history --at S02
hotd faction dragons black --rider Ulf --at S02E08
hotd faction compare black green --type territory --at S02
```

Without a date, simple queries use each entry's first documented allegiance. These records can span episodes. Use `--at S02` or `--at S02E08` for the last documented state through that point. Detailed queries default to the end of the indexed episodes and may include changes and outcomes. Control and allegiance histories require `--detail detailed --history`.

### Battles and participants (`military`, `mil`)

Repeat `--type` to match any listed battle type. Participants reflect the event itself. Battle names and rosters can reveal outcomes.

```sh
hotd military list --season 3 --type naval --type siege
hotd military info Fishfeed
hotd military participants "The Gullet" --type dragon
```

Coverage is selective. Unknown fields and empty lists indicate insufficient records. A traditional house, a military occupier and a rider's allegiance are recorded separately. Counts cover indexed entries only.

### Optional offline maps

Download the original [natural map JPEG](https://www.sermountaingoat.co.uk/map/versions/map_natural.jpg) separately and set `ASOIAF_MAP` to the file path. The CLI verifies the edition before placing markers. Text and JSON work without the image.

```sh
export ASOIAF_MAP="$HOME/Downloads/map_natural.jpg"
hotd m locate Tumbleton --zoom local --nearby --format png -o town.png
hotd f territories black --at S02 --format svg -o holdings.svg
hotd mil map "First Battle of Tumbleton" --format png -o battle.png
```

Use `continent`, `region` (default) or `local` for map zoom. Only indexed markers are eligible. An image shows approximate landmarks on a speculative map. Borders, deployments, routes and mileage are unavailable. See [map attribution and noncommercial share-alike terms](DATA.md#geography).

## History and worldbuilding

### Events and time jumps (`timeline`, `t`)

Find political events by year, inspect the Great Council or see how Rhaenyra’s estimated age changes across time jumps.

```sh
hotd timeline list --from 101 --to 116 --type political
hotd timeline info "Great Council" --detail detailed --source
hotd timeline jumps --season 1 --character Rhaenyra
```

The TV timeline uses AC years and episode evidence. Year filters omit undated intervals.

### Organizations and offices (`institution`, `i`)

Check who held an office, who sat on the council and which posts one person held at the same time. Use the same episode for all three queries.

```sh
hotd institution holders Hand --faction greens --at S03E01
hotd institution members "Green Council" --at S03E01
hotd character titles Criston --at S03E01
hotd institution info "Prince Regent" --detail detailed
hotd character timeline Otto --type office --at S02E06
```

For offices, `--season 3` covers service at any point during that season. `--at S03` is the season finale snapshot. `--at S03E01` uses the end of the premiere. Without a date, role snapshots use the latest covered episode. Use `--history` for earlier terms and proposals. The cast filter `c list --title` searches across terms unless given a cutoff. A season list alone cannot establish simultaneous service.

First evidence can come after an appointment. Rosters are partial. Unknown indicates missing evidence. Vacant requires a documented vacancy. See [data notes](DATA.md) for scope.

## Viewing aids

### Episode guide (`episode`, `ep`)

The guide covers the first three seasons of the show. Even a short recap can reveal outcomes through the requested episode.

```sh
hotd ep list --season 2
hotd ep info S01E06 --source
hotd ep recap S02 --character Daemon
hotd ep recap --from S01E10 --to S02E01 --format markdown -o recap.md
hotd ep previous "Viserys I" --at S02E07 --type all --limit 2
hotd ep search "oath of fealty" --match mention --at S01E10 --source
hotd ep storylines S02 --location Harrenhal --detail detailed
hotd ep changes S02E04 --type territory
```

- **Recap** accepts an episode, a season, an inclusive range or `--at` for everything through a cutoff. Choose one of `--character`, `--house` or `--faction`. Allegiances use the episode in question.
- **Previous** excludes the episode in progress. It defaults to present-day scenes. Use `--type vision`, `flashback`, `voice` or `all` to include other appearances. Check notes for gaps in the record.
- **Search** matches selected English event labels and aliases. `--match event` finds original records and `--match mention` finds later references. Without a cutoff, search covers the entire index.
- **Storylines** groups connected scenes within the requested scope. **Changes** lists documented transitions during the interval. Unknown means the evidence is insufficient.

The guide uses short original notes and [attributed metadata](DATA.md#episode-guide). Linked sources can contain later spoilers. Dedicated book comparisons remain outside this group.

## Shared features

### Common options

The defaults are `--series hotd --canon show --lineage legal --detail simple`. Select `--canon book` or `--canon both` for recorded book differences. Use `--lineage biological` or `--lineage both` for alternative parentage. Simple profiles omit death details. Trees, timelines, rider histories and detailed profiles can reveal plot developments.

### Connections across the catalog

Use `relation` to connect two entries. With `--type blood`, ancestry defaults to biological unless you specify `--lineage`.

```sh
asoiaf relation "Ormund Hightower" "Daeron Targaryen" --type blood
hotd relation Daemon Caraxes
```

### Output and references

Use `--source` for references, `--limit` to cap results and `-o <file>` to save output. Text, table, Markdown and JSON suit records. Use tree, Mermaid or SVG for supported relationship diagrams.

```sh
hotd character info Daemon --source --format json
hotd house members Hightower --limit 5 --format markdown -o members.md
```

Use `hotd --help` for groups, `hotd house --help` for subcommands and `hotd house tree --help` for filters and output options.

<details>
<summary>Full command index</summary>

| Group         | Alias | Subcommands                                                                                                  |
| ------------- | ----- | ------------------------------------------------------------------------------------------------------------ |
| `character`   | `c`   | age, aliases, ancestors, children, descendants, dragon, family, info, list, relation, timeline, titles, tree |
| `house`       | `h`   | branches, dragons, heads, history, info, lands, liege, list, members, relation, succession, tree, vassals    |
| `dragon`      | `d`   | compare, info, list, riders                                                                                  |
| `map`         | `m`   | compare, control, info, list, locate, nearby, strategy                                                       |
| `faction`     | `f`   | allegiance, compare, dragons, info, list, members, territories                                               |
| `military`    | `mil` | info, list, map, participants                                                                                |
| `timeline`    | `t`   | info, jumps, list                                                                                            |
| `episode`     | `ep`  | changes, info, list, previous, recap, search, storylines                                                     |
| `institution` | `i`   | holders, info, list, members                                                                                 |

The standalone command `relation <a> <b>` connects entries across groups.

</details>

## Viewing assistant skill

Use the [asoiaf skill](skills/asoiaf/SKILL.md) to ask in English or Chinese about family connections, dragons, places, factions, battles, history, offices and episode recaps. Run this in your project and choose your agent when prompted.

```sh
npx skills add baebae996/asoiaf-cli --skill asoiaf
```

In a new chat, try “$asoiaf 奥蒙德·海塔尔和戴伦是什么亲戚？只说身世。” or “Who held Harrenhal as of S02E03, and whose seat was it traditionally?”

The CLI works offline after installation. The assistant may look up missing facts online and link the sources unless you request offline answers. Episode limits apply where dated records exist. For best results, specify your viewing progress and what to leave out.

## Run from source

Use Node.js 24.15 or newer. Run these commands in the repository directory. The install builds the TypeScript CLI and its local SQLite database.

```sh
npm ci
node dist/cli.js "Ormund Hightower"
npm test
```

Optionally run `npm link` to make both commands available on your PATH.

### Adding a command

Keep each handler in its domain under `src/<domain>/commands/` and register it in that directory's `index.ts`. The CLI loads the domain lists through `src/commands.ts`. Put shared option parsing, episode bounds and result handling in `src/core/`, and output formats in `src/render/`. Update `test/contracts.mjs` and add a behavior test for the command. Run `npm test` to rebuild the generated `dist/` directory and database from scratch.

## Coverage and credits

The show catalog has 89 characters, 22 houses and 21 dragons. The book catalog has 90 characters, 22 houses and 22 dragons. It includes selected historical relatives. Missing records do not establish that a person had no children or that a house had no heirs. Timelines, succession claims, biographies and book differences are partial. Dragon sizes are qualitative comparisons.

Character credits and episode data draw on the [Game of Thrones Wiki](https://gameofthrones.fandom.com/wiki/Game_of_Thrones_Wiki) and its contributors (CC BY-SA, see individual pages for terms). Other references include George R. R. Martin’s _Fire & Blood_ and [Pixomondo’s discussion of dragon visual effects](https://www.artofvfx.com/house-of-the-dragon-sven-martin-vfx-supervisor-pixomondo/).

Queries do not contact external services. See [data checks and sources](DATA.md) for adaptation differences. Edit `data/characters.json`, `src/house/data.ts`, `src/dragon/data.ts`, `src/character/siblings.ts` and the book overrides in `src/core/catalog.ts` to maintain the snapshot, then run `npm test` to rebuild and verify it.

The [MIT license](LICENSE) covers the code. Third-party content retains its original terms.

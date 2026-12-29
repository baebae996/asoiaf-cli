# Relationship data checks

The catalog is a curated snapshot. The show is the default. Historical relatives may use shared background from _Fire & Blood_ when the adaptation gives no conflicting account. An unnamed intermediate relative preserves a known generation without inventing a name. An empty list means no matching record is available.

## Adaptation differences

| Check                          | Show                                                  | Book                                                        | Reference                                                                                                                                                                                                                                                          |
| ------------------------------ | ----------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Ormund and Otto                | Hobert is Ormund's father and Otto's brother          | Otto's elder brother is unnamed                             | [Ormund](https://awoiaf.westeros.org/index.php/Ormund_Hightower)                                                                                                                                                                                                   |
| Vaemond and Corlys             | Brothers                                              | Nephew and uncle                                            | [Vaemond](https://awoiaf.westeros.org/index.php/Vaemond_Velaryon)                                                                                                                                                                                                  |
| Oscar and Grover               | Grandson                                              | Great-grandson through Elmo                                 | [Elmo](https://awoiaf.westeros.org/index.php/Elmo)                                                                                                                                                                                                                 |
| Addam and Alyn                 | Sons of Marilda and Corlys                            | Marilda is recorded. Paternity is disputed.                 | [Marilda](https://awoiaf.westeros.org/index.php/Marilda_of_Hull)                                                                                                                                                                                                   |
| Rhaenyra's three Velaryon sons | Laenor in legal queries, Harwin in biological queries | Laenor in legal queries, disputed biological father omitted | [Family tree](https://www.gamesradar.com/targaryen-family-tree-house-of-the-dragon/)                                                                                                                                                                               |
| Sheepstealer                   | Rhaena                                                | Nettles. Rhaena rides Morning.                              | [HBO Max Asia clip](https://www.youtube.com/watch?v=ijvzDMgX_Lo), [showrunner interview](https://www.gamesradar.com/entertainment/fantasy-shows/house-of-the-dragon-season-3-showrunner-explains-why-rhaena-replaces-nettles-in-the-george-r-r-martin-adaptation/) |
| Balerion                       | Includes Daenys from production material              | Includes Aerea from the historical account                  | [Balerion](https://awoiaf.westeros.org/index.php/Balerion)                                                                                                                                                                                                         |

Additional checks include [Jocelyn's maternal half-siblings](https://awoiaf.westeros.org/index.php/Jocelyn_Baratheon), [Quicksilver's two riders](https://awoiaf.westeros.org/index.php/Quicksilver) and [Stormcloud](https://awoiaf.westeros.org/index.php/Stormcloud). Dragon lookups include documented bonds. A bond does not establish that a flight appeared on screen. The last recorded rider is a historical lookup, with no assertion of current status.

## Rechecking a change

Run `npm test` after editing. The tests check reference integrity, ancestry cycles, sibling symmetry, rider order, reverse mount lookups, selected family trees and canon-specific answers. They can catch inconsistent records but cannot establish historical accuracy on their own. When changing a relationship, check the source and update the relevant assertion independently.

```sh
hotd relation Vaemond Corlys --type blood --canon both
hotd character family Jace --type parents --lineage both --canon both
hotd house tree Hightower --include-spouses
hotd dragon riders Sheepstealer --canon both
```

## Attribution

The cast and episode records adapt the [Game of Thrones Wiki](https://gameofthrones.fandom.com/wiki/Game_of_Thrones_Wiki) contributors' credits and appearances into structured fields. The `page` field of each entry in `data/characters.json` identifies the source article. Use `--source` on a show profile to open its references and consult the page history for individual contributors. Adapted wiki material retains its source CC BY-SA terms, including any exceptions indicated on the original pages. See [Fandom reuse guidance](https://support.fandom.com/hc/en-us/articles/360035075654-I-want-to-reuse-text-or-images-from-a-Fandom-wiki). The MIT license applies to the software.

## Geography

Selected HOTD holdings and place names are indexed by their Game of Thrones Wiki article titles (use --source). Traditional holdings do not establish present occupation.
Approximate marker positions in src/map/places.ts are a separate adaptation of [theMountainGoat's speculative world map](https://www.sermountaingoat.co.uk/map/), based on Tear's work, world © George R. R. Martin. These map data and annotated maps are [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/), excluded from the MIT code license. No Quartermaester scripts or map tiles are bundled.

Battle records in `src/military/battles.ts` identify the show wiki page for each action. Episode ranges include off-screen reports and context. Consult the TV account separately from any book section. Political changes and occupations are indexed by episode and article in `src/faction/allegiance.ts` and `src/map/holdings.ts`. Rider affiliations combine these records with the named dragon entries. Strategic summaries are editorial interpretations of the referenced landmarks, not quantitative ratings.

The optional natural map edition has SHA-256 `e13206937b1e7a49952353f2cc44a9cdc460f5f2382e1db7c2e0e04a298dd9f4`. Positions use the matching labeled map at 2000 × 2000 preview resolution. Only individually identified markers are included.

## Dragon evidence

The show timeline in `src/dragon/state.ts` uses end-of-episode records. Each named dragon maps to its Game of Thrones Wiki article via `--source`. An observation can be an explicit report or appearance. The last recorded life status can be older than a change of rider. The catalog does not infer survival from the absence of a death date.

- [Dreamfyre](https://gameofthrones.fandom.com/wiki/Dreamfyre) and [the season three finale](https://gameofthrones.fandom.com/wiki/The_Treasons_at_Tumbleton) distinguish the dragon's status from the end of a bond. A dream sequence is not a physical sighting.
- [Sunfyre](https://gameofthrones.fandom.com/wiki/Sunfyre), [Sheepstealer](https://gameofthrones.fandom.com/wiki/Sheepstealer) and [Daeron](https://gameofthrones.fandom.com/wiki/Daeron_Targaryen) illustrate uncertain survival, injury and rider uncertainty. [Tyraxes](https://gameofthrones.fandom.com/wiki/Tyraxes) and [Stormcloud](https://gameofthrones.fandom.com/wiki/Stormcloud) have documented bonds without confirmed flights.
- [Cannibal](https://gameofthrones.fandom.com/wiki/Cannibal) and [Grey Ghost](https://gameofthrones.fandom.com/wiki/Grey_Ghost) are book identifications of collectively mentioned wild dragons. Show queries keep their individual life status unknown.
- [Vermithor](https://gameofthrones.fandom.com/wiki/Vermithor) is explicitly compared with Vhagar in S02E07. Other size bands are qualitative. The measured VFX model for Vhagar does not provide a scale for the other dragons.

## Episode age estimates (show only)

The [show chronology](https://houseofthedragontimeline.com/) places the first season's main story around 112, 115, 116, 126 and 132 AC. Episode 2 straddles 112–113, so we use 112 as a rough anchor. Season 2 ages in the catalog imply 132 AC. [Season 3 continues directly from season 2](https://www.techradar.com/streaming/hbo-max/house-of-the-dragon-season-3-review). We retain that approximate year for the indexed war episodes, without assuming an extra birthday per season. These are year differences, not exact birthdays or evidence of survival.

For characters with age evidence, explicitly dated events stop the estimate. See the show episodes S01E01 (Baelon), S01E06 (Laena), S01E10 (Lucerys and Visenya), [S03E01](https://www.tvline.com/2198366/house-of-the-dragon-season-3-premiere-recap-jacaerys-dies-episode-1/) and [S03E08](https://www.tvline.com/2233064/house-of-the-dragon-season-3-finale-recap-helaena-dies/). These links contain spoilers. Missing age evidence stays unknown. No age is derived from an actor, a book birth year, or the date of a last screen credit.

## Dated parent links

An explicit `children --at` uses conservative episode checkpoints in `src/character/commands/children.ts`. They date the evidence, not the birth or first credit. Undated historical relatives remain available without a cutoff. In particular, see [S01E06](https://www.radiotimes.com/tv/fantasy/house-dragon-episode-6-recap-rhaenyra-alicent/) for the three Velaryon boys, S01E08 for the younger princes and S01E10 for the stillbirth. [Daeron is mentioned in S02E02](https://www.cosmopolitan.com/entertainment/tv/a61424102/house-of-the-dragon-who-is-daeron-targaryen/) before appearing. The Hull brothers are included conservatively from the end of season 2. The undated catalog and the book use their own relationships. Known sibling order takes precedence over approximate or missing birth years. Other rows use available years, with undated rows last and no implied order among ties.

## History and institutions

Show-only events in `src/timeline/events.ts` distinguish disclosure episodes from historical dates. Compare the [premiere's two dates](https://gameofthrones.fandom.com/wiki/The_Heirs_of_the_Dragon) and the [dialogue-based chronology](https://houseofthedragontimeline.com/). Episode years and ages are approximate. Military entries reuse the battle catalog and wait until the end of each covered span. A shared calendar year alone cannot establish simultaneous service.

Service evidence in `src/institution/appointments.ts` and personal titles in `src/institution/honors.ts` use conservative windows. Check the [council rosters](https://gameofthrones.fandom.com/wiki/Small_Council), [Hands](https://gameofthrones.fandom.com/wiki/Hand_of_the_King), [Kingsguard](https://gameofthrones.fandom.com/wiki/Kingsguard), [City Watch](https://gameofthrones.fandom.com/wiki/City_Watch_of_King%27s_Landing), [WBD character guide](https://press.wbd.com/us/bio/house-dragon-s2-character-descriptions) and individual show biographies. [Cole's biography](https://gameofthrones.fandom.com/wiki/Criston_Cole) cites S01E09 for the guard command and [S02E02](https://www.sky.com/watch/house-of-the-dragon/season-2-episode-2) for the Hand. The first reference does not establish an exact investiture date.

A window ending without a recorded departure only limits coverage. Do not infer removal, a vacancy or a successor. Proposals appear in histories only. Introductory entries have no indexed terms. Sources can contain later plot details.

### Historical evidence checks

- [The Rogue Prince](https://gameofthrones.fandom.com/wiki/The_Rogue_Prince) records Cole joining the guard. [The Princess and the Queen](https://gameofthrones.fandom.com/wiki/The_Princess_and_the_Queen) establishes Wylde and Orwyle in office after the time jump. The exact appointments are undated.
- [Steffon Darklyn](https://gameofthrones.fandom.com/wiki/Steffon_Darklyn) distinguishes membership from command. [The Black Council](https://gameofthrones.fandom.com/wiki/Black_Council) documents the acting Hand. See individual entries for [Orwyle](https://gameofthrones.fandom.com/wiki/Orwyle), [Mysaria](https://gameofthrones.fandom.com/wiki/Mysaria) and [Torrhen Manderly](https://gameofthrones.fandom.com/wiki/Torrhen_Manderly) for episode evidence.
- A character profile combines recorded career titles. Use an episode snapshot to check concurrent service. The labels Hand, Lord Commander and Master of Whisperers search both courts. A named king's or queen's office keeps its specific meaning.
- The [show chronology](https://houseofthedragontimeline.com/) estimates gaps between episodes. A gap excludes time passing inside the episodes. Do not infer a precise age or birth episode from a rounded year.

## Episode guide

[TVmaze](https://www.tvmaze.com/shows/44778/house-of-the-dragon/episodes) and its contributors supply the episode metadata under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The adapted metadata in `src/episode/metadata.ts` and its compiled equivalent retain that license. We selected and renamed fields from the [episode list](https://api.tvmaze.com/shows/44778/episodes), combined season and episode numbers and grouped guest crew credits by role. Each entry links to its TVmaze page. Dates refer to the original broadcast. No TVmaze synopsis, artwork, video, transcript or third-party recap is bundled.

The episode guide uses short, independently written event labels. Per-episode reading links point to Sky’s episode guides, [Radio Times for the season one finale](https://www.radiotimes.com/tv/fantasy/house-dragon-episode-10-recap-rhaenyra-black-queen/) and [TVLine for the oath](https://www.tvline.com/news/house-of-the-dragon-premiere-recap-season-1-episode-1-1234861522/). External pages may reveal later events. Topic grouping is editorial. A scene label identifies its disclosure episode and does not assert an exact historical date, scene timestamp or complete cast.

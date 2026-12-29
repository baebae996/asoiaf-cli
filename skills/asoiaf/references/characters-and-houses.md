# People, houses and dragons

Append `--format json` for records. Use full English names after disambiguation.

## Ages and direct children

- Keep the requested season or episode across follow-ups. For a season use its finale. Without a cutoff, age uses the latest indexed episode and children includes undated relatives. When the viewer explicitly asks about the start of an episode, use the previous completed episode if available.
- For direct children use `hotd character children Rhaenyra --at S03E01 --lineage both --ages --format json`. Read the single data array in returned order. Use one row per child with name, age qualified by status, legalFather and biologicalFather. For a Chinese answer, the two age cells from an at-death pair of 16 and 14 should read “去世时约 16 岁” and “去世时约 14 岁”. Include mother when relevant. Only give both lineages when requested or necessary. Never combine them into two copies of a child. A blank dated list means insufficient evidence by that point. Do not expand it from the unrestricted tree.
- For a single person use `hotd character age Rhaenyra --at S03E01 --format json`. For a child's calculation add `--detail detailed` to children. The show calendar is approximate. Render estimated as 约 N 岁, at death as 去世时约 N 岁, stillborn as 死产（年龄不适用）, not born as 尚未出生, unknown as 资料不足. A newborn's zero is valid. Do not describe causes, locations or later events. If the user forbids outcomes, omit revealing statuses and explain any omitted age without implying survival.
- Only undated children without --ages supports book comparisons. Preserve disputed fathers as unknown. Do not substitute book dates or actor ages.

## Kinship

For Chinese kinship, derive the term from directed edges, not a literal translation of “cousin”. Check the sex and generation of both connecting parents. Two brothers' children are 堂亲. Other first-cousin pairings are 表亲. If Ormund's father and Alicent's father are brothers, Ormund and Alicent are 堂亲 and Ormund is Daeron's 母亲的堂兄弟（堂舅）. Avoid 表亲 or a made-up compound term for this path. Don't assume relative ages. If edges lack enough detail, describe the steps in plain language instead.

- Start with `hotd character family "Ormund Hightower"` for relatives, or `hotd character info Ormund` for identity. For a house, use `hotd house members Hightower`, `hotd house liege Hightower` or `hotd house lands Hightower`. Membership, fealty and service are not evidence of descent.
- For a blood question use `hotd relation "Ormund Hightower" "Daeron Targaryen" --type blood`. Read directed edges from the first subject. A sibling edge is horizontal. Do not render the whole path as successive generations. If “cousin once removed” is ambiguous, identify the intervening parent and explain which generation is older. Do not add an explicit lineage that overrides blood mode.
- For disputed parentage compare `hotd character family Rhaenyra --lineage both`. Default trees are legal. Label legal and biological links separately, and do not present speculation as established. For ancestors or descendants use the corresponding character subcommand.
- For “谁是谁的孩子” use `hotd character tree Alicent --direction down --depth 2 --format tree`. For large trees export `hotd house tree Hightower --format svg -o hightower.svg` to a fresh file. Check links, generation direction and any omitted relatives. A house tree can omit children in another house. Cross-check personal families before adding branches. Honor episode limits even when that precludes a full export.

## Dragons

| Intent | Example |
| --- | --- |
| Mount associated with a person | `hotd character dragon Daemon` |
| Rider at episode end, including “现在” with a cutoff | `hotd dragon riders Vhagar --at S01E06 --format json` |
| Current rider without a viewing limit | `hotd dragon riders Dreamfyre --current` |
| Explicit historical roster only | `hotd dragon riders Vhagar --history --at S01E06` |
| Adaptation differences | `hotd dragon riders Sheepstealer --canon both` |
| Size comparison | `hotd dragon compare Syrax Vermithor Vhagar --sort size --at S03` |
| Wild or injured | `hotd dragon list --wild --at S02E08` or `hotd dragon list --condition injured --at S03E07` |

An undated riders lookup returns the last recorded bond. Check current status separately. In lists `--riders` adds a column, while `--rider NAME` filters and may include past bonds without a date or state filter. A bond alone does not prove the person has ridden. Preserve “rider missing” separately from the dragon's condition. An unclaimed dragon has no current rider.

Dated, current and size-sorted queries use the show only. For book comparisons use undated records. For a ranked living list, follow [the two status queries](query-examples.md).

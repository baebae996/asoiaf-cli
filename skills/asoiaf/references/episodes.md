# Episode guide

Use the show catalog only. Confirm the last completed episode before querying plot details when progress is unclear. Carry it, the subject and offline restrictions across turns. A request for more detail never advances the cutoff. Use JSON and inspect notes as well as data.

## Choose the time window first

- “正在看第二季第四集” → completed through S02E03. Use `previous --at S02E04` because this one command **excludes** its argument. All other plot lookups stop at S02E03. If watching a premiere, the previous finale is the ceiling. During S01E01 there is no earlier episode. Never infer a scene timestamp.
- “刚看完第二季第四集” → include S02E04. “这一集” means just that episode. “截至目前” may use cumulative recap. “这一季到现在” uses an explicit range from S02E01. Never substitute a whole season for a partial season. For threads and changes in part of a season, query completed episodes separately and group the results.
- “第三季开看前” → stop at S02E08. Do not inspect third-season titles or sources. A progress limit constrains tool inputs, URLs and the answer. Use simple list or info for metadata only. Avoid a full directory if titles would cross the limit.
- For “上一次” establish the reference episode. To include a just-finished episode in a latest-sighting question, check its dated scene evidence first. Never advance the reference past the viewer's ceiling to work around an exclusive cutoff.

## Queries

Use the matching example with the viewer's own scope. Replace names and keywords with English equivalents. “韦赛里斯一世” is Viserys I. If a name is ambiguous, clarify.

| Viewer request | Example |
| --- | --- |
| 第二季目录 | `hotd ep list --season 2` |
| 第六集跨了几年 | `hotd ep info S01E06 --source` |
| 第二季戴蒙的经历 | `hotd ep recap S02 --character Daemon --detail detailed --source` |
| 第一季结尾到第二季开头 | `hotd ep recap --from S01E10 --to S02E01` |
| 截至第二季第三集的绿党前情 | `hotd ep recap --at S02E03 --faction greens` |
| 韦赛里斯一世上次实际登场 | `hotd ep previous "Viserys I" --at S02E07` |
| 那算上幻象呢 | `hotd ep previous "Viserys I" --at S02E07 --type all --limit 2` |
| 风息堡提到的效忠誓言 | `hotd ep search "oath of fealty" --match mention --location "Storm's End" --at S01E10 --source` |
| 戴蒙在赫伦堡的剧情线 | `hotd ep storylines S02 --location Harrenhal --detail detailed` |
| 这一集谁接任首相 | `hotd ep changes S02E02 --type office --source` |

## Interpret the evidence

- Recap filters accept one of character, house or faction. Storylines expand from a matching character, location or faction to related scenes within the window. For a narrow question select only relevant scenes. For state at episode end query the dated office, faction, map or rider command. A nomination, new observation, disappearance from records or Unknown does not establish a change.
- Previous defaults to present-day scenes. Separate flashback, vision and voice. If the notes say the latest is Unknown, say “无法确认最近一次，较早能核实的是…” only when an earlier row exists. Credits or mentions alone never establish an appearance. Do not use end-of-episode offices as evidence of a role at the time of a flashback.
- Search by event keywords, e.g. 宣誓 → oath of fealty, 驯服瓦格哈尔 → claim Vhagar. A mention's episode is the conversation and eventEpisode points back to the indexed event. Check the original before identifying it. Distinguish disclosure from occurrence and keep Unknown dates. Empty results mean no verified match in this partial index. No transcript, timestamps or exhaustive mentions are available.
- Give a few original pointers, with relevant source links from --source when safe. Warn that external pages may reveal later events. Do not reproduce third-party recaps, dialogue or scene-by-scene retellings. Respect narrower requests such as “别说结局”. Separate an interpretation from facts. If offline, never open links or fetch packages.

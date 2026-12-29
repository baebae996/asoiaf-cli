# History and offices

Use the TV continuity only. Check the top-level help for **both** timeline and institution before using these examples. In a trusted project checkout, use the built `node dist/cli.js` in place of `hotd`. An older binary can share the version string. If the groups are missing, disclose the limitation and use the evidence policy. Do not infer dated offices from a static character profile.

## Time and scope

- “第三季期间” means `--season 3` for service at any point. “第三季末” means `--at S03`. “截至第三季第一集” means `--at S03E01`. Carry a prior viewing limit into follow-ups. Never query a full season beyond that limit.
- For “同时兼任”, check one common episode. If the viewer specifies a season, find the relevant roles within the permitted range, then verify the overlap with a snapshot. Name the verified episode. A list of offices across a season or career cannot prove overlap.
- Keep “首次有记录” distinct from “正式任命”. Use the returned appointment field only when confirmed. A proposed recall is not a new term. Label acting service 代理. Translate Unknown as 现有资料无法确认. Only Vacant means 明确空缺. A missing name does not establish departure.

## Lookup examples

Use JSON and read notes. Substitute the subject, side and episode. Use `--source` when citations are needed and avoid links that expose later events.

```sh
hotd character titles "Criston Cole" --at S03E01 --format json
hotd institution holders Hand --faction greens --at S03E01 --format json
hotd institution members "Small Council" --faction greens --at S03E01 --format json
hotd character list --title "Lord Commander of the Kingsguard" --at S03E01 --format json
hotd character timeline Otto --type office --at S02E06 --format json
```

For 科尔 / 克里斯顿·科尔, separate offices (官职), memberships (组织身份) and personal titles (头衔). The commander is also a member of the guard. Count the office once. Use `--history` for prior terms, omitting proposals from the incumbent list. Describe rosters as 已知成员.

御前会议 → Small Council. 御林铁卫 → Kingsguard. 女王铁卫 → Queensguard. 金袍子 → City Watch. 国王之手 / 女王之手 → Hand of the King / Hand of the Queen. 首相 → Hand across courts. 摄政王 → Prince Regent. 御林铁卫队长 → Lord Commander of the Kingsguard. For comparisons, query `institution info` for each side. Check `institution list` for introductory coverage before attempting rosters.

```sh
hotd timeline list --from 101 --to 116 --at S01E05 --format json
hotd timeline info "Great Council" --at S01E01 --detail detailed --format json
hotd timeline jumps --character Rhaenyra --at S01E08 --format json
```

赫伦堡大议会 → Great Council at Harrenhal. AC is 征服历. A disclosure episode may describe an earlier event. Give the range for an off-screen event, and retain approximate dates and ages. Do not subtract two rounded ages to estimate a jump. Use the elapsed field. Never import book dates to fill TV gaps.

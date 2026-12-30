# History and offices

Use the TV continuity only. Check the top-level help for **both** timeline and institution before using these examples. If either group is missing, try `npx --yes asoiaf-cli@0.7.1 --help` when package execution and network use are allowed. Use the same binary for subsequent queries. If neither installed nor permitted fallback commands provide both groups, disclose the limitation and use the evidence policy. Do not infer dated offices from a static character profile.

## Time and scope

- “第三季期间” means `--season 3` for service at any point. “第三季末” means `--at S03`. “截至第三季第一集” means `--at S03E01`. Carry a prior viewing limit into follow-ups. Never query a full season beyond that limit.
- For “同时兼任”, check one common episode. If the viewer specifies a season, find the relevant roles within the permitted range, then verify the overlap with a snapshot. Name the verified episode. A list of offices across a season or career cannot prove overlap.
- Keep “首次有记录” distinct from “正式任命”. Use the returned appointment field only when confirmed. A proposed recall is not a new term. Label acting service 代理. Translate Unknown as 现有资料无法确认. Only Vacant means 明确空缺. A missing name does not establish departure.

## Season versus finale

“第三季期间担任过” asks for the union of documented terms. “第三季结束时”、“截至第三季末” and “最后一集结束还在任吗” ask for a snapshot. “第三季一直在任吗” asks for continuity. One episode proves overlap at that point only. If “第三季的首相” could mean either, give separately labelled period and finale results if both are permitted. Otherwise ask for the intended cutoff.

Use these steps for “第三季科尔兼过哪些职务？” → “那季末还兼着吗？”. Only run the last two queries when the finale is within scope and the viewer asks about that endpoint.

```sh
hotd character titles "Criston Cole" --type office --season 3 --format json
hotd character titles "Criston Cole" --type office --at S03E01 --format json
hotd character titles "Criston Cole" --type office --at S03 --format json
hotd character titles "Criston Cole" --type office --history --at S03 --format json
```

- Select the overlap episode from the requested season, even when both first references predate it. If a viewer has only finished part of the season, use completed episode snapshots up to their limit. Never combine `--season` with `--at` for offices. A past `--season` search does not permit a later season.
- For “还在任吗”, check the snapshot first. If inconclusive, inspect the same person's history bounded by the same cutoff. An explicit `left` closes that term. Check for a later confirmed reappointment before answering. Distinguish “这段任期已结束” from “继任者未知”. If no exit or current evidence exists, leave the status unresolved. Do not infer a departure from a missing row or carry a vacancy forward.
- Never count an earlier history row as current. Ignore proposals, keep acting roles separate, and omit causes, later events and successors unless requested. Do not use `character list --title` without a cutoff for current service.

## Follow-ups and rival courts

Carry forward the episode ceiling, offline preference, subject, office and side separately. “那黑党呢？” changes the court and keeps the same question and date. “他还在议会吗？” follows the last uniquely identified person. If several people fit, ask whom the viewer means before querying. “那时候呢？” needs a clear date. A change of date requires fresh queries, even if both episodes have the same AC year.

For equivalent offices across courts, use the common key `Hand`, `Lord Commander` or `Master of Whisperers` and repeat the lookup for each requested faction. Preserve the returned formal title. Reusing a king-specific title with the black faction can return a misleading Unknown. For an explicitly named institution, keep the name and explain any mismatch. An unfiltered list can omit one side entirely. Never assume a shared incumbent or a vacancy.

For example, “第二季第三集绿党的铁卫总司令和首相是谁？” → “那黑党呢？” → “他还在御前会议吗？” uses these queries in order.

```sh
hotd institution holders "Lord Commander" --faction greens --at S02E03 --format json
hotd institution holders Hand --faction greens --at S02E03 --format json
hotd institution holders "Lord Commander" --faction blacks --at S02E03 --format json
hotd institution holders Hand --faction blacks --at S02E03 --format json
hotd institution members "Black Council" --at S02E03 --format json
```

Answer each office independently. An ordinary council member is not necessarily Hand. Preserve `acting` even when the permanent holder is also listed. Count people by name, and count distinct offices for a person. A `continuation` across courts does not establish a second appointment. Use `factionSince` when the person's service predates that court.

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

## Chinese terms and court-specific names

Use the English lookup key with `institution holders` for people in office. For duties use `institution info` with a full name from `institution list`. For a comparison of powers, look up each description separately.

| 中文说法 | Lookup key | Scope |
| --- | --- | --- |
| 首相、御前首相 | Hand | Choose by court |
| 国王之手 | Hand of the King | King |
| 女王之手 | Hand of the Queen | Queen |
| 铁卫队长、铁卫总司令、白袍队长 | Lord Commander | Choose by court |
| 御林铁卫队长、御林铁卫总司令 | Lord Commander of the Kingsguard | King |
| 女王铁卫队长、女王铁卫总司令 | Lord Commander of the Queensguard | Queen |
| 摄政王、摄政亲王 | Prince Regent | Regency |
| 财政大臣、财政总管 | Master of Coin | Treasury |
| 法务大臣、律法大臣、司法大臣 | Master of Laws | Law |
| 海政大臣、海军大臣、海务大臣 | Master of Ships | Fleet |
| 情报总管、情报大臣、密探总管、耳目总管 | Master of Whisperers | Includes Mistress of Whisperers |
| 大学士、大學士 | Grand Maester | Distinguish from an ordinary maester |
| 金袍子司令、金袍子总司令、都城守备队司令 | Commander of the City Watch | City Watch |

Normalize traditional characters in context. A bare “总司令” can refer to different organizations. Use prior context or ask which guard. “御林铁卫” alone names an organization or membership. It does not imply command. For “金袍子有哪些人” use `institution members "City Watch"`, not a commander lookup.

御前会议 → Small Council. 绿党议会 → Green Council. 黑党议会 → Black Council. 御林铁卫 → Kingsguard. 女王铁卫 → Queensguard. 金袍子 → City Watch. Check `institution list` for introduction-only entries before attempting rosters.

## Historical dates

```sh
hotd timeline list --from 101 --to 116 --at S01E05 --format json
hotd timeline info "Great Council" --at S01E01 --detail detailed --format json
hotd timeline jumps --character Rhaenyra --at S01E08 --format json
```

赫伦堡大议会 → Great Council at Harrenhal. AC is 征服历. A disclosure episode may describe an earlier event. Give the range for an off-screen event, and retain approximate dates and ages. Do not subtract two rounded ages to estimate a jump. Use the elapsed field. Never import book dates to fill TV gaps.

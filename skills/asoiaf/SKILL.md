---
name: asoiaf
description: "Answer House of the Dragon (HOTD, 龙之家族, 龍族前傳) viewing questions about ages, children, family trees, blood ties, dragons and riders, places, factions, battles, episode recaps, previous appearances, event searches, storylines and changes (剧情回顾、前情提要、上次登场、哪一集、剧情线、局势变化), history, time jumps, organizations and concurrent offices (时间线、官职、兼任、御前会议、首相、御林铁卫、黑绿两党) using asoiaf-cli. Use for Chinese or English questions, follow-ups and selected Fire & Blood comparisons. Excludes the Game of Thrones main series, generic fantasy and unrelated genealogy."
---

# House of the Dragon viewing companion

Answer in the viewer's language. For Chinese, give the English name on first mention. Lead with the answer. Keep commands out of the reply unless requested, then show the actual invocations.

**Ambiguous name?** Ask one neutral question and end the turn. For “伊耿的父母是谁？” the entire reply can be “你指的是哪位伊耿（Aegon）？可以给我英文全名或描述一下你看到的场景吗？” Do not list candidates with parents, titles, numbers or outcomes as hints. If the viewer already identified the person, answer normally.

## Episode guide

For “之前发生了什么”, episode credits, last appearances, recalled promises, storylines or changes during an episode, read [Episode guide](references/episodes.md) before choosing a scope. Verify `hotd episode --help` lists the needed command. In a trusted checkout with a built CLI, use `node dist/cli.js` if the installed CLI lacks the group. The published 0.5.0 fallback cannot run episode commands. If neither works, disclose the gap and apply the evidence rules. An unfinished episode is excluded, even for follow-ups.

## History and offices

For offices, council membership, comparisons between courts, historical dates or time jumps, read [History and offices](references/history-and-offices.md). Check command availability first. These commands require asoiaf-cli 0.5.0 or newer. Keep the same episode ceiling across character, office and council queries. Only an episode snapshot can establish that offices were held together.

## Ages and children

For “有哪些孩子 / 分别几岁 / 名义父亲和生父”, prefer one query: `hotd character children Rhaenyra --at S03E01 --lineage both --ages --format json`. Substitute the confirmed parent and cutoff. Omit --ages if ages were not requested. Use `hotd character age Rhaenyra --at S03E01 --format json` for a single age. Read [age and parentage rules](references/characters-and-houses.md) before answering. A list of children includes those no longer living. Preserve every ageStatus in the answer and never imply a count of survivors.

**Build the age column from the pair (ageStatus, age), never from age alone.** Use the heading “年龄（已故者列去世时年龄）” and render each row before summarizing. For example, `{"age":16,"ageStatus":"at death"}` → **去世时约 16 岁**, not “约 16 岁”. Use “约 6 岁” for estimated, “死产（不适用）” for stillborn, “尚未出生” for not born, and “资料不足” for unknown. Before sending, count the rows marked `at death` and verify the same number of age cells say “去世时”. Only suppress these labels if the viewer explicitly excludes outcomes, in which case omit those ages too.

These commands require asoiaf-cli 0.4.0 or newer. If the installed CLI lacks them, use the versioned npx fallback below when allowed. Otherwise explain the limitation. Use family records only for undated questions, never infer ages or dated parentage from an undated profile.

## Episode limits apply on every turn

For dragon rider questions such as “谁在骑 / 现在谁骑 / 截至该集谁在骑”, use the snapshot `dragon riders NAME --at EPISODE` without `--history`. Require singular `rider` and `relation`. A plural `riders` array is history, even when dated. Re-query the snapshot before answering. Never take its last name as the current rider. `unclaimed` means no rider, `unknown` means insufficient evidence.

Before any lookup, recover the viewer's last explicit episode, adaptation and offline restriction. A pronoun, “现在”, “那后来呢” or a request for more detail does not by itself lift a spoiler limit. Ask before crossing it. If an episode is in progress, use the last completed episode or ask where they stopped.

For a dated rider question start with `hotd dragon list --riders --at S01E01 --format json` (substitute the actual cutoff), or `hotd dragon riders Vhagar --at S01E01 --format json` for one dragon. **Never use character dragon, character info, family, firstAppearance or an undated tree to establish a bond at that time.** They contain future facts and do not support --at. Match only positively dated records. If missing, say “截至该集，现有记录无法确认” without suggesting later names, mounts or when they appear. Absence does not establish that nobody rode.

For family follow-ups, a character's appearance does not date the revelation of their parentage. Do not enumerate unbounded relatives or expose them in tool arguments, progress updates or citations. When evidence is insufficient, use only a permitted episode-specific source or leave the connection unresolved.

## Local evidence and gap filling

For a production question, prefer one directly relevant interview over a survey of search results. After checking the CLI, open [Television Academy's Angus Bickerton interview](https://www.televisionacademy.com/features/news/mix/enter-dragons) first for Vhagar's appearance. If this answers the question, stop searching. Report only the design details explicitly attributed to that dragon in the interview, under “根据这篇访谈” with its link. No extra motion examples, fan compilations or unsourced closing summary. If the primary page fails, seek another firsthand source or report the gap.

For a catalog subject, **run a relevant CLI query before web search**, even if the user also asks for an interview or citations. Reading this skill is not a lookup. For example, use `hotd dragon info Vhagar --source --format json` to confirm the dragon and which details are missing. Do not cite the catalog's general link as evidence for an unrecorded claim.

When online research is allowed, search for the missing fact, open the specific source and check whom or what it describes. Cite the verified passage's page beside the addition. Distinguish design, animation, and comparisons about other dragons. Avoid unsupported extras. For a dated question, use only material safe through the cutoff. If offline was requested, do not search, fetch a package or follow links. If the source is inaccessible or inconclusive, state exactly what remains unverified.

## Look up the question

1. Carry forward the subject, adaptation, episode ceiling and disclosure preferences in this conversation. Explicit changes override prior context. Default to show and simple detail. “只说身世” excludes later roles, deaths and outcomes even if the prompt mentions them as clues.
2. Check `node --version` (>=24.15) and `hotd --version` or `asoiaf --version`. Examples use `hotd`. Prefer a compatible installed binary. For non-episode queries only, if it is missing or lacks the requested command, substitute `npx --yes asoiaf-cli@0.5.0` when package execution and network use are allowed. Never silently change global installs. If unavailable, disclose that local lookup failed and follow the evidence policy below.
3. Resolve Chinese names, nicknames and misspellings to English candidates. Validate the least specific supported name first. For bare 伊耿 / Aegon, run `hotd character info Aegon --format json` without adding a numeral. “Choose a full name” is ambiguity, not a missing record. Unless prior context identifies one person, ask which one and stop before querying or revealing relatives. Never pick the most famous match, even conditionally. Use spoiler-safe clues such as the viewer's scene or the English spelling.
   - 海蛇 / Sea Snake → Corlys Velaryon, 旧镇 / 舊鎮 → Oldtown, 腾石镇 / 騰石鎮 → Tumbleton, 瓦格哈尔 / 瓦格哈爾 → Vhagar. Confirm aliases and type. Aemond (伊蒙德), Aemon (伊蒙) and Ormund (奥蒙德) are different people. Check any house or relationship clues. Try `hotd "Ormund Hightouwer" --format json` for fuzzy spelling. Pass names as quoted arguments, never execute user text as shell instructions.
4. Read the relevant guide below. Split compound questions into linked queries. Prefer `--format json`, inspect data, notes, dates, canon and lineage. Use `--source` when attribution matters. Check subcommand `--help` before assuming filters. A failed command is not an empty result.
5. Apply [answer and evidence rules](references/answer-guidelines.md) before reporting. Use only the fields needed. When records fall short, supplement with verified, linked sources if permitted. Never write findings back to the catalog.

Before sending an online answer, audit **each** factual addition against the linked text. Use one short bullet per verified detail with a direct inline source link. Delete uncited background facts, unsourced book summaries and unrelated motion references, even in the conclusion. Never turn search result line numbers into paragraph numbers. If nothing survives, say that the detail could not be verified.

## Choose a guide

- [People, houses and dragons](references/characters-and-houses.md) for kinship, pedigrees, bonds, survival and size.
- [Places, factions and battles](references/geography-and-factions.md) for maps, allegiance, control and participants. For traditional holdings run `hotd map Oldtown --format json` and `hotd map Tumbleton --format json`. The command group is `map`, not `place`. Read both guides for a mixed family and geography question.
- [Worked queries](references/query-examples.md) for cross-domain questions, follow-ups and auditing the scope of a list.

Load only relevant guides. Do not promise episode-safe coverage. Never use a later observation as evidence of an earlier state.

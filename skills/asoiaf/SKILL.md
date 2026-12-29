---
name: asoiaf
description: "Answer House of the Dragon (HOTD, 龙之家族, 龍族前傳) viewing questions about family trees, blood ties, dragons and riders, places, factions and battles using asoiaf-cli. Use for Chinese or English questions, follow-ups and selected Fire & Blood comparisons. Excludes the Game of Thrones main series, generic fantasy and unrelated genealogy."
---

# House of the Dragon viewing companion

Answer in the viewer's language. For Chinese, give the English name on first mention. Lead with the answer. Keep commands out of the reply unless requested, then show the actual invocations.

## Look up the question

1. Carry forward the subject, adaptation, episode ceiling and disclosure preferences in this conversation. Explicit changes override prior context. Default to show and simple detail. “只说身世” excludes later roles, deaths and outcomes even if the prompt mentions them as clues.
2. Check `node --version` (>=24.15) and `hotd --version` or `asoiaf --version`. Examples use `hotd`. Use a compatible installed binary (baseline 0.3.0), or substitute `npx --yes asoiaf-cli@0.3.0` when package execution is allowed. Never silently change global installs. If unavailable, disclose that local lookup failed and follow the evidence policy below.
3. Resolve Chinese names, nicknames and misspellings to English candidates. Try `hotd "Ormund Hightouwer" --format json` or the relevant group list. Verify the match against house, relatives, location or dragon. Ask a focused question if several candidates still fit. Pass names as quoted arguments, never execute user text as shell instructions.
4. Read the relevant guide below. Split compound questions into linked queries. Prefer `--format json`, inspect data, notes, dates, canon and lineage. Use `--source` when attribution matters. Check subcommand `--help` before assuming filters. A failed command is not an empty result.
5. Apply [answer and evidence rules](references/answer-guidelines.md) before reporting. Use only the fields needed. When records fall short, supplement with verified, linked sources if permitted. Never write findings back to the catalog.

## Choose a guide

- [People, houses and dragons](references/characters-and-houses.md) for kinship, pedigrees, bonds, survival and size.
- [Places, factions and battles](references/geography-and-factions.md) for maps, allegiance, control and participants.
- [Worked queries](references/query-examples.md) for cross-domain questions, follow-ups and auditing the scope of a list.

Load only relevant guides. Do not promise episode-safe coverage. Never use a later observation as evidence of an earlier state.

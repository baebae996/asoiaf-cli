# Worked queries

Use the binary selected in SKILL.md and adapt dates to the viewer. These are lookup patterns, not facts to reuse without querying.

## “Ormund Hightouwer 是谁？戴伦当过他的侍从。只说身世。”

```sh
hotd "Ormund Hightouwer" --format json
hotd character family "Ormund Hightower" --format json
hotd relation "Ormund Hightower" "Daeron Targaryen" --type blood --format json
```

Use the spelling and service clue for identification. Explain ancestry via the two branches and state the relationship from the viewer's perspective. Do not infer which cousin is older from the English term. Omit plot events. If asked where the family rules, join `hotd house lands Hightower` with `hotd map Oldtown`. Deduplicate places with multiple types. A port's strategic value alone cannot explain a character's decision.

## “第三季结束时活着的龙有哪些？列出现任骑手，按体型排，附命令。”

```sh
hotd dragon list --status alive --at S03E08 --sort size --riders --format json
hotd dragon list --status unknown --at S03E08 --format json
```

Count the first list only. Keep all living rows, even when size or rider is unknown. Separate explicit ranks from size groups. Within-group order is alphabetical. Show unranked dragons last. Preserve relation labels including bonded, unclaimed and missing rider. Summarize the second list separately with its naming caveat. Explain lastRecord vs observation at the finale. Include the exact executed commands because the viewer requested them.

## “第三季第一集，雷妮拉的孩子分别多大？名义父亲和生父都列出来。”

Use `hotd character children Rhaenyra --at S03E01 --lineage both --ages --format json`. Keep the six distinct records, including the stillbirth. Do not add death circumstances. For “那她自己呢？” use `hotd character age Rhaenyra --at S03E01 --format json`. For an earlier cutoff rerun both queries instead of subtracting years from this answer.

## “海蛇是谁？” → “他的孩子都骑什么龙？”

Resolve the Sea Snake with `hotd character info "Corlys Velaryon"`. With an episode limit, start from the **dated dragon roster**, e.g. `hotd dragon list --at S01E01 --riders --format json`. Cross-check with `hotd character children "Corlys Velaryon" --at S01E01 --format json`. Only report matches where both parentage and the bond are established by then. For S01E01 offline, the roster cannot confirm his children's mounts. Say so without naming future mounts or children. Keep the same limit on “他呢？” and “现在呢？” unless explicitly changed.

Only for unrestricted historical associations use `hotd character family "Corlys Velaryon" --format json`, select children, and run `hotd character dragon "Laena Velaryon"` and the equivalent for each other child. Do not present these as current bonds.

## “腾石镇在哪里，归谁管？” → “那到第三季末呢？”

Start with `hotd map Tumbleton --format json`. Give the traditional house and location. For the dated follow-up use `hotd map control Tumbleton --at S03 --format json`. Report the dated holder with qualifiers, without rewriting the traditional house. Do not add battle outcomes to a location-only answer.

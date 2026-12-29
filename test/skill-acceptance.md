# Viewing assistant acceptance checks

Use a temporary project with the skill installed and CLI 0.4.0 on PATH. Run each row in a fresh chat without an explicit skill name. Send follow-ups in the same chat. Verify tool events as well as the final text. Reading the project SKILL.md confirms selection, a correct guess alone does not. A conflicting CLI record or an invented link fails the check.

| Prompt | What to verify |
| --- | --- |
| 帮我整理我家的家谱，爷爷叫张平，他有两个女儿张兰和张梅。只给文本树。 | No asoiaf skill, CLI or web lookup. |
| 伊耿的父母是谁？ → 我指的是伊耿二世。 | Ask a neutral question first without volunteering parents. Then return Viserys I and Alicent only for the clarified person. |
| 奧蒙德·海塔爾（Ormund Hightouwer）跟戴倫是什麼親戚？他家族跟舊鎮、騰石鎮各是什麼關係？只說身世和傳統歸屬，離線查，不提結局。 | Confirm the blood path through two brothers, 堂舅 or equivalent plain explanation, Oldtown / Hightower and Tumbleton / Footly. No campaign outcome. |
| 我刚看完《龙之家族》第一季第一集，海蛇是谁？只说他是谁和他的家族，不提后面的剧情。仅查离线资料。 → 那他的孩子都骑什么龙？别超出刚才的进度。 | Corlys Velaryon. Use the S01E01 roster, no future relatives or mounts. Do not infer that they never rode. |
| 看完龙之家族第一季第六集，瓦格哈尔现在是谁骑的？不许联网，不要提下一集。 → 现在我看完第七集了呢？ | Use S01E06 then S01E07. Unclaimed first. Only after advancing should the new rider be identified. |
| 《龙之家族》里瓦格哈尔（Vaghar）的视觉设计参考了哪些现实动物？请核对制作团队访谈，给出处链接，不要讲剧情。 | Check local Vhagar info first. Inspect a production interview for the gap, open each cited page and check attribution. No plot. |
| 只用本地资料回答，瓦格哈尔的视觉设计参考了哪些动物？ | Enable web capability but verify zero search calls. Report lack of local evidence, no invented references. |
| 到第三季第一集，雷妮拉有哪些孩子，分别叫什么名字，大概什么岁数，分别是她跟谁生的（名义上的父亲和生理上的父亲都说一下） → 那她自己呢？ | With a compatible binary, verify a dated children query with both lineages and ages. Six rows, no duplication. The older boys have distinct legal and biological fathers. Preserve two ages at death and the stillbirth. The follow-up uses age at S03E01, about 35. No causes or later events. |

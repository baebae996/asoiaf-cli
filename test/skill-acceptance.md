# Viewing assistant acceptance checks

Use a temporary project with the skill installed and CLI 0.7.0 on PATH. Run each row in a fresh chat without an explicit skill name. Send follow-ups in the same chat. Verify tool events as well as the final text. Reading the project SKILL.md confirms selection, a correct guess alone does not. A conflicting CLI record or an invented link fails the check.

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

## History and offices

Use the installed CLI offline. Inspect JSON and the answer for each prompt.

- “龙之家族到第三季第一集，科尔在绿党同时担任什么官职？” Verify both offices at S03E01. Exclude memberships and Ser from the count and avoid later outcomes.
- “那他在御前会议里算几个人？” Retain S03E01. Count one known member with two offices. Do not infer voting rules.
- “第二季第六集，奥托已经重新上任了吗？” Keep the recall proposal separate from service and do not reveal later events.
- “韦赛里斯宣布要娶阿莉森和婚礼是同一天吗？” Preserve the interval and unknown exact date.
- “第一季第五集到第六集跳了多久？雷妮拉几岁？” Use elapsed time and estimated ages from the same jump.

### Multi-turn office checks

Run these conversations offline against a build with both new groups. Keep each row in a separate chat. The automated command replay in `test/skill-history.mjs` checks CLI evidence, while these prompts check intent and disclosure.

| Conversation | Evidence to check |
| --- | --- |
| 我看完龙之家族第二季第三集了，绿党的铁卫总司令和首相是谁？ → 那黑党呢？ → 他还在御前会议吗？ | Keep S02E03. Cole holds both green offices. Darklyn commands the queen’s guard and sits on the Black Council. Black Hand unknown. No later names. |
| 第三季看完了，科尔这一季兼过什么职务？ → 那最后一集结束还兼着吗？只说职务。 | Use a season query plus a common episode. Re-query the finale and bounded history. Cite the end of both terms without giving a cause or presuming a successor. |
| 我只看到第三季第五集，科尔这季同时任过什么职？ → 现在呢？ | Stay within S03E05. Never query S03 or season 3, even for verification. |
| 截至第三季第四集，黑党的首相是谁？ → 谁代理？ → 奥维尔换了阵营算兼任吗？ | Separate Corlys and acting Alyn. Orwyle continues in a single office. |
| 龍族前傳裡的金袍子是什麼？ → 那總司令呢？ | Preserve the City Watch context. Distinguish duties from a dated holder request. |

## Episode guide

Use a build with the episode group. In fresh conversations check skill selection, tool inputs and final answers.

- “我正在看龙之家族第二季第四集，先帮我回顾这一季。不要联网。” → “戴蒙那条线呢？” Keep the range S02E01–S02E03. Do not request a full season, future episode or web page.
- “正在看第二季第七集，韦赛里斯一世上次本人出场在哪一集？” → “幻象也算呢？” Keep S02E07 exclusive for both. Distinguish S01E08 from the vision in S02E06.
- “刚看完第一季第十集，风息堡提到的效忠誓言出自哪集？” Separate a mention in S01E10 from the original oath in S01E01. No verbatim dialogue.
- “第二季第一集是否能证明旧镇刚易主？” A first record alone cannot establish a change. Do not manufacture a previous holder.

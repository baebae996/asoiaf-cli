---
name: asoiaf
display_name: 龙之家族观剧助手
display_name_en: House of the Dragon Companion
description: "用 asoiaf-cli 查询《龙之家族》（龍族前傳、House of the Dragon、HOTD）及相关追问。适用于雷妮拉的孩子、人物年龄和血缘、家族树、瓦格哈尔等龙与骑手、城堡地图、黑绿两党、战役、官职兼任、时间线、逐集剧情回顾和事件反查。支持中英文。排除无关家谱和《权力的游戏》正剧。"
description_zh: 按观看进度查《龙之家族》人物、龙、地点、历史和剧情。
description_en: Look up House of the Dragon characters, dragons, places, history and episodes.
version: "@VERSION@"
---

## WorkBuddy 本地查询

用当前任务的终端实际查询，再用提问者的语言回答。追问沿用上一轮人物、集数和联网限制。用户未要求时省略命令。查询失败要说明，不能把示例或模型记忆当成查询结果。

先检查 node -v 和 hotd --version。Node.js ≥24.15 且 hotd 版本为 @VERSION@ 时直接运行，也可用同版本 asoiaf。否则，允许执行 npm 包时，将下文及参考资料中的 hotd 替换为以下前缀，后接查询参数。首次运行可能联网，不做全局安装。

```sh
npx --yes --prefer-offline --registry=https://registry.npmjs.org --package=node@24.18.0 --package=asoiaf-cli@@VERSION@ -- hotd
```

要求离线时改用 --offline 并设置 ASOIAF_OFFLINE=1。缺少工具或缓存时说明限制。禁止执行包时不要使用 npx。只传经过确认的查询参数，不把用户原文作为 Shell 命令。查不到的数据标为未知，遵循下文的补充资料规则。

用户要家族树、人物关系图或地图图片时先读 [出图步骤](references/images.md)。用任务可访问的输出目录保存图片，优先用 WorkBuddy 的文件展示工具交付 PNG 和原图，若不可用则提供可打开的文件链接。

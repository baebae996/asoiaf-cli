# 龙之家族观剧助手 · 豆包工作电脑版

简体中文 | [English](#english)

## 安装和更新

1. 打开 [GitHub Releases](https://github.com/baebae996/asoiaf-cli/releases)，展开正式版下的 **Assets**，下载 `asoiaf-doubao-<版本号>.zip`。选择插件包，跳过 **Source code (zip)**。旧版本可能没有插件附件。
2. 在豆包工作电脑版打开「插件 · 技能 → 添加 → 上传插件」，选中下载的 ZIP。无需解压，也不用单独上传技能。
3. 在「管理 → 插件 → 个人」里确认「龙之家族观剧助手」已启用。更新时上传新版 ZIP，按提示更新同名插件。
4. 新建工作任务，选择「本地电脑」，直接用中文提问。无需手动选择技能。

## 试着问

> 《龙之家族》里，奥蒙德·海塔尔和戴伦是什么亲戚？只说身世，别剧透。

接着问「能把海塔尔家族树画给我看看吗？」可以拿到 PNG 预览和 SVG 原图。想查地图，可以问「腾石镇在哪儿？给我一张标出附近地点的地图」。

担心剧透时，请说清楚刚看完哪一集。比如「第三季第一集结束时，克里斯顿·科尔同时担任哪些职务？只说当时的职务」。家族树和资料链接可能包含后续剧情。

## 首次使用与排查

- **运行环境**　已在 macOS 的豆包工作本地任务中验证。任务环境需要能运行命令和使用 npx。插件优先使用兼容的本地工具，缺少时通过 npm 临时获取指定版本的 Node.js 和 CLI，无需全局安装。首次使用可能需要联网和执行授权。
- **没有触发**　检查插件开关，更新后新开对话，在问题里写明《龙之家族》。若提示找不到工具，检查任务是否允许执行命令和访问 npm。
- **地图不显示**　首次出图会从[原作者网站](https://www.sermountaingoat.co.uk/map/versions/map_natural.jpg)下载底图，校验后缓存。也可以用 `ASOIAF_MAP` 指定原版 JPEG。底图未随 ZIP 分发，详见[署名和非商业使用条款](../../DATA.md#geography)。文字查询不需要底图。
- **只查本地**　可以说「只查本地资料，不联网」。离线使用需要已有工具或完整缓存，出地图还需要可用底图。证据不足时，助手可能查阅网络资料并附上来源，除非你明确要求离线。

## English

### Install or update

1. Open [GitHub Releases](https://github.com/baebae996/asoiaf-cli/releases). Under **Assets** on a stable release, choose `asoiaf-doubao-<version>.zip`. Skip **Source code (zip)**. Older releases may lack the plugin.
2. In Doubao Work desktop, open **插件 · 技能 → 添加 → 上传插件** and select the unopened ZIP. The Skill is included. To update, upload the newer ZIP and confirm the update when prompted.
3. Check **管理 → 插件 → 个人** for **龙之家族观剧助手**. Enable it, start a fresh **本地电脑** task and ask in English or Chinese. No manual Skill selection is needed.

### Try it

Ask “In House of the Dragon, how are Ormund Hightower and Daeron related? Family background only.” Follow up with “Show me the Hightower family tree” for a PNG preview and SVG original, or “Show Tumbleton and nearby places on a map.”

Specify the last episode you finished to limit spoilers. Trees and linked sources can reveal later events.

### Requirements and troubleshooting

- Tested in local tasks on macOS. Allow shell commands and npx in the task environment. The Skill uses compatible installed tools first, then fetches pinned Node.js and CLI packages from npm when needed. First use can require network access and permission to run packages.
- If the assistant does not respond, check the plugin switch, start a new task and mention House of the Dragon. If tools are missing, check npm connectivity and execution permissions.
- Map exports download and verify the [original JPEG](https://www.sermountaingoat.co.uk/map/versions/map_natural.jpg) on first use. The image is cached separately. To use a local copy, set `ASOIAF_MAP`. See [map credits and noncommercial terms](../../DATA.md#geography).
- Request offline answers to prevent web lookups. Offline queries require installed tools or a warm cache. Only map exports require the base image.

### Build from source

Run `python3 scripts/pack-doubao.py` in the repository root. The builder uses the Python standard library and refuses to overwrite an existing ZIP. Use a checkout with a published npm version for installation. The release workflow attaches the matching ZIP after the stable npm publish job succeeds.

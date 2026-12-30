# 龙之家族观剧助手 · WorkBuddy 电脑版

简体中文 | [English](#english)

## 安装和更新

1. 打开 [GitHub Releases](https://github.com/baebae996/asoiaf-cli/releases)，在正式版的 **Assets** 中下载 `asoiaf-workbuddy-<版本号>.zip`。豆包插件和源码压缩包不适用于这个入口。
2. 在 WorkBuddy 打开「专家·技能·连接器 → 技能 → 添加技能 → 上传技能」，直接上传 ZIP。等安全检测完成，确认安装。
3. 在「我安装的」中确认 `asoiaf` 已启用。更新时上传新版 ZIP，按客户端提示处理同名技能，然后新建任务。

## 直接用中文问

新建任务，无需手动选择技能。先问「《龙之家族》第一季第七集结束时，瓦格哈尔的骑手是谁？不要剧透后面的剧情」，再追问「那上一集结束时呢？」

要看图片，可以另开任务问「帮我画《龙之家族》海塔尔家族树和腾石镇周边地图，直接展示两张图」。家族树可能包含后续剧情。放大查看时选 SVG 原图。

## 运行条件和排查

- 已在 macOS 版 WorkBuddy 验证。任务需要终端权限。缺少兼容的 Node.js 或 CLI 时，技能通过 npx 获取指定版本，首次使用可能需要联网和授权，无需全局安装 CLI。
- 展开「已完成」查看 `asoiaf` 和命令记录。未触发时，检查技能开关，新开任务并在问题中写明《龙之家族》。命令失败时检查 npx 和 npm 网络访问。
- 可以要求「只查本地资料，不联网」。此时需要已安装的工具或完整缓存。缺少证据时会说明无法确认。
- 首次出地图需要从[原作者网站](https://www.sermountaingoat.co.uk/map/versions/map_natural.jpg)下载并校验底图，也可用 `ASOIAF_MAP` 指定原版 JPEG。ZIP 不含底图。详见[署名与非商业使用条款](../../DATA.md#geography)。

## English

1. Download `asoiaf-workbuddy-<version>.zip` from **Assets** on a stable [GitHub Release](https://github.com/baebae996/asoiaf-cli/releases). Keep it zipped.
2. In WorkBuddy desktop, choose **专家·技能·连接器 → 技能 → 添加技能 → 上传技能**. Select the ZIP, wait for the security scan and confirm installation. Check that `asoiaf` is enabled under **我安装的**. To update, upload the newer ZIP, follow the prompt for the existing skill and start a fresh task.
3. Ask “Who rides Vhagar at the end of House of the Dragon S01E07? No later spoilers.” Follow up with “What about the previous episode?” No manual skill selection is required.

Tested on macOS. Expand **已完成** to check the skill and commands. If the skill does not trigger, enable it and mention the show in a new task. Terminal access is required. The skill uses npx to fetch missing tools and may need network access and approval on first use. For local-only lookups, ask it to stay offline. The tools must already be installed or cached.

Try “Show the Hightower family tree and a map around Tumbleton.” Trees may reveal later events. Open the SVG to zoom in. The first map needs the [original JPEG](https://www.sermountaingoat.co.uk/map/versions/map_natural.jpg) or a copy specified by `ASOIAF_MAP`. The ZIP excludes the map. See [attribution and noncommercial terms](../../DATA.md#geography).

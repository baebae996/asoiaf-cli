# asoiaf-cli

<p align="center"><a href="./README.md">English</a> | <strong>简体中文</strong></p>

看《龙之家族》时，用 `hotd` 或 `asoiaf` 离线查人物、家族、龙和剧情。两个命令用的是同一份数据。命令行使用英文，想用中文提问可以装[豆包工作插件](#豆包工作电脑版)、[WorkBuddy 技能](#workbuddy-电脑版)或[通用 Skill](#用中文提问)。

这是非官方项目，目前只收录《龙之家族》，资料不全。**简短回答也可能剧透。**

| 想查什么 | 看这里 |
| --- | --- |
| 雷妮拉的孩子都有谁？谁骑过瓦格哈尔？ | [人物与家族](#人物与家族) |
| 赫伦堡是谁家的？当时谁占着？ | [地理与势力](#地理与势力) |
| 两集之间过了几年？科尔同时担任哪些职务？ | [历史与世界观](#历史与世界观) |
| 上一集讲了什么？宣誓效忠是哪一集？ | [剧情辅助](#剧情辅助) |
| 怎么查出处、导出结果？ | [公共能力](#公共能力) |

## 安装

### 豆包工作电脑版

从 [GitHub Releases](https://github.com/baebae996/asoiaf-cli/releases) 下载 `asoiaf-doubao-<版本号>.zip`。在「插件 · 技能 → 添加 → 上传插件」里直接上传 ZIP，无需解压。新建「本地电脑」任务，直接问「《龙之家族》里，奥蒙德和戴伦是什么亲戚？只说身世」。

首次使用时，插件可以通过 npx 联网获取 Node.js 和 CLI。详见[安装、更新和地图使用指南](scripts/doubao/README.md)。

### WorkBuddy 电脑版

从 [GitHub Releases](https://github.com/baebae996/asoiaf-cli/releases) 下载 `asoiaf-workbuddy-<版本号>.zip`。在「专家·技能·连接器 → 技能 → 添加技能 → 上传技能」中上传 ZIP，无需解压。通过安全检测并安装后，新建任务直接问「《龙之家族》第一季第七集结束时，瓦格哈尔的骑手是谁？不要剧透后面的剧情」。

首次使用可能需要通过 npx 联网获取工具。详见[WorkBuddy 安装、更新和出图指南](scripts/workbuddy/README.md)。

### 命令行

需要 Node.js 24.15 或更高版本。先试一条命令。

```sh
npx asoiaf-cli character info Daemon
```

全局安装后就能离线查询。

```sh
npm install -g asoiaf-cli
asoiaf --version
hotd dragon compare Vhagar Caraxes
```

人名和地名用英文，带空格的名称加引号。可以用简称，拼写不准也能搜。剧情辅助需要 0.6.0 或更高版本。旧版可用 `npm install -g asoiaf-cli@latest` 升级。

## 人物与家族

### 人物与亲属关系（`character`、`c`）

最后一条命令会列出雷妮拉每个孩子的大致年龄、名义父亲和生父。

```sh
asoiaf "Ormund Hightouwer"
hotd character relation "Ormund Hightower" "Daeron Targaryen" --type blood
hotd character family Rhaenyra --lineage both
hotd character age Rhaenyra --at S03E01
hotd character children Rhaenyra --at S03E01 --lineage both --ages
```

`children` 会列出所有已收录的子女，包括已故子女，不含孙辈。`--lineage both` 把两种亲子关系放在同一行。加 `--ages` 看估算年龄，加 `--detail detailed` 看依据。

年龄按该集结束时估算，只写季数就按季终算，省略时间则用最新收录的一集。指定时间后只列[有时间依据的亲子关系](DATA.md#dated-parent-links)。查原著子女时请省略时间和年龄。

### 家族（`house`、`h`）

查海塔尔家族的成员、效忠对象，或把家族树保存为 SVG。

```sh
hotd house info Hightower
hotd house members Hightower
hotd house liege Hightower --recursive
hotd house tree Hightower --format svg -o hightower.svg
```

### 龙与骑手（`dragon`、`d`）

第三季结束时，哪些龙确认还活着？按体型分组，列出各自的骑手。

```sh
hotd dragon list --status alive --at S03E08 --sort size --riders
hotd dragon riders Vhagar --at S01E06
```

`--sort size` 只给体型最大的两条存活龙明确排名。其余按体型分组，组内按英文名排序，体型不明的排在最后。`lastRecord` 表示上次确认生死的时间，可能与最后出场时间不同。

| 想查什么 | 命令 |
| --- | --- |
| 野龙 | `hotd d list --wild --at S02E08` |
| 受伤的龙 | `hotd d list --condition injured --at S03E07` |
| 现任骑手 | `hotd d riders Dreamfyre --current` |
| 截至某集的历任骑手 | `hotd d riders Vhagar --history --at S01E06` |
| 比较体型 | `hotd d compare Syrax Vermithor Vhagar --sort size --at S03` |

`riders` 默认显示最近一次记录的骑乘关系。查当时是否仍有骑手，用 `--at` 或 `--current`。按时间查询、查现任骑手和按体型排序都只支持剧版。

## 地理与势力

### 地点与控制权（`map`、`m`）

`info` 查赫伦堡的传统归属，`control` 查指定时间谁实际控制它。

```sh
hotd map info Harrenhal
hotd map control Harrenhal --at S02E03
hotd map nearby Harrenhal --type castle --limit 3
hotd map list --region Reach --type port
hotd map strategy Dragonstone
hotd map compare Dragonstone Harrenhal Oldtown
```

### 阵营与效忠关系（`faction`、`f`）

```sh
hotd faction list
hotd faction members black --type house --region Riverlands --at S02E08
hotd faction allegiance Bracken --detail detailed --history --at S02
hotd faction dragons black --rider Ulf --at S02E08
hotd faction compare black green --type territory --at S02
```

不指定时间时，简略模式显示各自最早的效忠记录，详细模式查到最新收录的一集。要比较同一时期的黑党和绿党，给双方指定相同的 `--at`。查效忠或控制权的变迁，加 `--detail detailed --history`。

### 战役与参战者（`military`、`mil`）

```sh
hotd military list --season 3 --type naval --type siege
hotd military info Fishfeed
hotd military participants "The Gullet" --type dragon
```

多次指定 `--type`，符合其中一种就会列出。参战名单按战役发生时的记录整理，空名单也可能是资料不足。

### 离线地图

导出地图前，先下载[原版底图](https://www.sermountaingoat.co.uk/map/versions/map_natural.jpg)，把 `ASOIAF_MAP` 设为图片路径。查文字和 JSON 不需要底图。

```sh
export ASOIAF_MAP="$HOME/Downloads/map_natural.jpg"
hotd m locate Tumbleton --zoom local --nearby --format png -o town.png
hotd f territories black --at S02 --format svg -o holdings.svg
hotd mil map "First Battle of Tumbleton" --format png -o battle.png
```

`--zoom` 可选大陆（`continent`）、区域（`region`，默认）或局部（`local`）。地图只标大致位置，不提供边界、布防、路线和里程。使用前请看[底图署名、非商业使用和相同方式共享条款](DATA.md#geography)。

## 历史与世界观

### 历史事件与时间跳跃（`timeline`、`t`）

按征服历（AC）查大事，或看第一季每次时间跳跃后雷妮拉大约几岁。按年份筛选时会略去年份不明的记录。

```sh
hotd timeline list --from 101 --to 116 --type political
hotd timeline info "Great Council" --detail detailed --source
hotd timeline jumps --season 1 --character Rhaenyra
```

### 组织、官职与制度（`institution`、`i`）

查科尔是否身兼数职，要看同一集的任职记录。`--season 3` 包括第三季期间任过职的人，`--at S03` 只看季终，`--at S03E01` 只看第一集结束时。

```sh
hotd institution holders Hand --faction greens --at S03E01
hotd institution members "Green Council" --at S03E01
hotd character titles Criston --at S03E01
hotd institution info "Prince Regent" --detail detailed
hotd character timeline Otto --type office --at S02E06
```

首次确认任职的时间可能晚于任命时间。`Unknown` 表示证据不足，`Vacant` 表示有记录确认职位空缺。

## 剧情辅助

### 剧集与回顾（`episode`、`ep`）

收录前三季。用[源码](#从源码运行)运行时，把下面的 `hotd` 换成 `node dist/cli.js`。

```sh
hotd ep list --season 2
hotd ep info S01E06 --source
hotd ep recap S02 --character Daemon
hotd ep recap --from S01E10 --to S02E01 --format markdown -o recap.md
hotd ep previous "Viserys I" --at S02E07 --type all --limit 2
hotd ep search "oath of fealty" --match mention --at S01E10 --source
hotd ep storylines S02 --location Harrenhal --detail detailed
hotd ep changes S02E04 --type territory
```

- `list` 查目录，`info` 查单集资料。`recap` 可回顾一集、一季或一段剧情，起止集都算。人物、家族、阵营三个筛选条件任选其一。
- `previous` 查本集之前的登场，默认只算现实场景。加 `--type all` 可包含幻象、闪回和声音出演。
- `search` 按英文事件名或别名找剧集。`--match event` 查事件发生在哪集，`--match mention` 查后来哪集又提到它。省略时间会搜索全部记录。
- `storylines` 串起相关场景，`changes` 列出指定时段内有据可查的变化。

剧情回顾采用原创短摘要和[注明出处的剧集资料](DATA.md#episode-guide)。来源页面可能包含后续剧情。

## 公共能力

默认查剧版，按名义亲属关系显示简略信息。简略人物介绍省略死亡细节。部分命令支持 `--canon book` 查原著，或 `--canon both` 对照已收录的差异。

`relation` 可以跨类别查关系。查血缘时，`--type blood` 默认按生理关系追溯，除非另行指定 `--lineage`。

```sh
asoiaf relation "Ormund Hightower" "Daeron Targaryen" --type blood
hotd relation Daemon Caraxes
```

`--source` 显示出处，`--limit` 限制条数，`-o` 保存文件。用 `hotd --help` 看命令组，用 `hotd house tree --help` 看具体参数和导出格式。

```sh
hotd character info Daemon --source --format json
hotd house members Hightower --limit 5 --format markdown -o members.md
```

<details>
<summary>全部命令</summary>

| 命令组         | 简写 | 子命令                                                                                                  |
| ------------- | ----- | ------------------------------------------------------------------------------------------------------------ |
| `character`   | `c`   | age, aliases, ancestors, children, descendants, dragon, family, info, list, relation, timeline, titles, tree |
| `house`       | `h`   | branches, dragons, heads, history, info, lands, liege, list, members, relation, succession, tree, vassals    |
| `dragon`      | `d`   | compare, info, list, riders                                                                                  |
| `map`         | `m`   | compare, control, info, list, locate, nearby, strategy                                                       |
| `faction`     | `f`   | allegiance, compare, dragons, info, list, members, territories                                               |
| `military`    | `mil` | info, list, map, participants                                                                                |
| `timeline`    | `t`   | info, jumps, list                                                                                            |
| `episode`     | `ep`  | changes, info, list, previous, recap, search, storylines                                                     |
| `institution` | `i`   | holders, info, list, members                                                                                 |

另有独立命令 `relation <a> <b>`。

</details>

## 用中文提问

在项目目录运行下面的命令，按提示选择你用的助手。

```sh
npx skills add baebae996/asoiaf-cli --skill asoiaf
```

新开一个对话，试试「$asoiaf 奥蒙德·海塔尔和戴伦是什么亲戚？只说身世。」

资料不足时，助手可能联网查证并附上来源。想离线查，可以直接说「只查本地资料」。担心剧透时，请说明看到哪一集、哪些内容不要提。

## 从源码运行

在仓库根目录执行以下命令。`npm ci` 会编译 CLI 并生成本地 SQLite 数据库。

```sh
npm ci
node dist/cli.js "Ormund Hightower"
npm test
```

要在其他目录直接用 `hotd` 和 `asoiaf`，可再运行 `npm link`。

## 数据与许可

剧版收录 89 个人物、22 个家族和 21 条龙。原著收录 90 个人物、22 个家族和 22 条龙。查不到子女或继承人，不代表没有。详见[数据范围与来源](DATA.md)。

人物和剧集资料参考 [Game of Thrones Wiki](https://gameofthrones.fandom.com/wiki/Game_of_Thrones_Wiki) 及其贡献者的内容（CC BY-SA，具体条款见各页面）、乔治·R·R·马丁的《血与火》和 [Pixomondo 的龙特效访谈](https://www.artofvfx.com/house-of-the-dragon-sven-martin-vfx-supervisor-pixomondo/)。

代码采用 [MIT 许可](LICENSE)。第三方内容沿用各自的许可条款。

## 豆包工作运行规则（优先于下文所有命令示例）

收到《龙之家族》问题，直接用当前任务的 Shell 查询，默认中文回答。不要请用户安装软件、提供命令或查找路径。无需搜索用户目录、切换设备或读取历史对话。工具失败时如实说明，不用示例冒充查询结果。

1. 用 `node -v` 检查当前环境。Node.js ≥24.15 且 `hotd --version` 是 @VERSION@ 时可直接用 hotd。若只有 asoiaf 且版本匹配，可用它替换 hotd。
2. 豆包常见环境是 Node.js 22，或没有 hotd。此时将所有示例开头的 hotd 换成下面整行，后面直接追加查询参数。首次允许联网运行 npm 包时自动获取固定版本，不做全局安装。后续沿用同一前缀。宿主的 EBADENGINE 警告以命令退出码和实际输出为准。

```sh
npx --yes --prefer-offline --registry=https://registry.npmjs.org --package=node@24.18.0 --package=asoiaf-cli@@VERSION@ -- hotd
```

3. 用户要求离线时只用已安装工具，或把前缀中的 --prefer-offline 改为 --offline，仅使用缓存。禁止使用 npx 或执行包时尊重限制。不要把用户原话拼成 shell 脚本。以下所有技能参考中的 hotd、npx 都遵守本节规则。

## 家族树图片

家族树和关系图共用以下步骤。用 CLI 在新临时目录导出 SVG，保留原文件并按原图比例生成 PNG 预览，完整显示左右分支。以下示例在任务 Shell 执行。示例为完整家族树。按需替换查询，普通家族树按要求选用配偶和旁支参数。仅需 SVG 时跳过 PNG 转换。已安装兼容版本时可直接执行 hotd 和 node，离线时仍遵守上述限制。用 Markdown 图片内嵌 PNG，另附 SVG 链接。不要只嵌入会被裁切的宽幅 SVG。转换失败仍交付原图并说明。

```sh
out=$(mktemp -d) || exit 1
npx --yes --prefer-offline --registry=https://registry.npmjs.org --package=node@24.18.0 --package=asoiaf-cli@@VERSION@ -- hotd house tree Hightower --include-spouses --include-branches --format svg -o "$out/tree.svg" || exit 1
npx --yes --prefer-offline --registry=https://registry.npmjs.org --package=node@24.18.0 --package=asoiaf-cli@@VERSION@ -- node - "$out" <<'JS'
const {createRequire} = require('node:module')
const cli = require('node:child_process').execFileSync('which',['hotd'],{encoding:'utf8'}).trim()
const sharp = createRequire(require('node:fs').realpathSync(cli))('sharp')
const dir = process.argv[2]
sharp(dir+'/tree.svg',{density:144})
  .resize(3200, 3200, {fit:'inside', withoutEnlargement:true})
  .flatten({background:'white'}).png().toFile(dir+'/tree.png')
  .then(()=>console.log(dir+'/tree.png',dir+'/tree.svg'))
  .catch(e=>{console.error(e.message);process.exitCode=1})
JS
```

## 地图首次使用

仅在用户要看地图图片时执行。普通地点查询不需要底图。优先使用 ASOIAF_MAP 或已校验缓存。允许联网且未配置时，告知用户首次使用将从原作者网站获取并缓存底图，按下列步骤直接完成，无需用户提供路径。离线时在执行前设置 ASOIAF_OFFLINE=1 并将 npx 改用 --offline。不要下载其他版本，不覆盖用户配置的文件。若无法下载或校验失败，说明原因并返回地点文字查询。保留署名及 CC BY-NC-SA 3.0，链接原图，注明位置为近似值。用 Markdown 图片展示 PNG。

```sh
out=$(mktemp -d) || exit 1
base=${ASOIAF_MAP:-"${XDG_CACHE_HOME:-$HOME/.cache}/asoiaf-doubao/map_natural.jpg"}
verify_map() {
  node -e 'const data=require("fs").readFileSync(process.argv[1]); process.exit(require("crypto").createHash("sha256").update(data).digest("hex")==="e13206937b1e7a49952353f2cc44a9cdc460f5f2382e1db7c2e0e04a298dd9f4"?0:1)' "$1"
}
if [ ! -f "$base" ]; then
  if [ -n "${ASOIAF_MAP:-}" ] || [ "${ASOIAF_OFFLINE:-0}" = 1 ]; then echo "Map unavailable" >&2; exit 1; fi
  curl -fsSL --proto '=https' --max-time 45 --max-filesize 6000000 https://www.sermountaingoat.co.uk/map/versions/map_natural.jpg -o "$out/base.jpg" || exit 1
  verify_map "$out/base.jpg" || { echo "Map checksum mismatch" >&2; exit 1; }
  mkdir -p "$(dirname "$base")" && cp -n "$out/base.jpg" "$base" || base="$out/base.jpg"
fi
verify_map "$base" || { echo "Map checksum mismatch" >&2; exit 1; }
ASOIAF_MAP="$base" npx --yes --prefer-offline --registry=https://registry.npmjs.org --package=node@24.18.0 --package=asoiaf-cli@@VERSION@ -- hotd map locate Tumbleton --zoom local --nearby --format png -o "$out/map.png" && echo "$out/map.png"
```

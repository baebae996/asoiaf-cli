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

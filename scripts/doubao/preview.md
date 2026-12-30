家族树和关系图都保留 CLI 的 SVG 原件。对话缩略图会居中裁切宽图，必须用以下步骤生成 PNG 预览。宽高比超过 4:3 时只在上下补白至 4:3，保留全部分支，不拉伸、不裁剪。其他比例不变。只内嵌 PNG，SVG 用普通文件链接交付，不再内嵌第二张图。仅需 SVG 时跳过转换。转换失败仍交付原图并说明。

在任务 Shell 执行。示例为完整家族树，按需替换家族、查询和参数。已安装兼容版本时可直接执行 hotd 和 node，离线时仍遵守上述限制。

```sh
out=$(mktemp -d) || exit 1
npx --yes --prefer-offline --registry=https://registry.npmjs.org --package=node@24.18.0 --package=asoiaf-cli@@VERSION@ -- hotd house tree Targaryen --include-spouses --include-branches --format svg -o "$out/tree.svg" || exit 1
npx --yes --prefer-offline --registry=https://registry.npmjs.org --package=node@24.18.0 --package=asoiaf-cli@@VERSION@ -- node - "$out" <<'JS'
const {createRequire} = require('node:module')
const cli = require('node:child_process').execFileSync('which',['hotd'],{encoding:'utf8'}).trim()
const sharp = createRequire(require('node:fs').realpathSync(cli))('sharp')
const dir = process.argv[2]
async function preview() {
  const {data,info} = await sharp(dir+'/tree.svg',{density:144})
    .resize(3200,3200,{fit:'inside',withoutEnlargement:true})
    .flatten({background:'white'}).raw().toBuffer({resolveWithObject:true})
  const pad = Math.max(0,Math.ceil(info.width*3/4)-info.height)
  const top = Math.floor(pad/2)
  const image = sharp(data,{raw:info})
  if (pad) image.extend({top,bottom:pad-top,left:0,right:0,background:'white'})
  await image.png().toFile(dir+'/tree.png')
  console.log(dir+'/tree.png',dir+'/tree.svg')
}
preview().catch(e=>{console.error(e.message);process.exitCode=1})
JS
```

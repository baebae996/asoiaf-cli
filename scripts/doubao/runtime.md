## 豆包工作运行规则（优先于下文所有命令示例）

收到《龙之家族》问题，直接用当前任务的 Shell 查询，默认中文回答。不要请用户安装软件、提供命令或查找路径。无需搜索用户目录、切换设备或读取历史对话。工具失败时如实说明，不用示例冒充查询结果。

1. 用 `node -v` 检查当前环境。Node.js ≥24.15 且 `hotd --version` 是 @VERSION@ 时可直接用 hotd。若只有 asoiaf 且版本匹配，可用它替换 hotd。
2. 豆包常见环境是 Node.js 22，或没有 hotd。此时将所有示例开头的 hotd 换成下面整行，后面直接追加查询参数。首次允许联网运行 npm 包时自动获取固定版本，不做全局安装。后续沿用同一前缀。宿主的 EBADENGINE 警告以命令退出码和实际输出为准。

```sh
npx --yes --prefer-offline --registry=https://registry.npmjs.org --package=node@24.18.0 --package=asoiaf-cli@@VERSION@ -- hotd
```

3. 用户要求离线时只用已安装工具，或把前缀中的 --prefer-offline 改为 --offline，仅使用缓存。禁止使用 npx 或执行包时尊重限制。不要把用户原话拼成 shell 脚本。以下所有技能参考中的 hotd、npx 都遵守本节规则。

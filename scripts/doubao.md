# Doubao Work personal plugin

Run `python3 scripts/pack-doubao.py /tmp/asoiaf-doubao.zip` from the repository root with a fresh output path. Use a checkout whose CLI version is published. The plugin has its own version. The builder needs only Python 3 and packages the shared Skill with Doubao-specific instructions.

In Doubao Work, use **插件 · 技能 → 添加 → 上传插件**, then start a new local task. Confirm **龙之家族观剧助手** appears in personal plugins. No global install or CLI connector is required. If the installed runtime or CLI is incompatible, the Skill requests a pinned Node.js and CLI via npx. The first run needs npm access and permission to execute packages. Offline runs require a compatible installation or a warm cache.

Ask “《龙之家族》里奥蒙德·海塔尔和戴伦是什么亲戚？只说身世。” Verify the Skill and command activity. Ormund and Alicent are first cousins. Daeron is Alicent’s son.

Ask for a House Hightower family tree. Expect a padded PNG preview and the original SVG. Ask for a map of Tumbleton. Only map exports need the [original JPEG](../README.md#optional-offline-maps). The Skill verifies the SHA-256 digest before caching it under `$XDG_CACHE_HOME/asoiaf-doubao` or `~/.cache/asoiaf-doubao`. A configured `ASOIAF_MAP` takes precedence. Offline mode must never fetch missing data.

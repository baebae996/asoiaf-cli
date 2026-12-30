# Doubao Work personal plugin

From the repository root, run `python3 scripts/pack-doubao.py /tmp/asoiaf-doubao.zip` with a fresh output path. Use a checkout whose package version is already published on npm. The builder needs only the Python standard library. It includes the shared Skill and its references, adds Doubao display metadata, and declares an npm CLI connector pinned to that version.

In Doubao Work, open **插件 · 技能 → 添加 → 上传插件** and select the ZIP. Use a local computer task for these checks.

- Confirm the plugin and Skill appear under **龙之家族观剧助手**. Check the connector status separately.
- Before running npx or installing anything manually, verify `node --version`, `command -v hotd`, and `hotd --version` in the task environment. The CLI needs Node.js 24.15 or newer. A successful npx fallback does not establish automatic installation.
- In a new task, ask “《龙之家族》里奥蒙德·海塔尔和戴伦是什么亲戚？只说身世，只查本地资料。” Verify the Skill and CLI calls in the activity log. Ormund and Alicent are first cousins. Daeron is Alicent’s son.
- Ask for a House Hightower SVG and a Tumbleton PNG. Check both files and the actual previews. The map requires a separate [compatible JPEG](../README.md#optional-offline-maps) via ASOIAF_MAP. Keep the map outside the ZIP.

See the [Doubao CLI connector specification](https://open.doubao.com/document/plugin-docs-center/05-cli-connectors/integration-spec-and-examples).

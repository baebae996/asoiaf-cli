"""Build the private Doubao Work ZIP from the published CLI version and shared skill."""
import json
import re
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
version = json.loads((root / "package.json").read_text())["version"]
skill = root / "skills/asoiaf"
policy = (root / "scripts/desktop.md").read_text()
title = "龙之家族观剧助手"
summary = "查人物血缘、龙与骑手、城堡、阵营和官职，按观看进度回顾剧情。"
manifest = {
    "name": "asoiaf",
    "version": version,
    "description": summary,
    "extensions": {"com.doubao": {
        "displayName": {"zh": title, "en": "House of the Dragon Companion"},
        "displayDescription": {"zh": summary},
    }},
}
header, body = (skill / "SKILL.md").read_text().split("\n---\n", 1)
metadata = f"metadata:\n  display_name: {title}\n  display_description: {summary}"
adapter = root / "scripts/doubao"
preview = (adapter / "preview.md").read_text().rstrip()
runtime = (adapter / "runtime.md").read_text().replace("@PREVIEW@", preview).replace("@VERSION@", version)
body = "\n".join(
    "2. Use the Doubao Work runtime rules above." if line.startswith("2. Check `node --version`") else line
    for line in body.split("\n")
)
files = {
    "plugin.json": json.dumps(manifest, ensure_ascii=False, indent=2),
    "skills/asoiaf/SKILL.md": f"{header}\n{metadata}\n---\n\n{policy}\n{runtime}\n{body}",
}
for doc in sorted((skill / "references").glob("*.md")):
    # The shared Skill may still target an earlier npm release.
    files[doc.relative_to(root).as_posix()] = re.sub(
        r"asoiaf-cli@\d+\.\d+\.\d+", f"asoiaf-cli@{version}", doc.read_text()
    )

output = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(f"asoiaf-doubao-{version}.zip")
with ZipFile(output, "x") as package:
    for path, content in files.items():
        entry = ZipInfo(path)
        entry.external_attr = 0o100644 << 16
        package.writestr(entry, content.encode(), compress_type=ZIP_DEFLATED)
print(output.resolve())

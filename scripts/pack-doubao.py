"""Build the private Doubao Work ZIP from the published CLI version and shared skill."""
import json
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
version = json.loads((root / "package.json").read_text())["version"]
skill = root / "skills/asoiaf"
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
connector = {"connectors": {"asoiaf": {"install": {
    "default": [f"npm install -g asoiaf-cli@{version}"]
}}}}
header, body = (skill / "SKILL.md").read_text().split("\n---\n", 1)
metadata = f"metadata:\n  display_name: {title}\n  display_description: {summary}"
files = {
    "plugin.json": json.dumps(manifest, ensure_ascii=False, indent=2),
    "com.doubao/cli.json": json.dumps(connector, indent=2),
    "skills/asoiaf/SKILL.md": f"{header}\n{metadata}\n---\n{body}",
}
for doc in sorted((skill / "references").glob("*.md")):
    files[doc.relative_to(root).as_posix()] = doc.read_text()

output = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(f"asoiaf-doubao-{version}.zip")
with ZipFile(output, "x") as package:
    for path, content in files.items():
        entry = ZipInfo(path)
        entry.external_attr = 0o100644 << 16
        package.writestr(entry, content.encode(), compress_type=ZIP_DEFLATED)
print(output.resolve())

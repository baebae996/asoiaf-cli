"""Build one WorkBuddy skill folder, without a Doubao plugin manifest."""
import json
import re
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
version = json.loads((root / "package.json").read_text())["version"]
skill = root / "skills/asoiaf"
policy = (root / "scripts/desktop.md").read_text()
output = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(f"asoiaf-workbuddy-{version}.zip")
_, body = (skill / "SKILL.md").read_text().split("\n---\n", 1)
# Share map setup, but keep the original aspect ratio on WorkBuddy.
images = "## 家族树图片" + (root / "scripts/doubao/runtime.md").read_text().split("## 家族树图片", 1)[1]
images = images.replace("@PREVIEW@", (root / "scripts/workbuddy/preview.md").read_text().rstrip())
header = (root / "scripts/workbuddy/entry.md").read_text()
body, count = re.subn(r"^2\. Check `node --version`.*$", "2. Follow the WorkBuddy runtime instructions above.", body, flags=re.M)
if count != 1:
    raise ValueError("Shared runtime instructions changed")
files = {"SKILL.md": header + "\n" + policy + body, "references/images.md": images.replace("asoiaf-doubao", "asoiaf-workbuddy")}
for doc in sorted((skill / "references").glob("*.md")):
    path = doc.relative_to(skill).as_posix()
    if path in files:
        raise ValueError(f"Duplicate reference: {path}")
    files[path] = doc.read_text()

with ZipFile(output, "x") as archive:
    for path, content in files.items():
        text = re.sub(r"asoiaf-cli@\d+\.\d+\.\d+", f"asoiaf-cli@{version}", content.replace("@VERSION@", version))
        entry = ZipInfo("asoiaf/" + path)
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, text.encode(), compress_type=ZIP_DEFLATED)
print(output.resolve())

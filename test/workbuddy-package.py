"""Verify a WorkBuddy build independently of the current npm version."""
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
    project = Path(tmp)
    for folder in ["skills/asoiaf", "scripts/doubao", "scripts/workbuddy"]:
        shutil.copytree(root / folder, project / folder)
    policy = root / "scripts/desktop.md"
    shutil.copyfile(policy, project / "scripts/desktop.md")
    builder = project / "scripts/pack-workbuddy.py"
    shutil.copyfile(root / "scripts/pack-workbuddy.py", builder)
    version = "9.87.654"
    (project / "package.json").write_text(json.dumps({"version": version}))
    subprocess.run([sys.executable, builder], cwd=project, check=True)
    with ZipFile(project / f"asoiaf-workbuddy-{version}.zip") as archive:
        assert archive.testzip() is None
        docs = {p.relative_to(root / "skills").as_posix() for p in (root / "skills/asoiaf/references").glob("*.md")}
        assert docs and set(archive.namelist()) == {"asoiaf/SKILL.md", "asoiaf/references/images.md", *docs}
        body = archive.read("asoiaf/SKILL.md").decode()
        _, header, instructions = body.split("---", 2)
        assert f'version: "{version}"' in header and "name: asoiaf" in header
        assert "龙之家族" in header and "House of the Dragon" in header
        for ref in re.findall(r'\((references/[^)]+)\)', instructions):
            assert "asoiaf/" + ref in archive.namelist()
        assert body.count(policy.read_text()) == 1
        assert body.index(policy.read_text()) < body.index("# House of the Dragon viewing companion")
        assert f"--package=asoiaf-cli@{version} -- hotd" in instructions
        for name in archive.namelist():
            text = archive.read(name).decode()
            assert "@VERSION@" not in text and "豆包" not in text
            assert all(pin == version for pin in re.findall(r"asoiaf-cli@([\w.-]+)", text)), name
        preview = archive.read("asoiaf/references/images.md").decode()
        assert "fit:'inside'" in preview and ".extend(" not in preview

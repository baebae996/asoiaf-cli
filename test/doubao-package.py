"""Exercise the release packer with a future version and no network or npm install."""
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
    for folder in ["skills/asoiaf", "scripts/doubao"]:
        shutil.copytree(root / folder, project / folder)
    policy = root / "scripts/desktop.md"
    shutil.copyfile(policy, project / "scripts/desktop.md")
    builder = project / "scripts/pack-doubao.py"
    shutil.copyfile(root / "scripts/pack-doubao.py", builder)
    version = "9.87.654"
    (project / "package.json").write_text(json.dumps({"version": version}))
    subprocess.run([sys.executable, builder], cwd=project, check=True)
    with ZipFile(project / f"asoiaf-doubao-{version}.zip") as archive:
        assert archive.testzip() is None
        manifest = json.loads(archive.read("plugin.json"))
        assert manifest["name"] == "asoiaf" and manifest["version"] == version
        skill = "skills/asoiaf/SKILL.md"
        docs = {p.relative_to(root).as_posix() for p in (root / "skills/asoiaf/references").glob("*.md")}
        assert docs and set(archive.namelist()) == {"plugin.json", skill, *docs}
        body = archive.read(skill).decode()
        assert body.startswith("---\nname: asoiaf\n") and "display_name:" in body
        assert body.count(policy.read_text()) == 1
        assert body.index(policy.read_text()) < body.index("# House of the Dragon viewing companion")
        assert f"--package=asoiaf-cli@{version} -- hotd" in body
        assert "tree.png" in body and "map_natural.jpg" in body
        for path in [skill, *docs]:
            text = archive.read(path).decode()
            assert "@VERSION@" not in text
            assert all(pin == version for pin in re.findall(r"asoiaf-cli@([\w.-]+)", text)), path
        preview = body
        assert "fit:'inside'" in preview and ".extend(" not in preview

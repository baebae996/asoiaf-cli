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
        assert "@PREVIEW@" not in body
        recipe = body.split("<<'JS'\n", 1)[1].split("\nJS\n", 1)[0]
        # Run the shipped conversion with the project's sharp, without npx.
        convert = "const sharp = require('sharp')\nconst dir = process.argv[2]" + recipe.split("const dir = process.argv[2]", 1)[1]
        for width, height in [(1600, 900), (800, 600), (600, 800), (2000, 1000)]:
            svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}"><rect width="100%" height="100%" fill="black"/></svg>'
            (project / "tree.svg").write_text(svg)
            subprocess.run(["node", "-", tmp], input=convert, text=True, cwd=root, check=True)
            assert (project / "tree.svg").read_text() == svg
            subprocess.run(["node", "-e", """
                const assert = require('node:assert/strict')
                const [file,w,h] = process.argv.slice(1)
                require('sharp')(file).greyscale().raw().toBuffer({resolveWithObject:true})
                  .then(({data,info:{width,height}}) => {
                    assert.equal(width, Math.min(3200,2*w))
                    const content = Math.round(width*h/w)
                    assert.equal(height, Math.max(content,Math.ceil(width*3/4)))
                    const top = Math.floor((height-content)/2)
                    const expected = Buffer.alloc(width*height,255)
                    expected.fill(0,top*width,(top+content)*width)
                    assert(data.equals(expected))
                  })
            """, str(project / "tree.png"), str(width), str(height)], cwd=root, check=True)

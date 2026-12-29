"""Package an allowlist of sources. Never ship local environments or credentials."""
from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
source = root / "tools" / "gateway-429"
target = root / "output" / "kits" / "inside-ai-429.zip"
names = (
    "README.md", "requirements.txt", "replay.py", "server.py", "traces.json", "protocol.md",
    "gateway-429-review/SKILL.md", "gateway-429-review/agents/openai.yaml",
)
parser = ArgumentParser()
parser.add_argument("--check", action="store_true")
args = parser.parse_args()
expected = {source.name + "/" + name: (source / name).read_bytes() for name in names}

if not args.check:
    data = BytesIO()
    with ZipFile(data, "w") as archive:
        for name, contents in expected.items():
            member = ZipInfo(name)
            member.external_attr = 0o100644 << 16
            archive.writestr(member, contents, compress_type=ZIP_DEFLATED)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data.getvalue())

with ZipFile(target) as archive:
    if sorted(archive.namelist()) != sorted(expected):
        raise SystemExit("Unexpected file list in kit")
    for name, contents in expected.items():
        if archive.read(name) != contents:
            raise SystemExit(f"Out of date: {name}. Run python3 scripts/kit.py")

print(f"Verified {len(expected)} files in {target.name}")

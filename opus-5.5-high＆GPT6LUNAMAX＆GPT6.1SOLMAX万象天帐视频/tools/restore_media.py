"""Restore the original folder assets from the durable inline bundle."""
import base64
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
data = json.loads((root / "src/data/media.json").read_text())
for name, url in data.items():
    relative = Path(name)
    if relative.is_absolute() or ".." in relative.parts:
        raise SystemExit(f"Unsafe asset name: {name}")
    target = root / "public" / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(base64.b64decode(url.split(",", 1)[1]))
print(f"Restored {len(data)} packaged assets.")
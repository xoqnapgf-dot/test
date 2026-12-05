"""Generate a durable, inline media module and a checksum manifest."""
import base64
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = [
    ("audio/narration.mp3", "audio/mpeg"),
    ("audio/music.mp3", "audio/mpeg"),
    ("fonts/brush.woff2", "font/woff2"),
    ("fonts/kai.woff2", "font/woff2"),
    ("fonts/song.woff2", "font/woff2"),
    ("img/mountains.webp", "image/webp"),
    ("img/huili.webp", "image/webp"),
    ("img/puzi.webp", "image/webp"),
    ("img/baimian.webp", "image/webp"),
    ("img/ledger-realm.webp", "image/webp"),
    ("img/last-lanterns.webp", "image/webp"),
]

bundle, manifest = {}, {}
for name, mime in FILES:
    path = ROOT / "public" / name
    if not path.is_file() or path.stat().st_size < 100:
        raise SystemExit(f"Missing media: {name}. Refusing an incomplete release.")
    raw = path.read_bytes()
    bundle[name] = f"data:{mime};base64," + base64.b64encode(raw).decode("ascii")
    manifest[name] = {"bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest(), "mime": mime}

(ROOT / "src/data/media.json").write_text(json.dumps(bundle, separators=(",", ":")), encoding="ascii")
(ROOT / "public/asset-manifest.json").write_text(json.dumps(manifest, indent=2), encoding="ascii")
print(f"Embedded {len(bundle)} assets, {sum(x['bytes'] for x in manifest.values()):,} source bytes.")
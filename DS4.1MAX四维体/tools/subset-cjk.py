#!/usr/bin/env python3
"""
Subset Noto CJK (SIL OFL 1.1) to exactly the Han glyphs used by the interface.

Why: the three Latin web fonts bundled with the app contain no CJK glyphs. Rather
than shipping 20 MB fonts or depending on whatever the visitor's OS happens to
have, we scan every string in `src/` and ship only those glyphs (~100 KB).

Run again after editing any Chinese copy:
    python3 tools/subset-cjk.py
"""
from __future__ import annotations

import pathlib
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
OUT = SRC / "assets" / "fonts"
FONT_DIR = pathlib.Path("/usr/share/fonts/opentype/noto")

# Han ideographs, CJK punctuation, full-width forms, compatibility ideographs.
CJK = re.compile(
    "[\u2e80-\u2fdf\u3000-\u303f\u3100-\u312f\u31c0-\u31ef\u3400-\u4dbf"
    "\u4e00-\u9fff\uf900-\ufaff\ufe30-\ufe4f\uff00-\uffef\U00020000-\U0002fa1f]"
)

# Always include these so later copy edits rarely need a regeneration.
SAFETY = "，。、：；！？（）《》〈〉「」『』【】—…·－～％℃第一二三四五六七八九十百千万零个是的不了在有和与及或者这那你我它们"

FACES = [
    # (source file, family inside the TTC, output name, weight, glyph scope)
    ("NotoSansCJK-Regular.ttc", "Noto Sans CJK SC", "han-sans-400.woff2", 400, "sans"),
    ("NotoSansCJK-Bold.ttc", "Noto Sans CJK SC", "han-sans-700.woff2", 700, "sans"),
    ("NotoSerifCJK-Regular.ttc", "Noto Serif CJK SC", "han-serif-400.woff2", 400, "serif"),
]

# Strings rendered with the display serif (.stage-title, .guide-title,
# .guide-card h3, .dossier-title). Everything else uses the sans.
SERIF_PATTERNS = [
    re.compile(r'"guide\.title(?:Pre|Em|Post)":\s*"([^"]*)"'),
    re.compile(r'"guide\.c\dTitle":\s*"([^"]*)"'),
    re.compile(r'^\s*name:\s*"([^"]*)",', re.M),
]
SERIF_SAFETY = "，。、：；！？「」『』—…·"


def collect_text() -> set[str]:
    chars: set[str] = set(SAFETY)
    for path in list(SRC.rglob("*.ts")) + list(SRC.rglob("*.tsx")):
        chars.update(CJK.findall(path.read_text(encoding="utf-8")))
    chars.update(CJK.findall((ROOT / "index.html").read_text(encoding="utf-8")))
    return chars


def collect_serif_text() -> set[str]:
    source = (SRC / "lib" / "i18n.tsx").read_text(encoding="utf-8")
    chars: set[str] = set(SERIF_SAFETY)
    for pattern in SERIF_PATTERNS:
        for match in pattern.findall(source):
            chars.update(CJK.findall(match))
    return chars


def open_face(ttc: pathlib.Path, family: str) -> TTFont:
    for index in range(12):
        try:
            font = TTFont(ttc, fontNumber=index, lazy=True)
        except Exception:  # noqa: BLE001 - out of faces
            break
        name = font["name"].getDebugName(1) or ""
        if name == family:
            return TTFont(ttc, fontNumber=index)
        font.close()
    raise SystemExit(f"{family} not found inside {ttc}")


def main() -> int:
    scopes = {"sans": collect_text(), "serif": collect_serif_text()}
    OUT.mkdir(parents=True, exist_ok=True)
    print(f"glyph set: sans {len(scopes['sans'])} · serif {len(scopes['serif'])} characters")

    for source, family, output, weight, scope in FACES:
        chars = scopes[scope]
        text = "".join(sorted(chars))
        font = open_face(FONT_DIR / source, family)
        options = subset.Options()
        options.flavor = "woff2"
        options.desubroutinize = True
        options.hinting = False
        options.layout_features = ["kern", "palt", "vert", "locl"]
        options.name_IDs = [0, 1, 2, 3, 4, 5, 6]
        options.notdef_outline = True
        options.drop_tables += ["vhea", "vmtx", "VORG"]
        subsetter = subset.Subsetter(options)
        subsetter.populate(text=text)
        subsetter.subset(font)
        cmap = font.getBestCmap()
        missing = sorted(ch for ch in chars if ord(ch) not in cmap)
        target = OUT / output
        font.save(target)
        size_kb = target.stat().st_size / 1024
        print(f"{output:20s} weight {weight}  {size_kb:6.1f} KB  missing {len(missing)}")
        if missing:
            print("   missing glyphs:", "".join(missing))
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Subset the three source fonts to exactly the glyphs the site uses.
Sources (not committed, downloaded at build time): Noto Serif SC, Noto Sans SC, Cormorant Garamond."""
from pathlib import Path
import subprocess, sys
root = Path(__file__).resolve().parent.parent
src = root / "src"; fonts = src / "assets" / "fonts"; fonts.mkdir(parents=True, exist_ok=True)
srcs = {"ShenhoSerif.woff2": Path(sys.argv[1]), "ShenhoSans.woff2": Path(sys.argv[2]), "ShenhoLatin.woff2": Path(sys.argv[3])}
chars = set()
for p in [root / "index.html"] + [p for p in src.rglob("*") if p.suffix in {".ts", ".tsx", ".css"} and "assets" not in p.parts]:
    chars.update(p.read_text(encoding="utf-8"))
chars.update("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz")
chars.update("∞·—–…「」『』“”‘’《》〈〉、。，；：！？°′″×÷±≈≤≥＜＞←→↑↓↗↘■□◆◇○●▲△☆★✦✧⟡ⅰⅱⅲⅣⅤⅥⅠⅡⅢφαβγωℵ%")
chars.update("\u00a0\u3000 .,/\\|+-_=()[]{}#&@*^~$!?;:'\"`")
tf = Path("/tmp/shenho-chars.txt"); tf.write_text("".join(sorted(chars)), encoding="utf-8")
print("charset", len(chars))
for out, source in srcs.items():
    subprocess.run([sys.executable, "-m", "fontTools.subset", str(source), f"--text-file={tf}", f"--output-file={fonts/out}",
        "--flavor=woff2", "--layout-features=*", "--name-IDs=*", "--glyph-names", "--notdef-outline", "--recommended-glyphs", "--no-hinting"], check=True)
    print(out, round((fonts/out).stat().st_size/1024), "KB")

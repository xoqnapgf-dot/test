#!/usr/bin/env python3
"""Subset Noto CJK fonts to the glyphs actually used by the site.
Usage: python3 scripts/subset-fonts.py <src-font-dir>
Produces src/assets/fonts/*.sub.woff2
"""
import glob, os, string, subprocess, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src_dir = sys.argv[1] if len(sys.argv) > 1 else "fonts-src"
out_dir = os.path.join(root, "src", "assets", "fonts")
os.makedirs(out_dir, exist_ok=True)

chars = set(string.printable)
# common CJK punctuation / symbols that may appear dynamically
chars |= set("，。、；：？！“”‘’（）《》〈〉【】—…·×÷±≈≥≤→←↑↓▲▼▍◂▪■□●○◦█°℃％‰§¶†‡※－～〜「」『』〔〕")
chars |= set("零一二三四五六七八九十百千万亿年月日时分秒次路")
for f in glob.glob(os.path.join(root, "src", "**", "*.ts*"), recursive=True):
    with open(f, encoding="utf-8") as fh:
        chars |= set(fh.read())
with open(os.path.join(root, "index.html"), encoding="utf-8") as fh:
    chars |= set(fh.read())
chars = {c for c in chars if ord(c) >= 32}
text = "".join(sorted(chars))
print(f"{len(text)} unique characters")

jobs = [
    ("NotoSansSC-Regular.otf", "NotoSansSC-Regular.sub.woff2"),
    ("NotoSerifSC-Medium.otf", "NotoSerifSC-Medium.sub.woff2"),
    ("NotoSerifSC-Bold.otf", "NotoSerifSC-Bold.sub.woff2"),
]
txt_path = os.path.join(out_dir, "_glyphs.txt")
with open(txt_path, "w", encoding="utf-8") as fh:
    fh.write(text)
for src, dst in jobs:
    subprocess.check_call([
        sys.executable, "-m", "fontTools.subset", os.path.join(src_dir, src),
        f"--text-file={txt_path}", "--flavor=woff2", "--layout-features=*",
        "--no-hinting", "--desubroutinize", f"--output-file={os.path.join(out_dir, dst)}",
    ])
    print(dst, os.path.getsize(os.path.join(out_dir, dst)) // 1024, "KB")
os.remove(txt_path)

#!/usr/bin/env python3
"""
按项目中实际用到的字符做字体子集，并以 base64 内联到 src/fonts.css。
依赖：pip install fonttools brotli
字体源文件（不随项目分发，放在 FONT_DIR）：
  NotoSerifSC-Regular.otf / NotoSerifSC-SemiBold.otf  (SIL OFL 1.1, github.com/notofonts/noto-cjk)
  LXGWWenKai-Regular.ttf                              (SIL OFL 1.1, github.com/lxgw/LxgwWenKai)
  CormorantGaramond-Italic[wght].ttf                  (SIL OFL 1.1, github.com/google/fonts)
用法：FONT_DIR=/path/to/fonts python3 scripts/build-fonts.py
"""
import base64, glob, io, os, re
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_DIR = os.environ.get("FONT_DIR", "/tmp/fonts")

def read(p):
    with open(p, encoding="utf8") as f:
        return f.read()

files = glob.glob(os.path.join(ROOT, "src/**/*.txt"), recursive=True) + \
        glob.glob(os.path.join(ROOT, "src/**/*.ts"), recursive=True) + \
        glob.glob(os.path.join(ROOT, "src/**/*.tsx"), recursive=True) + \
        [os.path.join(ROOT, "index.html")]
all_text = "".join(read(f) for f in files if not f.endswith("fonts.css"))
ascii_set = "".join(chr(c) for c in range(0x20, 0x7F))
punct = "“”‘’「」『』（）《》〈〉【】、。，．：；！？…—–·・　０１２３４５６７８９¥×→←"
all_chars = set(all_text) | set(ascii_set) | set(punct)
all_chars = {c for c in all_chars if c >= " "}

# 标题半粗体只需要标题里的字
story = "".join(read(f) for f in glob.glob(os.path.join(ROOT, "src/story/*.txt")))
title_text = "".join(re.findall(r"::title (.*)", story)) + "两人份考据笔记目录作者的话家计簿开始阅读" + ascii_set
semibold_chars = set(title_text)

def ranges(chars):
    cps = sorted(ord(c) for c in chars)
    out, start, prev = [], None, None
    for cp in cps:
        if start is None:
            start = prev = cp
        elif cp == prev + 1:
            prev = cp
        else:
            out.append((start, prev)); start = prev = cp
    if start is not None:
        out.append((start, prev))
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in out)

def make(src, chars, extra_args=()):
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["kern", "liga", "palt", "vert", "locl"]
    opts.name_IDs = ["*"]
    opts.hinting = False
    opts.desubroutinize = True
    font = TTFont(src)
    sub = subset.Subsetter(opts)
    sub.populate(text="".join(chars))
    sub.subset(font)
    buf = io.BytesIO()
    font.flavor = "woff2"
    font.save(buf)
    data = buf.getvalue()
    return base64.b64encode(data).decode(), len(data)

faces = [
    ("Body", 400, "normal", "NotoSerifSC-Regular.otf", all_chars, False),
    ("Body", 600, "normal", "NotoSerifSC-SemiBold.otf", semibold_chars, True),
    ("Hand", 400, "normal", "LXGWWenKai-Regular.ttf", all_chars, False),
    ("Latin", 400, "italic", "CormorantGaramond-Italic.ttf", set(ascii_set), False),
]

css = ["/* 由 scripts/build-fonts.py 生成：字体子集 base64 内联。均为 SIL Open Font License 1.1。 */"]
for fam, w, style, fname, chars, use_range in faces:
    b64, size = make(os.path.join(FONT_DIR, fname), chars)
    print(f"{fam} {w} {fname}: {len(chars)} chars -> {size/1024:.0f} KB woff2")
    rng = f"\n  unicode-range: {ranges(chars)};" if use_range else ""
    css.append(
        "@font-face {\n"
        f"  font-family: \"{fam}\";\n  font-style: {style};\n  font-weight: {w};\n  font-display: swap;{rng}\n"
        f"  src: url(data:font/woff2;base64,{b64}) format(\"woff2\");\n}}"
    )

with open(os.path.join(ROOT, "src/fonts.css"), "w", encoding="utf8") as f:
    f.write("\n".join(css) + "\n")
print("wrote src/fonts.css")

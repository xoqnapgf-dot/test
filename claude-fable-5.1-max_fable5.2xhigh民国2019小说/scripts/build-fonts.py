#!/usr/bin/env python3
"""
按页面实际用字做字体子集，并以 base64 写进 src/styles/fonts.css。

用法：
  python3 scripts/build-fonts.py --serif path/NotoSerifSC-Regular.otf \
      --fang path/ZhuqueFangsong-Regular.ttf --hei path/SmileySans-Oblique.ttf

依赖：pip install fonttools brotli
来源与许可见 notes/底稿.md 第五节。子集后的 font-family 使用内部别名（DX-Serif / DX-Fang / DX-Hei），
不使用任何保留字体名。
"""
import argparse
import base64
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
OUT = os.path.join(SRC, "styles", "fonts.css")

ALWAYS = (
    "".join(chr(c) for c in range(0x20, 0x7F))
    + "，。、；：？！“”‘’（）《》〈〉【】—…·～「」『』〇¥"
    + "↑↓→←−×※▍■●○◆◇△▲▶◀✕"
    + "０１２３４５６７８９"
)


def collect_chars():
    chars = set(ALWAYS)
    for dirpath, _, files in os.walk(SRC):
        for fn in files:
            if not fn.endswith((".ts", ".tsx")):
                continue
            with open(os.path.join(dirpath, fn), encoding="utf-8") as f:
                chars.update(f.read())
    # 去掉控制字符
    chars = {c for c in chars if ord(c) >= 0x20 and c not in "\u2028\u2029"}
    return "".join(sorted(chars))


def subset(path, text, feats="kern,liga,vert,vrt2,palt,pwid,locl"):
    with tempfile.TemporaryDirectory() as td:
        tf = os.path.join(td, "chars.txt")
        with open(tf, "w", encoding="utf-8") as f:
            f.write(text)
        out = os.path.join(td, "out.woff2")
        cmd = [
            sys.executable, "-m", "fontTools.subset", path,
            f"--text-file={tf}", f"--output-file={out}",
            "--flavor=woff2", f"--layout-features={feats}",
            "--no-hinting", "--desubroutinize", "--notdef-outline",
            "--name-IDs=0,1,2,13,14",
        ]
        subprocess.run(cmd, check=True)
        with open(out, "rb") as f:
            return f.read()


def coverage(path, text):
    from fontTools.ttLib import TTFont
    cmap = TTFont(path).getBestCmap()
    missing = sorted({c for c in text if ord(c) > 0x7F and ord(c) not in cmap})
    return missing


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--serif", required=True)
    ap.add_argument("--fang", required=True)
    ap.add_argument("--hei", required=True)
    a = ap.parse_args()

    text = collect_chars()
    cjk = [c for c in text if "\u3400" <= c <= "\u9fff"]
    print(f"用字 {len(text)} 个，其中汉字 {len(cjk)} 个")

    faces = [
        ("DX-Serif", a.serif, 400, "normal"),
        ("DX-Fang", a.fang, 400, "normal"),
        ("DX-Hei", a.hei, 400, "normal"),
    ]
    css = ["/* 由 scripts/build-fonts.py 生成：按用字子集，base64 内联。字体来源与许可见 notes/底稿.md */"]
    for family, path, weight, style in faces:
        miss = coverage(path, text)
        if miss:
            print(f"  [{family}] 缺字 {len(miss)}：{''.join(miss)[:80]}")
        data = subset(path, text)
        b64 = base64.b64encode(data).decode("ascii")
        print(f"  [{family}] woff2 {len(data)/1024:.0f} KB → base64 {len(b64)/1024:.0f} KB")
        css.append(
            "@font-face{font-family:\"%s\";font-weight:%d;font-style:%s;font-display:swap;"
            "src:url(data:font/woff2;base64,%s) format(\"woff2\");}" % (family, weight, style, b64)
        )
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(css) + "\n")
    print("写入", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    main()

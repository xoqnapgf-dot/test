#!/usr/bin/env python3
"""
生成站内字体子集(只含用到的字),输出到 src/fonts/ 并写 src/fonts.css。
站点用 vite-plugin-singlefile 内联所有资源,所以字体必须小。
改了页面文字后重新运行:  python3 scripts/build-fonts.py
依赖: pip install fonttools brotli
字体来源(均为 SIL OFL): google/fonts 仓库的 Noto Serif SC(可变字体)、Long Cang;Special Elite 取自 @fontsource。
"""
import pathlib, shutil, sys, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = pathlib.Path("/tmp/fonts")
CACHE.mkdir(exist_ok=True)
OUT = ROOT / "src" / "fonts"
OUT.mkdir(parents=True, exist_ok=True)
URLS = {
    "NotoSerifSC-VF.ttf": "https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf",
    "LongCang.ttf": "https://github.com/google/fonts/raw/main/ofl/longcang/LongCang-Regular.ttf",
}
WEIGHTS = [400, 700, 900]

def fetch(name):
    p = CACHE / name
    if not p.exists():
        print("downloading", name)
        urllib.request.urlretrieve(URLS[name], p)
    return p

def chars_of(paths):
    s = set()
    for p in paths:
        s.update(p.read_text(encoding="utf-8"))
    s = {c for c in s if ord(c) >= 0x20 and c not in "\u200b\ufeff"}
    s.update(chr(i) for i in range(0x20, 0x7F))
    return "".join(sorted(s))

def opts():
    o = subset.Options()
    o.hinting = False
    o.layout_features = ["kern", "vert", "vrt2", "palt", "halt", "locl"]
    o.notdef_outline = True
    o.glyph_names = False
    o.name_IDs = [1, 2]
    o.drop_tables += ["DSIG"]
    return o

def do_subset(font_path, text):
    f = TTFont(font_path)
    s = subset.Subsetter(opts())
    s.populate(text=text)
    s.subset(f)
    return f

src_files = list((ROOT / "src").rglob("*.ts")) + list((ROOT / "src").rglob("*.tsx")) + [ROOT / "index.html"]
text = chars_of(src_files)
import re
hand_text = chars_of([ROOT / "src" / "data" / "hand.ts"])
# 人物台词(line)与续写钩子(hooks)也用手写体,一并收录
_cs = (ROOT / "src" / "data" / "characters.ts").read_text(encoding="utf-8")
_extra = "".join(re.findall(r'line: "([^"]*)"', _cs))
for _b in re.findall(r"hooks: \[(.*?)\]", _cs, re.S):
    _extra += "".join(re.findall(r'"([^"]*)"', _b))
hand_text = "".join(sorted(set(hand_text) | set(_extra)))
print("serif chars:", len(text), "hand chars:", len(hand_text))

# Noto Serif SC:先裁字,再实例化到固定字重
base = do_subset(fetch("NotoSerifSC-VF.ttf"), text)
tmp = CACHE / "serif-subset-vf.ttf"
base.save(tmp)
for w in WEIGHTS:
    f = TTFont(tmp)
    f = instancer.instantiateVariableFont(f, {"wght": w})
    f.flavor = "woff2"
    out = OUT / f"serif-{w}.woff2"
    f.save(out)
    print(out.name, round(out.stat().st_size / 1024), "KB")

# 手写体
h = do_subset(fetch("LongCang.ttf"), hand_text)
h.flavor = "woff2"
h.save(OUT / "hand.woff2")
print("hand.woff2", round((OUT / "hand.woff2").stat().st_size / 1024), "KB")

# 打字机体(拉丁)
se = ROOT / "node_modules/@fontsource/special-elite/files/special-elite-latin-400-normal.woff2"
shutil.copy(se, OUT / "type.woff2")
print("type.woff2", round((OUT / "type.woff2").stat().st_size / 1024), "KB")

css = "/* 由 scripts/build-fonts.py 生成,请勿手改 */\n"
for w in WEIGHTS:
    css += f'@font-face{{font-family:"SerifSC";font-weight:{w};font-style:normal;font-display:swap;src:url("./fonts/serif-{w}.woff2") format("woff2");}}\n'
css += '@font-face{font-family:"HandCang";font-weight:400;font-style:normal;font-display:swap;src:url("./fonts/hand.woff2") format("woff2");}\n'
css += '@font-face{font-family:"TypeLatin";font-weight:400;font-style:normal;font-display:swap;src:url("./fonts/type.woff2") format("woff2");}\n'
(ROOT / "src" / "fonts.css").write_text(css, encoding="utf-8")
print("fonts.css written")

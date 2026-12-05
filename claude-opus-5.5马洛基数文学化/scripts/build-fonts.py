#!/usr/bin/env python3
"""
按实际用到的字给字体做子集，并以 base64 写入 src/fonts.css。
用法：python3 scripts/build-fonts.py <ZhuqueFangsong-Regular.ttf> <NotoSerifSC-SemiBold.otf>
字体来源（均为 SIL OFL 1.1）：
  朱雀仿宋 https://github.com/TrionesType/zhuque
  Noto Serif SC https://github.com/notofonts/noto-cjk
"""
import base64, glob, io, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = glob.glob(os.path.join(root, "src", "**", "*.tsx"), recursive=True) + glob.glob(os.path.join(root, "src", "**", "*.ts"), recursive=True) + [os.path.join(root, "index.html")]
chars = set()
for f in files:
    with open(f, encoding="utf-8") as fh:
        chars.update(fh.read())
# 常用 ASCII 与标点全部保留
chars.update(chr(c) for c in range(0x20, 0x7F))
chars.update("，。、；：？！“”‘’（）《》【】—…·「」『』〈〉κωαβλ︙→")
chars = {c for c in chars if ord(c) >= 0x20}
text = "".join(sorted(chars))


def make(src, family, weight, only=None, urange=None):
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    font = TTFont(src)
    cmap = font.getBestCmap()
    missing = [c for c in (only or text) if ord(c) not in cmap and not c.isspace()]
    sub = subset.Subsetter(opts)
    sub.populate(text=only or text)
    sub.subset(font)
    buf = io.BytesIO()
    font.flavor = "woff2"
    font.save(buf)
    data = buf.getvalue()
    print(f"{family}: {len(data)/1024:.0f} KB, missing {len(missing)}: {''.join(missing)[:80]}")
    b64 = base64.b64encode(data).decode()
    ur = ("unicode-range:" + urange + ";") if urange else ""
    return '@font-face{font-family:"%s";src:url(data:font/woff2;base64,%s) format("woff2");font-weight:%s;font-style:normal;font-display:swap;%s}\n' % (family, b64, weight, ur)


css = "/* 由 scripts/build-fonts.py 生成：按用到的字做的子集，base64 内联。字体许可：SIL OFL 1.1 */\n"
css += make(sys.argv[1], "Zhuque", "400")
css += make(sys.argv[2], "NotoSerifSemi", "600")
# 朱雀仿宋缺 ℵ：用 Noto Serif SC Regular 补这一个字（同一字族名 + unicode-range）
if len(sys.argv) > 3:
    css += make(sys.argv[3], "Zhuque", "400", only="ℵ", urange="U+2135")
with open(os.path.join(root, "src", "fonts.css"), "w", encoding="utf-8") as fh:
    fh.write(css)
print("chars:", len(text))

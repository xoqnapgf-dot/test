#!/usr/bin/env python3
"""
字体子集构建脚本（跨平台，需 pip install fonttools brotli）

从 src/ 全部源码中收集实际用到的字符，生成两个中文子集：
  src/assets/fonts/mx-serif-sc.woff2  —— Noto Serif SC（正文衬线 / 标题）
  src/assets/fonts/mx-sans-sc.woff2   —— Noto Sans SC（无衬线正文 / 按钮 / 标签）

两者都额外覆盖数学符号区（上下标、希腊字母、箭头、集合论符号等），
保证「万物序列」卡片里的 10⁴⁰⁹⁶、ε₀、ω₁ᶜᴷ、、☍ 等不会缺字。

⚠ 改过任何文案之后请重新运行：python3 scripts/build-fonts.py
源字体为 SIL OFL 1.1 许可（Noto Serif SC / Noto Sans SC）。
"""
import glob
import os
import subprocess
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CACHE = os.environ.get("FONT_CACHE", "/tmp/font")
os.makedirs(CACHE, exist_ok=True)
os.makedirs("src/assets/fonts", exist_ok=True)

SOURCES = {
    "NotoSerifSC": "https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf",
    "NotoSansSC": "https://github.com/google/fonts/raw/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf",
    # Noto CJK 源字体不含上下标 / 修饰字母 / 杂项符号，用这两个补齐
    "NotoSans": "https://github.com/google/fonts/raw/main/ofl/notosans/NotoSans%5Bwdth,wght%5D.ttf",
    "NotoSansSymbols": "https://github.com/google/fonts/raw/main/ofl/notosanssymbols/NotoSansSymbols%5Bwght%5D.ttf",
}
for name, url in SOURCES.items():
    path = os.path.join(CACHE, name + ".ttf")
    if not os.path.exists(path):
        print("download", name)
        urllib.request.urlretrieve(url, path)

# —— 收集源码中的全部 CJK / 全角字符 ——
chars = set()
for fp in glob.glob("src/**/*.ts*", recursive=True) + glob.glob("src/**/*.css", recursive=True):
    with open(fp, encoding="utf8") as f:
        chars |= {c for c in f.read() if ord(c) > 0x2E80}
chars |= set("，。、：；！？…—·「」『』（）《》〈〉【】％＋－×÷＝≈≠≤≥∞")
text = "".join(sorted(chars))
with open(os.path.join(CACHE, "chars.txt"), "w", encoding="utf8") as f:
    f.write(text)
print("CJK chars:", len(chars))

# 数学 / 符号补充区：上下标、希腊、箭头、数学运算、字母式符号、修饰字母、杂项
EXTRA_RANGES = (
    "U+00B0-00FF,U+0370-03FF,U+1D00-1D7F,U+2070-209F,U+2100-214F,"
    "U+2190-21FF,U+2200-22FF,U+2600-26FF,U+FB00-FB06,U+FEFF"
)

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

JOBS = [("NotoSerifSC", "mx-serif-sc"), ("NotoSansSC", "mx-sans-sc")]
for src, out in JOBS:
    f = TTFont(os.path.join(CACHE, src + ".ttf"))
    # 保留 400–700 可变字重，正文 medium/semibold 不发虚
    f = instancer.instantiateVariableFont(f, {"wght": (400, 700)})
    tmp = os.path.join(CACHE, out + "-var.ttf")
    f.save(tmp)
    subprocess.run(
        [
            sys.executable, "-m", "fontTools.subset", tmp,
            "--text-file=" + os.path.join(CACHE, "chars.txt"),
            "--unicodes=" + EXTRA_RANGES,
            "--flavor=woff2", "--layout-features=*",
            "--output-file=src/assets/fonts/" + out + ".woff2",
        ],
        check=True,
    )
    size = os.path.getsize("src/assets/fonts/" + out + ".woff2")
    print(out, size // 1024, "KB")

# —— 符号补字：上下标、修饰字母（ᶜᴷⁿ）、组合斜杠、☍ 等 ——
f = TTFont(os.path.join(CACHE, "NotoSans.ttf"))
f = instancer.instantiateVariableFont(f, {"wght": 400, "wdth": 100})
tmp = os.path.join(CACHE, "ns-sym.ttf")
f.save(tmp)
subprocess.run(
    [sys.executable, "-m", "fontTools.subset", tmp,
     "--unicodes=U+0300-036F,U+1D00-1DBF,U+2070-209F",
     "--flavor=woff2", "--output-file=src/assets/fonts/mx-sym.woff2"],
    check=True,
)
f = TTFont(os.path.join(CACHE, "NotoSansSymbols.ttf"))
f = instancer.instantiateVariableFont(f, {"wght": 400})
tmp = os.path.join(CACHE, "ns-sym2.ttf")
f.save(tmp)
subprocess.run(
    [sys.executable, "-m", "fontTools.subset", tmp,
     "--unicodes=U+2600-26FF",
     "--flavor=woff2", "--output-file=src/assets/fonts/mx-sym2.woff2"],
    check=True,
)
for out in ("mx-sym", "mx-sym2"):
    print(out, os.path.getsize("src/assets/fonts/" + out + ".woff2") // 1024, "KB")
print("done")

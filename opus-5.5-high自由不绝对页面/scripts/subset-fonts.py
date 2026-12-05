#!/usr/bin/env python3
"""重新子集化字体：收集 src 与原文中用到的全部字符。
用法：python3 scripts/subset-fonts.py <原始字体目录>
需要：pip install fonttools brotli
字体来源：github.com/google/fonts (OFL) — NotoSerifSC[wght].ttf, NotoSansSC[wght].ttf,
ZhiMangXing-Regular.ttf, CormorantGaramond[wght].ttf, CormorantGaramond-Italic[wght].ttf
"""
import glob, os, subprocess, sys, shutil
src_dir = sys.argv[1] if len(sys.argv) > 1 else "/tmp/fonts"
files = glob.glob("src/**/*.ts*", recursive=True) + ["src/content/source.txt", "index.html"]
allc = set(); ui = set()
for f in files: allc |= set(open(f, encoding="utf-8").read())
for f in glob.glob("src/**/*.ts*", recursive=True): ui |= set(open(f, encoding="utf-8").read())
ascii_ = set(chr(i) for i in range(0x20, 0x7f))
extra = set("“”‘’—–·…、，。：；！？（）《》「」『』【】〔〕×∴①②③④⑤⑥¶→←↑↓")
sets = {
  "serif": ("NotoSerifSC[wght].ttf", allc | ascii_ | extra),
  "sans": ("NotoSansSC[wght].ttf", ui | ascii_ | extra),
  "brush": ("ZhiMangXing-Regular.ttf", set("壹贰叁肆伍陆跋非是方向要么追求争取恢复樊笼")),
  "latin": ("CormorantGaramond[wght].ttf", ascii_ | set("“”‘’—–·…×→")),
  "latin-italic": ("CormorantGaramond-Italic[wght].ttf", ascii_ | set("“”‘’—–·…×→")),
}
os.makedirs("src/assets/fonts", exist_ok=True); os.makedirs("public/fonts", exist_ok=True)
for out, (font, chars) in sets.items():
    txt = f"/tmp/_sub_{out}.txt"
    open(txt, "w", encoding="utf-8").write("".join(sorted(c for c in chars if ord(c) >= 0x20)))
    dst = f"src/assets/fonts/{out}.woff2"
    subprocess.run(["pyftsubset", os.path.join(src_dir, font), f"--text-file={txt}", "--flavor=woff2",
                    f"--output-file={dst}", "--layout-features=*", "--no-hinting", "--desubroutinize"], check=True)
    shutil.copy(dst, f"public/fonts/{out}.woff2")
    print(out, os.path.getsize(dst))

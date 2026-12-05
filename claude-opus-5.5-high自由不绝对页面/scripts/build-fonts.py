"""按页面实际用字生成字体子集，并以 base64 写入 src/styles/fonts.css。
用法：python3 scripts/build-fonts.py <字体源目录>
源字体：NotoSerifSC[wght].ttf、NotoSansSC[wght].ttf、IBMPlexMono-Regular.ttf（均 OFL，来自 github.com/google/fonts）"""
import sys, os, glob, base64, io
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fonts'
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def chars_of(paths):
    s = set()
    for p in paths:
        s |= set(open(p, encoding='utf-8').read())
    return s
code = [p for p in glob.glob(os.path.join(root, 'src/**/*.ts*'), recursive=True)]
txt = [os.path.join(root, 'src/content/source.txt')]
ascii_set = set(chr(c) for c in range(0x20, 0x7f))
extra = set('…·→←↑↓✕×＝¶–—“”‘’「」《》（），。、：；？！')
all_chars = (chars_of(code + txt) | ascii_set | extra) - set('\n\r\t')
code_chars = (chars_of(code) | ascii_set | extra) - set('\n\r\t')
title = open(txt[0], encoding='utf-8').read().strip().split('\n')[0].strip()
heavy = set(title) | set('序一二三四结恢复') | set('0123456789')

def build(src, wght, chars, feats='*'):
    f = TTFont(src)
    if 'fvar' in f and wght is not None:
        f = instancer.instantiateVariableFont(f, {'wght': wght}, updateFontNames=False)
    opts = subset.Options()
    opts.layout_features = ['*']
    opts.flavor = 'woff2'
    opts.name_IDs = []
    opts.notdef_outline = True
    opts.hinting = False
    opts.desubroutinize = True
    ss = subset.Subsetter(opts)
    ss.populate(text=''.join(sorted(chars)))
    ss.subset(f)
    b = io.BytesIO(); f.flavor = 'woff2'; f.save(b)
    return b.getvalue()

jobs = [
    ('ZS Serif', 400, 'NotoSerifSC%5Bwght%5D.ttf', 400, all_chars),
    ('ZS Serif', 600, 'NotoSerifSC%5Bwght%5D.ttf', 600, all_chars),
    ('ZS Serif', 900, 'NotoSerifSC%5Bwght%5D.ttf', 900, heavy),
    ('ZS Sans', 400, 'NotoSansSC%5Bwght%5D.ttf', 400, code_chars),
    ('ZS Sans', 500, 'NotoSansSC%5Bwght%5D.ttf', 500, code_chars),
    ('ZS Mono', 400, 'IBMPlexMono-Regular.ttf', None, ascii_set | set('¶–—→←·')),
]
css = ['/* 自动生成：scripts/build-fonts.py —— 字体均为 SIL Open Font License 1.1 */']
total = 0
for fam, w, fn, inst, chars in jobs:
    data = build(os.path.join(SRC, fn), inst, chars)
    total += len(data)
    print(f'{fam} {w}: {len(chars)} chars -> {len(data)/1024:.1f} KB')
    css.append("@font-face{font-family:'%s';font-weight:%d;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');}" % (fam, w, base64.b64encode(data).decode()))
open(os.path.join(root, 'src/styles/fonts.css'), 'w').write('\n'.join(css) + '\n')
print(f'total {total/1024:.1f} KB woff2; unique chars all={len(all_chars)} code={len(code_chars)}')

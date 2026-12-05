#!/usr/bin/env python3
"""
按页面实际用到的字做子集，并以 base64 写进 src/fonts.css（离线、file:// 都能用）。
字体源文件（OFL，google/fonts 仓库）：
  NotoSerifSC[wght].ttf、Fraunces[SOFT,WONK,opsz,wght].ttf、JetBrainsMono[wght].ttf
用法：python3 scripts/build-fonts.py <字体源目录>
"""
import sys, os, re, json, base64, glob, io
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/data/fonts'
ROOT = os.path.join(os.path.dirname(__file__), '..')

text = []
for p in glob.glob(os.path.join(ROOT, 'src', '**', '*.ts*'), recursive=True):
    text.append(open(p, encoding='utf-8').read())
text.append(open(os.path.join(ROOT, 'src', 'index.css'), encoding='utf-8').read())
text.append(open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read())
def walk(o):
    if isinstance(o, str): text.append(o)
    elif isinstance(o, dict):
        for k, v in o.items(): text.append(k); walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(json.load(open(os.path.join(ROOT, 'src', 'data', 'usage.json'), encoding='utf-8')))
chars = set(''.join(text))
# 补：全部可打印 ASCII、常用标点、数字符号
chars |= set(chr(c) for c in range(0x20, 0x7f))
chars |= set('·—–…“”‘’、。，：；！？（）【】《》「」『』×÷±≈≠≤≥→←↑↓▲▼◆◇●○✓✕−•’‘“”')
chars = {c for c in chars if ord(c) >= 0x20 and c not in '\u200b\ufeff'}
print('unique chars:', len(chars), '| CJK:', sum(1 for c in chars if ord(c) > 0x2e80))

def make(src, limits, unicodes, features, name):
    opts = subset.Options()
    opts.layout_features = features
    opts.flavor = None
    opts.notdef_outline = True
    opts.name_IDs = [1, 2]
    opts.drop_tables += ['DSIG']
    font = TTFont(os.path.join(SRC, src))
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=unicodes)
    sub.subset(font)
    if limits:
        font = instancer.instantiateVariableFont(font, limits, inplace=True)
    font.flavor = 'woff2'
    buf = io.BytesIO()
    font.save(buf)
    data = buf.getvalue()
    print(f'{name}: {len(data)//1024} KB', '| features:', sorted({f.FeatureTag for f in font['GSUB'].table.FeatureList.FeatureRecord}) if 'GSUB' in font else '-')
    return base64.b64encode(data).decode()

uni = sorted(ord(c) for c in chars)
latin = [u for u in uni if u < 0x2000 or u in (0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2026, 0x2212, 0xd7, 0xf7)]
latin += [ord(c) for c in '→←↑↓▲▼◆◇●○✓✕−•≈≠≤≥']

css = ['/* 由 scripts/build-fonts.py 生成：子集化 + base64 内联。字体均为 SIL OFL。 */']
noto = make('NotoSerifSC.ttf', {'wght': (400, 900)}, uni, ['kern', 'ccmp', 'locl', 'mark', 'mkmk', 'liga'], 'Noto Serif SC')
css.append("@font-face{font-family:'Noto Serif SC';font-style:normal;font-weight:400 900;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');}" % noto)
fr = make('Fraunces.ttf', {'SOFT': 0, 'wght': (400, 900)}, latin, ['*'], 'Fraunces')
css.append("@font-face{font-family:'Fraunces';font-style:normal;font-weight:400 900;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');}" % fr)
jb = make('JetBrainsMono.ttf', {'wght': (400, 700)}, latin, ['*'], 'JetBrains Mono')
css.append("@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400 700;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');}" % jb)
open(os.path.join(ROOT, 'src', 'fonts.css'), 'w', encoding='utf-8').write('\n'.join(css) + '\n')
print('wrote src/fonts.css', os.path.getsize(os.path.join(ROOT, 'src', 'fonts.css')) // 1024, 'KB')

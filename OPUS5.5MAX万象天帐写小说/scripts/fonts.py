"""按本篇用字重做字形子集，写入 src/fonts.css（base64 内嵌）。
依赖：pip install fonttools brotli；先 node scripts/dump.mjs 生成 /tmp/fontsets.json。
字体源文件（放在 FONT_DIR）：
  ZhuqueFangsong-Regular.ttf  https://github.com/TrionesType/zhuque/releases （OFL 1.1）
  MaShanZheng-Regular.ttf     https://github.com/google/fonts/tree/main/ofl/mashanzheng （OFL 1.1）
  NotoSerifSC-VF.ttf          https://github.com/google/fonts/tree/main/ofl/notoserifsc （NotoSerifSC[wght].ttf，OFL 1.1）"""
import json, glob, base64, io, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
FONT_DIR = os.environ.get('FONT_DIR', '/tmp/fonts')
S = json.load(open('/tmp/fontsets.json'))
src = ''.join(open(f, encoding='utf-8').read() for f in glob.glob('src/**/*.ts*', recursive=True) + ['src/index.css', 'index.html'])
comp = ''.join(open(f, encoding='utf-8').read() for f in glob.glob('src/components/*.tsx') + ['src/App.tsx', 'src/index.css'])
asc = ''.join(chr(c) for c in range(32, 127))
cjk = lambda s: {ch for ch in s if ord(ch) > 127}
body = cjk(src) | set(asc) | set('　·—…「」『』（）〔〕')
label = cjk(S['label']) | cjk(comp) | set(asc) | set('·—…「」')
display = cjk(S['display']) | set('0123456789')
hand = cjk(S['hand']) | set('0123456789')
def sub(font, chars):
    o = subset.Options(); o.layout_features = ['*']; o.hinting = False; o.name_IDs = ['*']; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(font); return font
def b64(font):
    font.flavor = 'woff2'; b = io.BytesIO(); font.save(b); return base64.b64encode(b.getvalue()).decode(), len(b.getvalue())
def miss(path, chars):
    cm = TTFont(path, lazy=True).getBestCmap(); return ''.join(sorted(c for c in chars if ord(c) not in cm and c.strip()))
out = []
zq = os.path.join(FONT_DIR, 'ZhuqueFangsong-Regular.ttf'); ms = os.path.join(FONT_DIR, 'MaShanZheng-Regular.ttf'); vf = os.path.join(FONT_DIR, 'NotoSerifSC-VF.ttf')
print('body', len(body), 'missing in Zhuque:', miss(zq, body))
d, n = b64(sub(TTFont(zq), body)); out.append(('WX Body', 400, d)); print(' body', n // 1024, 'KB')
print('hand', len(hand), 'missing in MaShanZheng:', miss(ms, hand))
d, n = b64(sub(TTFont(ms), hand)); out.append(('WX Hand', 400, d)); print(' hand', n // 1024, 'KB')
print('label/display', len(label), len(display), 'missing in Noto:', miss(vf, label | display))
for fam, w, chars in [('WX Label', 600, label), ('WX Display', 900, display)]:
    st = instancer.instantiateVariableFont(sub(TTFont(vf), chars), {'wght': w})
    d, n = b64(st); out.append((fam, w, d)); print(' ', fam, w, n // 1024, 'KB')
css = '/* 字形子集：朱雀仿宋、马善政楷书、思源宋体（Noto Serif SC）；均依 SIL OFL 1.1，许可全文见 public/fonts-license/ */\n'
for fam, w, d in out:
    css += "@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2');font-weight:%d;font-style:normal;font-display:swap;}\n" % (fam, d, w)
open('src/fonts.css', 'w').write(css); print('src/fonts.css', os.path.getsize('src/fonts.css') // 1024, 'KB')

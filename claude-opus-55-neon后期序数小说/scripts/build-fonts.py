# 字体子集化：扫描 src 与 index.html 中实际用到的全部字符，生成 base64 内联的 src/fonts/fonts.css
# 源字体（均为 SIL OFL 1.1，不随项目分发，需下载到 FONT_DIR）：
#   NotoSerifSC[wght].ttf -> NotoSerifSC.ttf  (google/fonts, OFL)
#   LXGWWenKai-Regular.ttf -> WenKai.ttf      (lxgw/LxgwWenKai, OFL)
#   STIXTwoText[wght].ttf -> STIX.ttf         (google/fonts, OFL)
#   STIXTwoMath-Regular.ttf -> STIXMath.ttf   (google/fonts, OFL)
import os, re, glob, base64, io, sys
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer

FONT_DIR = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fonts'
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

alltxt = ''
for f in glob.glob(os.path.join(root, 'src/**/*.ts*'), recursive=True):
    alltxt += open(f, encoding='utf8').read()
alltxt += open(os.path.join(root, 'index.html'), encoding='utf8').read()
alltxt += '▸←→↓·'

chars = set(alltxt)
ascii_ = {chr(i) for i in range(0x20, 0x7f)}
cjk_and_punct = {c for c in chars if 0x2000 <= ord(c) <= 0xFFFF and not (0x2100 <= ord(c) <= 0x22FF)}
song_chars = cjk_and_punct | ascii_ | set('「」『』、。，；：！？（）—–…·《》“”‘’▸')

# 楷体：信里的字 + 附录里的专名与总表「正文对应」
kai = ''
for f in glob.glob(os.path.join(root, 'src/story/*.ts')):
    for line in open(f, encoding='utf8'):
        if line.strip().startswith('|'):
            kai += line
d = open(os.path.join(root, 'src/appendix/data.ts'), encoding='utf8').read()
kai += ''.join(re.findall(r"(?:term|story):\s*'([^']*)'", d))
kai_chars = set(kai) | set('，。：；！？「」、…—（）')

# 数学拉丁/希腊文本（STIX Two Text，可变字重 400-700）
math_text_chars = (
    {c for c in chars if 0x20 <= ord(c) < 0x2000}
    | ascii_
    | set('ωεζηΓφψΩΨαβγδκλμνξπσθχΣΠΔϑ·−–—…′″‘’“”{}()|+=,.:;<>')
)

# 数学符号与黑板粗体/希伯来字母（STIX Two Math，覆盖 ↦ ∈ ∉ ⊆ ∪ ∩ ∧ ∨ ∀ ∃ → ← ↓ ↔ ⊢ ≠ ≤ ≥ × ℚ ℕ ℝ 𝕀 ℵ 等）
math_sym_chars = (
    {
        c
        for c in chars
        if (0x2100 <= ord(c) <= 0x2BFF)
        or (0x1D400 <= ord(c) <= 0x1D7FF)
        or (0x0370 <= ord(c) <= 0x03FF)
        or (0x0590 <= ord(c) <= 0x05FF)
    }
    | set('↦→←↓↔∈∉⊆∪∩∧∨∀∃⊢⊨≺≠≤≥·−×ℚℕℝ𝕀ℵϑ▸')
)


def build(path, text, inst=None):
    f = TTFont(path)
    if inst is not None and 'fvar' in f:
        f = instancer.instantiateVariableFont(f, inst)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    s = subset.Subsetter(opts)
    s.populate(text=''.join(sorted(text)))
    s.subset(f)
    b = io.BytesIO()
    f.flavor = 'woff2'
    f.save(b)
    return b.getvalue()


out = []


def face(fam, data, weight, style='normal'):
    out.append(
        "@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2');font-weight:%s;font-style:%s;font-display:swap;}"
        % (fam, base64.b64encode(data).decode(), weight, style)
    )
    print(f'{fam} {weight}: {len(data) // 1024} KB ({len(data)} B)')


noto = os.path.join(FONT_DIR, 'NotoSerifSC.ttf')
face('Song', build(noto, song_chars, {'wght': 400}), 400)
face('Song', build(noto, song_chars, {'wght': 600}), 600)
face('Kai', build(os.path.join(FONT_DIR, 'WenKai.ttf'), kai_chars), 400)
face('MathSerif', build(os.path.join(FONT_DIR, 'STIX.ttf'), math_text_chars, None), '400 700')
face('MathSym', build(os.path.join(FONT_DIR, 'STIXMath.ttf'), math_sym_chars, None), '400')

open(os.path.join(root, 'src/fonts/fonts.css'), 'w', encoding='utf8').write('\n'.join(out) + '\n')
print(
    'Counts -> song:',
    len(song_chars),
    'kai:',
    len(kai_chars),
    'math_text:',
    len(math_text_chars),
    'math_sym:',
    len(math_sym_chars),
)

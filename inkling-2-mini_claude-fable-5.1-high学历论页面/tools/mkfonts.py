# 字体子集 + base64 内嵌生成脚本
import re, glob, base64, pathlib, subprocess
from fontTools.ttLib import TTFont
text = ''
for f in glob.glob('src/**/*.ts*', recursive=True) + ['index.html']:
    text += open(f, encoding='utf-8').read()
chars = set(text)
chars |= set(''.join(chr(c) for c in range(32,127)))
chars |= set('“”‘’…—–·、。，；：？！（）《》「」『』【】〔〕％×÷≠→←↑↓↔■□▪◆◇○●△▲★☆※§¶°±≈≤≥∞′″‰€£¥￥①②③④⑤⑥⑦⑧⑨⑩')
chars = ''.join(sorted(c for c in chars if (not c.isspace()) or c == ' '))
pathlib.Path('work/chars.txt').write_text(chars, encoding='utf-8')
print('subset chars:', len(chars))
for w in ['400','700']:
    subprocess.run(['pyftsubset', f'work/noto-{w}-full.woff2', f'--output-file=work/noto-{w}.woff2',
                    '--text-file=work/chars.txt', '--flavor=woff2',
                    '--layout-features=kern,liga,clig,calt,ccmp,palt', '--no-hinting'], check=True)
    cmap = TTFont(f'work/noto-{w}.woff2').getBestCmap()
    missing = [c for c in chars if ord(c) not in cmap and not c.isspace()]
    print(w, 'glyphs', len(cmap), 'size', pathlib.Path(f'work/noto-{w}.woff2').stat().st_size//1024, 'KB', 'missing:', ''.join(missing))
b400 = base64.b64encode(pathlib.Path('work/noto-400.woff2').read_bytes()).decode()
b700 = base64.b64encode(pathlib.Path('work/noto-700.woff2').read_bytes()).decode()
css = f'''/* Noto Serif SC（Adobe/Google，SIL OFL 1.1）— 仅含本页用到的字形，400/700 两种字重，base64 内嵌。 */
@font-face {{
  font-family: "Noto Serif SC";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url("data:font/woff2;base64,{b400}") format("woff2");
}}
@font-face {{
  font-family: "Noto Serif SC";
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url("data:font/woff2;base64,{b700}") format("woff2");
}}
'''
pathlib.Path('src/fonts.css').write_text(css)
print('fonts.css', len(css)//1024, 'KB')

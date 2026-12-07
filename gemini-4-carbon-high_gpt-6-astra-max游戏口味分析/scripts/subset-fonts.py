"""Optional asset task: download OFL fonts and embed exact character subsets.

The committed CSS already contains the fonts. Normal npm builds do not need
Python, network access, or this script.
"""
import base64
import pathlib
import sys
import tempfile
import urllib.request
from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parents[1]
FONT_DIR = ROOT / 'public' / 'fonts'
FONT_DIR.mkdir(parents=True, exist_ok=True)
characters = set(chr(code) for code in range(32, 127))
for path in list((ROOT / 'src').rglob('*.tsx')) + list((ROOT / 'src').rglob('*.ts')) + [ROOT / 'index.html', ROOT / 'src/styles/portrait.css']:
    characters.update(path.read_text(encoding='utf-8'))
characters.update('…·“”‘’一二三四五六七八九十')
characters = {char for char in characters if ord(char) >= 32}
faces = [('Sans', 'Regular', 400), ('Sans', 'Medium', 500), ('Sans', 'Bold', 700), ('Serif', 'Regular', 400), ('Serif', 'Bold', 700)]
css = ['/* SIL OFL 1.1. Exact character subsets; real 400/500/700 weights. */']
with tempfile.TemporaryDirectory(prefix='portrait-fonts-') as temporary:
    cache = pathlib.Path(temporary)
    text_path = cache / 'characters.txt'
    text_path.write_text(''.join(sorted(characters)), encoding='utf-8')
    for family, style, weight in faces:
        name = f'Noto{family}CJKsc-{style}.otf'
        source = pathlib.Path(sys.argv[1]) / name if len(sys.argv) > 1 else cache / name
        if not source.exists():
            source = cache / name
            urllib.request.urlretrieve(f'https://raw.githubusercontent.com/notofonts/noto-cjk/main/{family}/OTF/SimplifiedChinese/{name}', source)
        output = FONT_DIR / f'ObsNoto{family}SC-{weight}.woff2'
        subset.main([str(source), f'--output-file={output}', f'--text-file={text_path}', '--flavor=woff2', '--no-hinting', '--layout-features=kern,liga'])
        encoded = base64.b64encode(output.read_bytes()).decode('ascii')
        css.append(f"@font-face {{ font-family: 'ObsNoto{family}SC'; font-weight: {weight}; font-style: normal; font-display: swap; src: url('data:font/woff2;base64,{encoded}') format('woff2'); }}")
        print(output.name, output.stat().st_size)
(ROOT / 'src/styles/fonts.css').write_text('\n'.join(css) + '\n', encoding='utf-8')
print(f'Embedded {len(faces)} real weights, {len(characters)} unique characters.')
"""Build local, used-character-only variable fonts. Run after text changes.
Requires: pip install fonttools brotli
Fonts: Noto Serif SC / Noto Sans SC, SIL Open Font License 1.1.
"""
from pathlib import Path
from io import BytesIO
import base64
import re
from fontTools.ttLib import TTFont
from fontTools import subset

root = Path(__file__).resolve().parent.parent
text = '\n'.join(p.read_text() for p in (root / 'src').rglob('*') if p.suffix in {'.ts', '.tsx', '.css'} and p.name != 'fonts.css')
text += (root / 'index.html').read_text()
chars = {ord(c) for c in text if not c.isspace()}
chars.update(range(32, 127))
css = ['/* Local, used-character subsets. Noto fonts: SIL OFL 1.1. */']
for package, family in [('noto-serif-sc', 'Archive Serif'), ('noto-sans-sc', 'Archive Sans')]:
    count = 0
    assigned = set()
    for path in sorted((root / 'node_modules' / '@fontsource-variable' / package / 'files').glob('*-wght-normal.woff2')):
        font = TTFont(path)
        cmap = font.getBestCmap() or {}
        used = sorted(chars.intersection(cmap) - assigned)
        if not used:
            continue
        assigned.update(used)
        options = subset.Options()
        options.layout_features = ['kern', 'liga']
        options.name_IDs = [1, 2, 4, 6]
        options.notdef_glyph = True
        sub = subset.Subsetter(options=options)
        sub.populate(unicodes=used)
        sub.subset(font)
        font.flavor = 'woff2'
        buffer = BytesIO()
        font.save(buffer)
        encoded = base64.b64encode(buffer.getvalue()).decode()
        ranges = []
        start = prev = used[0]
        for code in used[1:]:
            if code == prev + 1:
                prev = code
            else:
                ranges.append(f'U+{start:X}' if start == prev else f'U+{start:X}-{prev:X}')
                start = prev = code
        ranges.append(f'U+{start:X}' if start == prev else f'U+{start:X}-{prev:X}')
        css.append(f'@font-face{{font-family:"{family}";font-style:normal;font-weight:200 900;font-display:swap;src:url(data:font/woff2;base64,{encoded}) format("woff2");unicode-range:{",".join(ranges)};}}')
        count += len(used)
    print(f'{family}: {count} characters, {len(css)} font faces so far')
(root / 'src' / 'fonts.css').write_text('\n'.join(css) + '\n')
print(f'Wrote {len((root / "src" / "fonts.css").read_bytes()) / 1024:.0f} KB of inline variable fonts.')

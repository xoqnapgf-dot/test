"""Optional asset refresh; the checked-in inline outputs need no Python at build time.
Run from the project root with fonttools + brotli and downloaded OFL source fonts.
The original public assets and the inline copies are kept together deliberately.
"""
from pathlib import Path
import base64
from fontTools import subset
from fontTools.ttLib import TTFont

text = ''.join(p.read_text() for p in Path('src').glob('*.tsx'))
text += ''.join(p.read_text() for p in Path('src').glob('*.ts') if p.name != 'media.ts')
text += ''.join(chr(c) for c in range(32, 383)) + '²³⁴⁵⁶⁷⁸⁹×÷μ≈→←∞⌘–—·…、，。；：！《》【】（）'
chars = set(text)
css = '/* Local OFL-licensed font subsets. Originals are in ./fonts in the built package. */\n'
for name, family, source, usechars in [('nexus-latin', 'Lab Inter', 'inter', {chr(i) for i in range(32, 512)} | set('–—→≈×∞')), ('nexus-cjk', 'Lab Sans', 'noto', chars)]:
    f = TTFont(f'.research/{source}.ttf')
    opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = ['kern', 'liga', 'locl']
    sub = subset.Subsetter(options=opt); sub.populate(text=''.join(usechars)); sub.subset(f); f.flavor = 'woff2'
    path = Path('public/fonts', name+'.woff2'); f.save(path)
    data = base64.b64encode(path.read_bytes()).decode()
    css += f"@font-face{{font-family:'{family}';src:url(data:font/woff2;base64,{data}) format('woff2');font-style:normal;font-weight:100 900;font-display:swap;}}\n"
    print(path, path.stat().st_size, 'bytes')
Path('src/fonts.css').write_text(css)
img = Path('public/images/genesis-neural-core.jpg')
assert img.read_bytes()[:2] == bytes([255, 216]), 'Source must be a real JPEG'
Path('src/media.ts').write_text('// Inline mirror of ./images/genesis-neural-core.jpg (original retained in public).\nexport const heroSrc = "data:image/jpeg;base64,'+base64.b64encode(img.read_bytes()).decode()+'";\n')
print('Inline fonts and JPEG ready; glyph coverage:', len(chars))

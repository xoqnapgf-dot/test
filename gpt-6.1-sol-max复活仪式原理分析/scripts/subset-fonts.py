"""Optional preparation tool; normal builds use the included WOFF2 files."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

content = ''.join(p.read_text() for p in Path('src').rglob('*') if p.suffix in ['.tsx', '.ts'] and 'generated' not in p.parts)
characters = ''.join(sorted(set(content + ''.join(chr(c) for c in range(32, 383)))))

for family in ['serif', 'sans']:
    source = Path(f'.font-source/noto-{family}-sc.ttf')
    font = TTFont(source)
    font = instantiateVariableFont(font, {'wght': (400, 400, 600)}, inplace=True)
    options = subset.Options()
    options.flavor = 'woff2'
    options.name_IDs = ['*']
    options.name_legacy = True
    options.name_languages = ['*']
    tool = subset.Subsetter(options=options)
    tool.populate(text=characters)
    tool.subset(font)
    font.flavor = 'woff2'
    target = Path(f'public/fonts/aftermind-{family}.woff2')
    font.save(target)
    print(target, target.stat().st_size, 'bytes')
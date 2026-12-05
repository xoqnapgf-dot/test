from pathlib import Path
from fontTools import subset


characters = set('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?/—–·%+−→←↑↓《》“”‘’（）「」【】〇年月日星期一二三四五六七八九十零〇∞')
for folder in ['src', 'source']:
    for pattern in ['*.tsx', '*.ts', '*.json', '*.txt']:
        for file in Path(folder).glob(pattern):
            characters.update(file.read_text(encoding='utf-8'))
text = ''.join(sorted(characters))
Path('public/fonts').mkdir(parents=True, exist_ok=True)
for name in ['NotoSerifSC', 'NotoSansSC', 'CormorantGaramond']:
    options = subset.Options()
    options.flavor = 'woff2'
    options.desubroutinize = True
    options.layout_features = ['*']
    font = subset.load_font(f'source/fonts/{name}.ttf', options)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text=text if name != 'CormorantGaramond' else ''.join(c for c in text if ord(c) < 0x3000))
    subsetter.subset(font)
    output = Path(f'public/fonts/{name}.woff2')
    subset.save_font(font, str(output), options)
    print(f'{output}: {output.stat().st_size:,} bytes')
print(f'Embedded character set: {len(characters)} characters')

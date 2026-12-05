from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
from fontTools import subset
import json
import base64
import hashlib

ROOT = Path('.')
PUBLIC = ROOT / 'public'
DATA = ROOT / 'src' / 'data'
DATA.mkdir(parents=True, exist_ok=True)
source = (PUBLIC / 'content' / 'original.txt').read_bytes()
assert hashlib.sha256(source).hexdigest() == '83959963af3635f8848dd61835b2497905048641fdd34ca193a9cd9375b793c6'
(DATA / 'original.txt').write_bytes(source)

# Include every source and interface character in the local variable-font subset.
ui = ''.join(p.read_text() for p in (ROOT / 'src').rglob('*') if p.suffix in ('.tsx', '.ts', '.css'))
characters = source.decode('utf-8') + ui + ''.join(chr(n) for n in range(32, 127))
for original, output, text in [
    ('noto-serif-sc-source.ttf', 'archive-serif.woff2', characters),
    ('noto-sans-sc-source.ttf', 'archive-sans.woff2', characters),
    ('cinzel-source.ttf', 'archive-roman.woff2', ''.join(chr(n) for n in range(32, 256))),
]:
    options = subset.Options()
    options.flavor = 'woff2'
    options.recalc_timestamp = False
    font = subset.load_font(str(PUBLIC / 'fonts' / original), options)
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    subset.save_font(font, str(PUBLIC / 'fonts' / output), options)

assets = {}
names = ['threshold-night', 'threshold-day', 'genesis', 'dimensions', 'recursion', 'dream', 'divinity', 'narrative', 'abyss', 'eternity']
for name in names:
    path = PUBLIC / 'images' / f'{name}.jpg'
    assert path.is_file(), f'Missing image: {path}'
    assert Image.open(path).format == 'JPEG', f'Expected real JPEG: {path}'
    assets[f'./images/{name}.jpg'] = 'data:image/jpeg;base64,' + base64.b64encode(path.read_bytes()).decode('ascii')

for name in ['archive-serif', 'archive-sans', 'archive-roman']:
    path = PUBLIC / 'fonts' / f'{name}.woff2'
    assets[f'./fonts/{name}.woff2'] = 'data:font/woff2;base64,' + base64.b64encode(path.read_bytes()).decode('ascii')

(DATA / 'embedded-assets.json').write_text(json.dumps(assets, separators=(',', ':')))

contact = Image.new('RGB', (1600, 1120), '#141119')
draw = ImageDraw.Draw(contact)
for index, name in enumerate(names):
    x, y = (index % 4) * 400, (index // 4) * 370
    image = ImageOps.fit(Image.open(PUBLIC / 'images' / f'{name}.jpg'), (388, 328))
    contact.paste(image, (x + 6, y + 6))
    draw.text((x + 12, y + 344), name, fill='#dac8a4')
Path('artifacts').mkdir(exist_ok=True)
contact.save('artifacts/art-contact-sheet.jpg', quality=90)
print('Preserved source characters:', len(source.decode('utf-8')))
print('Embedded images:', len(names))
print('Embedded asset bytes:', (DATA / 'embedded-assets.json').stat().st_size)
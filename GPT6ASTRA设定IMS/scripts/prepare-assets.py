from pathlib import Path
import shutil

from PIL import Image, ImageOps
from fontTools import subset
from fontTools.ttLib import TTFont


root = Path('.')
fonts = root / 'public/fonts'
fonts.mkdir(parents=True, exist_ok=True)

for name in ('forest', 'interior'):
    image = Image.open(root / f'public/images/{name}-original.jpg').convert('RGB')
    if name == 'interior':
        image = ImageOps.fit(image, (1440, 760), Image.Resampling.LANCZOS, centering=(0.5, 0.52))
    image.save(root / f'public/images/{name}.webp', 'WEBP', quality=88, method=6)

font_packages = [
    ('@fontsource-variable/manrope', '*latin-wght-normal.woff2', 'manrope.woff2', 'MANROPE-LICENSE.txt'),
    ('@fontsource/ibm-plex-mono', '*latin-400-normal.woff2', 'ibm-plex-mono.woff2', 'IBM-LICENSE.txt'),
]
for package, pattern, target, license_name in font_packages:
    directory = root / 'node_modules' / package
    matches = list((directory / 'files').glob(pattern))
    if not matches:
        raise RuntimeError(f'Font file missing: {package} / {pattern}')
    shutil.copyfile(matches[0], fonts / target)
    license_path = directory / 'LICENSE'
    if license_path.exists():
        shutil.copyfile(license_path, fonts / license_name)

text = ''.join(path.read_text(encoding='utf-8') for path in (root / 'src').glob('*') if path.suffix in {'.ts', '.tsx', '.css'})
text += (root / 'index.html').read_text(encoding='utf-8')
text += ''.join(chr(code) for code in range(32, 127))
text += '…⌘↑↓←→·：。，“”「」【】（）'

options = subset.Options()
options.flavor = 'woff2'
options.layout_features = ['*']
options.name_IDs = ['*']
options.name_languages = ['*']
font = TTFont(root / '.work/NotoSansSC.ttf')
subsetter = subset.Subsetter(options=options)
subsetter.populate(text=text)
subsetter.subset(font)
font.flavor = 'woff2'
font.save(fonts / 'noto-sans-sc.woff2')

for path in sorted((root / 'public').rglob('*')):
    if path.is_file() and path.suffix in {'.webp', '.woff2'}:
        print(f'{path}: {path.stat().st_size / 1024:.1f} KiB')
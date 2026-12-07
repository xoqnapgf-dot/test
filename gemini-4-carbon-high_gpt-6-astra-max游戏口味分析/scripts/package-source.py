"""Create a portable source-only ZIP, excluding build output and test images."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
destination = root / 'release' / 'haowan-portrait-source.zip'
destination.parent.mkdir(exist_ok=True)
directories = ['src', 'public', 'research', 'scripts']
files = ['package.json', 'package-lock.json', 'index.html', 'tsconfig.json',
         'vite.config.ts', 'vite.portrait.config.ts', 'README.md',
         'VALIDATION.md', 'FACT_LEDGER.md', '.gitignore']
with ZipFile(destination, 'w', ZIP_DEFLATED, compresslevel=9) as archive:
    for name in files:
        archive.write(root / name, 'haowan-portrait/' + name)
    for name in directories:
        for file in sorted((root / name).rglob('*')):
            if file.is_file() and '__pycache__' not in file.parts:
                archive.write(file, 'haowan-portrait/' + file.relative_to(root).as_posix())
print(destination.relative_to(root), destination.stat().st_size, 'bytes')
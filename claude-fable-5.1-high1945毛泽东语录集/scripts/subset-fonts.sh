#!/usr/bin/env bash
# Subsets the three fonts to the characters actually used by the site (content + UI),
# producing small woff2 files in public/fonts/. Requires: pip install fonttools brotli
set -e
cd "$(dirname "$0")/.."
mkdir -p public/fonts
python3 - <<'EOF'
import glob, re
chars = set()
for f in glob.glob('src/**/*.ts', recursive=True) + glob.glob('src/**/*.tsx', recursive=True) + ['index.html']:
    try:
        chars.update(open(f, encoding='utf-8').read())
    except FileNotFoundError:
        pass
# always include ASCII, digits, common punctuation and a few symbols
for c in range(0x20, 0x7f): chars.add(chr(c))
chars.update('，。、；：？！“”‘’（）《》〈〉【】—…·～「」『』 　○●◆◇■□▲△→←↑↓×÷°′″‰§¶†‡•‥‧﹏﹋﹌≈≠≤≥∞√∑∏∫∂∆∇∈∉∋∪∩⊂⊃⊆⊇∅∧∨¬∀∃∴∵≡≢±')
chars.update('一二三四五六七八九十百千万零〇壹贰叁肆伍陆柒捌玖拾')
text = ''.join(sorted(c for c in chars if not c.isspace() or c == ' '))
open('/tmp/subset-chars.txt', 'w', encoding='utf-8').write(text)
print('unique chars:', len(text))
EOF
for pair in "SourceHanSerifCN-Regular.otf:serif-regular" "SourceHanSerifCN-Bold.otf:serif-bold" "LXGWWenKai-Regular.ttf:wenkai"; do
  src="${pair%%:*}"; out="${pair##*:}"
  pyftsubset "/tmp/fonts/$src" --text-file=/tmp/subset-chars.txt --flavor=woff2 \
    --layout-features='kern,liga,palt,vert,vrt2,vhal,vpal' --no-hinting --desubroutinize \
    --output-file="public/fonts/$out.woff2"
done
ls -la public/fonts

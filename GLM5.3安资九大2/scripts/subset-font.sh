#!/usr/bin/env bash
# 用全文与界面文字做思源宋体（可变字重 200–900）的子集，并以 base64 写进 src/font-face.css。
# 需要：pip install fonttools brotli；字体文件来自 google/fonts 仓库 ofl/notoserifsc/NotoSerifSC[wght].ttf
set -e
FONT="${1:-/tmp/font/NotoSerifSC-VF.ttf}"
cat src/content/sec*.txt src/components/*.tsx src/components/figures/*.tsx src/content/sections.ts index.html src/App.tsx > /tmp/font-text.txt
printf '\u0020-\u007E\u00B7\u2013\u2014\u2018\u2019\u201C\u201D\u2026\u2190-\u2199\u2715\u3000-\u303F\uFF00-\uFFEF' >> /tmp/font-text.txt
pyftsubset "$FONT" --text-file=/tmp/font-text.txt --flavor=woff2 --output-file=/tmp/collar-serif.woff2 \
  --layout-features='kern,liga,palt,locl' --no-hinting --notdef-outline --name-IDs='1,2,3,4,6' >/dev/null 2>&1 || pyftsubset "$FONT" --text-file=/tmp/font-text.txt --flavor=woff2 --output-file=/tmp/collar-serif.woff2 --layout-features='kern,liga,palt,locl' --no-hinting --name-IDs='1,2,3,4,6'
B64=$(base64 -w0 /tmp/collar-serif.woff2)
printf '@font-face{font-family:"Collar Serif";font-style:normal;font-weight:200 900;font-display:swap;src:url(data:font/woff2;base64,%s) format("woff2");}\n' "$B64" > src/font-face.css
ls -la /tmp/collar-serif.woff2 src/font-face.css

#!/usr/bin/env bash
# 每个版块第 2 小节（梗）各一帧的接触表：bash tools/contact-sheet.sh
T="2.5"; for i in $(seq 0 19); do T="$T $(node -e "console.log(5+$i*6+3)")"; done
node tools/shot.mjs shots/contact.jpg $T 131 136

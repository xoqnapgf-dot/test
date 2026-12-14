"""Make the full-size transparent downloads from the same stencils as the PV."""

from pathlib import Path
from shutil import which
from subprocess import run

import cv2 as cv
import numpy as np
from PIL import Image


out = Path('public/downloads')
out.mkdir(parents=True, exist_ok=True)
size = (3200, 2112)


def stencil(name, w, h):
    mask = Image.open(f'src/plates/{name}.webp').convert('L')
    mask = mask.resize((w, h), Image.Resampling.LANCZOS)
    return mask.point(lambda c: (c - 17) * 1.15)


def ink(mask, color):
    image = Image.new('RGBA', mask.size, color)
    image.putalpha(mask)
    return image


face = Image.new('L', size)
for i, name in enumerate(['wu', 'fa', 'wu_2', 'tian']):
    block = stencil(name, 1000, 1100)
    pos = (68 + i * 688, 461 - i * 37)
    face.paste(255, (pos[0], pos[1], pos[0]+1000, pos[1]+1100), block)
title = ink(face, '#faf5eb')
title.crop((0, 333, 3200, 1653)).save(out / 'lawless-type.png', optimize=True)

mark = Image.new('L', size)
mark.paste(stencil('mark', 2100, 2100), (550, 6))
printed = ink(mark, '#f31a0e')
trap = cv.GaussianBlur(cv.dilate(np.asarray(face), np.ones((19, 19), np.uint8)), (41, 41), 8)
shadow = ink(Image.fromarray(trap).point(lambda c: c * .91), '#0a0908')
printed.alpha_composite(shadow, (6, 12))
printed.alpha_composite(title)
printed.save(out / 'lawless-logo.png', optimize=True)

if which('pngquant'):
    for name in ['lawless-type.png', 'lawless-logo.png']:
        run(['pngquant', '--speed', '3', '--ext', '.png', '-f', str(out / name)], check=True)
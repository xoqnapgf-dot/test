"""Render the complete lettering, symbol and brush time atlas."""

import numpy as np
from PIL import Image
from brush import Paper, ART
from letters import wu, fa, wu_2, tian
from sigil import p as sigil


# The main strokes and the satellite flicks are painted concurrently.
times = [
    [(0, .2), (.16, .43), (.38, .71), (.66, .83), (.79, 1), (.38, .72), (.16, .41)],
    [(0, .1), (.08, .17), (.15, .23), (.22, .32), (.26, .4), (.37, .53),
     (.49, .64), (.62, .76), (.74, .86), (.82, 1)],
    [(0, .2), (.16, .43), (.38, .71), (.66, .83), (.79, 1), (.16, .42)],
    [(0, .25), (.2, .45), (.42, .73), (.68, 1), (.76, .99), (0, .25)],
]
atlas = np.zeros((512, 1024), np.uint8)
for i, (draw, seed) in enumerate(zip([wu, fa, wu_2, tian], [1144, 231, 627, 425])):
    paper = Paper(640, 640, 3, seed, 120, 120)
    draw(paper)
    paper.distress(.84)
    paper.save(ART / (draw.__name__ + '.webp'), 2 / 3)
    x, y = i % 2 * 256, i // 2 * 256
    atlas[y:y+256, x:x+256] = paper.timing(times[i], 256)

atlas[:, 512:] = sigil.timing([
    (0, .44), (.1, .24), (.21, .3), (.23, .39), (.23, .12), (.38, .47),
    (.37, .61), (.38, .51), (.59, .84), (.59, .72), (.81, 1), (.81, .96),
    (.38, .51), (.71, .83), (.71, .84), (.5, .61)
], 512)
Image.fromarray(atlas).save(ART / 'timing.webp', quality=94)
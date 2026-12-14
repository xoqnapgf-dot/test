"""The two background printing plates: torn black paper and thrown red ink."""

import cv2 as cv
import numpy as np
from brush import ART, Paper


W, H = 2400, 1500
p = Paper(W, H, 1, 72553)
r, n = p.rng, p.noise
y, x = np.indices((H, W), np.float32)


def sat(a):
    return np.clip(a, 0, 1)


def bump(a, spread):
    return np.exp(-np.abs(a) / spread)


def spot(s, t, width, height):
    return np.exp(-((x-s)/width)**2 - ((y-t)/height)**2)


cloud = n(268) * .56 + n(97) * .41 + n(53) * .24 + n(27) * .14 + n(14) * .09
tooth = n(1.1) * .78 + n(2.7) * .37 + n(6) * .28 + n(14) * .27 + n(34) * .32
chips = n(2) * .54 + n(11) * .36 + n(32) * .22 + n(73) * .23
fibers = n(1, 22) * .4 + n(3, 26) * .3 + n(3, 1) * .33
page = 14 + cloud * 6 + tooth * 5 + fibers * 2 + 8 * chips

# An old screen, partially exposed through the ink.
screen = (np.cos(.95 * x - .37 * y) + np.cos(.37 * x + .95 * y))
edge = (spot(256, 467, 525, 257) + spot(2189, 164, 407, 229) +
        spot(1974, 1180, 471, 238) + spot(252, 1198, 298, 259))
page += sat(screen + chips * .74 + cloud * .95 - 1.43) * edge * 51
page += (sat(chips + .4 * tooth - .25) * 17 + 24) * edge


def tear(x0, y0, slope, length, value, grain):
    dist = y - y0 + (x - x0) * slope
    d = (dist + n(155) * 17 + n(62) * 8 + n(27) * 5 + n(7) * 2.6 + tooth * 1.8) * grain
    m = bump(x - x0, length) * sat(1.1 + .51 * cloud + .4 * chips)
    light = bump(d - 5, 5) * .74 + bump(d - 15, 50) * .26 + bump(d - 1, 1.6)
    dark = bump(d + 5, 11) * -.3 + bump(d + 15, 50) * -.18
    page[:] += np.where(d >= 0, light, dark) * value * m * (.87 + .27 * tooth)


tear(30, 530, .71, 459, 85, 1)
tear(302, 54, .32, 385, 52, -1)
tear(2183, 131, -.37, 324, 97, -1)
tear(2332, 890, .47, 486, 129, -1)
tear(1853, 1423, .82, 536, 62, -1)
tear(193, 1391, -.61, 341, 120, 1)
tear(16, 966, -.85, 239, 61, -1)

# Fine folds, scraped-off emulsion, and isolated exposed fibers.
for a, b, slope, extent, power in [(164, 354, .89, 342, 31), (597, 146, -.09, 256, 47),
                                     (1767, 1235, -.66, 515, 35), (1367, 400, -.47, 295, 21),
                                     (2042, 934, 1.4, 264, 40), (462, 1092, -1.6, 213, 41)]:
    d = x - a + (y - b) * slope + .56 * tooth + cloud * 2
    page += (bump(d, 2) + .25 * bump(d, 17) - .38 * bump(d - 6, 4)) * power * bump(y-b, extent)

scars = p.mask
for _ in range(1300):
    length = r.exponential(47 if r.random() < .29 else 6)
    center = r.random(2) * [W, H]
    angle = r.normal(-.53, .12) if r.random() < .52 else r.uniform(0., np.pi)
    end = center + length * np.array([np.cos(angle), np.sin(angle)])
    line = np.linspace(center, end, int(length / 8 + 3)) + r.normal(0, .65, (int(length / 8 + 3), 2))
    cv.polylines(scars, [np.int32(line)], False, int(r.uniform(30, 247)), 1, cv.LINE_AA)
for _ in range(44):
    p.flicks(r.uniform(0, W), r.uniform(0, H), 192, -143, r.uniform(40, 240),
             r.uniform(1, 4), r.integers(20, 160), int(r.uniform(35, 249)))
page += scars.astype(np.float32) * sat(.4 + tooth * .48 + cloud * .13) * (.7 + .5 * edge)
page += sat((chips + tooth * .3 + cloud * .46 - 1.26) * 2.1) * 97 * edge
p.mask[:] = np.clip(page, 0, 255)
p.save(ART / 'ground.webp', quality=81)

s = Paper(W, H, 1, 7332)
for args in [
    (225, 952, -221, 113, 168, 6, 375), (549, 562, -561, -119, 142, 6, 326),
    (93, 1075, 187, -136, 89, 11, 483), (1667, 662, 468, -473, 211, 5, 337),
    (2100, 401, 234, -225, 185, 6, 435), (2289, 304, 172, -140, 97, 13, 317),
    (1545, 974, 724, 317, 124, 5, 194), (2010, 945, 321, 135, 164, 4, 185),
    (723, 816, -351, 367, 146, 5, 247), (1054, 535, -281, -468, 147, 4, 87)]:
    s.flicks(*args, level=int(r.uniform(153, 255)))

for coords in [
    [(-120, 1202, 45), (117, 1060, 23), (319, 911, 8), (577, 761, 0)],
    [(-120, 1132, 4), (74, 1061, 16), (394, 877, 1)],
    [(1739, 703, 0), (2088, 465, 8), (2183, 395, 15), (2577, 93, 39)],
    [(1917, 568, 0), (2271, 392, 20), (2499, 287, 31)],
    [(1142, 851, 5), (1625, 706, 26), (2175, 498, 1)],
    [(149, 930, 0), (528, 782, 12), (993, 567, 17), (1239, 474, 0)]
]:
    s.brush(coords, dry=2.03, level=int(s.rng.uniform(140, 255)))
s.distress(1.1, 1.25)
s.save(ART / 'spatter.webp', quality=85)

# Punctuate the second bar change with a single broad swath of pigment.
stroke = Paper(2280, 840, 1, 45732)
stroke.brush([(34, 512, 0), (273, 482, 154), (554, 439, 203), (1131, 436, 172),
              (1440, 448, 191), (1946, 341, 163), (2190, 313, 4)],
             skew=(1.34, -.61), dry=1.6, fray=(2, 1.3))
stroke.brush([(0, 577, 0), (434, 603, 47), (1235, 581, 42), (2168, 526, 0)], dry=2.04)
stroke.brush([(91, 338, 0), (541, 265, 49), (1271, 244, 13), (2024, 146, 0)], dry=2.12)
stroke.brush([(562, 674, 3), (1308, 589, 14), (2138, 444, 1)], dry=2.52)
for _ in range(36):
    stroke.flicks(r.uniform(138, 2204), r.choice([215, 570]), r.uniform(-287, 287), r.uniform(-49, 49),
                  r.uniform(22, 65), r.uniform(3, 8), r.integers(24, 84))
stroke.distress(2.7, 1.56)
stroke.save(ART / 'slash.webp', resize=.8, quality=85)
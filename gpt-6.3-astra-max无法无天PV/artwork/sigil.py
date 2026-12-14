"""The slashed A is deliberately off-center, with a double-painted open ring."""

from math import cos, sin, radians
import cv2 as cv
import numpy as np
from PIL import Image
from brush import ART, Paper


p = Paper(1240, 1240, 2, 117, 620, 620)
b = p.brush


def arc(start, step, radii):
    points = []
    for i, (radius, pressure) in enumerate(radii):
        t = radians(start + step * i)
        points.append((radius * 1.03 * cos(t), radius * sin(t), pressure))
    return points


b(arc(-54, -15, [
    (368, 9), (373, 26), (374, 33), (370, 31), (366, 26), (359, 35),
    (361, 32), (365, 35), (370, 34), (371, 40), (375, 42), (377, 32),
    (365, 30), (357, 28), (353, 27), (364, 29), (373, 28), (372, 29),
    (357, 35), (354, 26), (358, 30), (365, 38), (378, 39), (385, 28),
    (387, 20), (381, 18), (364, 9), (351, 4), (337, 0),
]), skew=-.36, dry=1.29, spread=1.23)
b(arc(-168, 15, [
    (363, 0), (371, 5), (375, 11), (395, 13), (405, 13), (415, 9), (420, 1),
]), dry=1.25)
b(arc(133, -15, [
    (358, 0), (360, 11), (380, 23), (395, 16), (399, 6), (408, 4), (405, 0),
]), dry=1.48)
b(arc(81, -15, [
    (342, 0), (347, 5), (333, 13), (331, 15), (336, 7), (359, 11), (391, 7),
    (418, 0),
]), dry=1.5)
b(arc(49, 16, [
    (385, 0), (392, 7), (410, 9), (426, 5), (423, 6), (404, 4), (393, 2),
    (379, 0),
]), dry=1.21)
b(arc(-11, -15, [
    (383, 0), (404, 2), (411, 4), (414, 9), (423, 6), (419, 1), (394, 0),
]), dry=1.37)

b([(-435, 462, 0), (-349, 341, 20), (-290, 269, 43), (-182, 96, 46),
   (-89, -95, 42), (35, -327, 40), (92, -447, 28), (139, -545, 0)],
  skew=(-.32, .26), dry=1.11)
b([(-384, 480, 0), (-323, 355, 21), (-233, 194, 16), (-148, 17, 0)], dry=1.46)
b([(38, -461, 0), (62, -404, 32), (99, -273, 36), (163, -18, 53),
   (235, 214, 43), (312, 418, 24), (357, 506, 0)], skew=(.17, -.5), dry=1.07)
b([(91, -390, 0), (127, -281, 14), (175, -94, 13), (259, 102, 0)], dry=1.23)
b([(-562, 203, 0), (-384, 144, 17), (-220, 96, 37), (52, 17, 42),
   (353, -78, 30), (513, -138, 14), (606, -165, 0)], skew=(.5, .15), dry=1.26)
b([(-420, 224, 0), (-192, 142, 14), (188, -1, 0)], dry=1.4)
b([(-449, 440, 1), (-371, 321, 10), (-205, 91, 0)], dry=1.54)
b([(264, 165, 0), (315, 327, 7), (320, 394, 0)], dry=1.5)
b([(239, 226, 0), (254, 349, 11), (308, 475, 0)], dry=1.5)
b([(-125, -122, 0), (-28, -271, 9), (101, -512, 0)], dry=1.33)

for i in range(0, 360, 12):
    a = radians(i)
    dist = p.rng.uniform(345, 401)
    p.flicks(dist * cos(a), dist * sin(a), 92 * sin(a), -92 * cos(a),
             p.rng.uniform(18, 46), p.rng.uniform(1.4, 5), p.rng.integers(8, 52))
for config in [(-285, 285, -99, 128), (-296, 283, -155, 30), (304, 362, 70, 125),
               (73, -417, 72, -80), (-379, 156, -105, 72), (359, -75, 113, -92)]:
    p.flicks(*config, 52, 5, 89)

p.distress(1.25, 1.25)
p.save(ART / 'mark.webp', .75)

# Reinforce the small-size lockup so thin bristles still read at 32 pixels.
thumb = cv.resize(p.mask, (312, 312), interpolation=cv.INTER_AREA)
thumb = cv.dilate(thumb, cv.getStructuringElement(cv.MORPH_ELLIPSE, (5, 5)))
badge = Image.new('RGBA', (312, 312), (255, 38, 24, 255))
badge.putalpha(Image.fromarray(np.clip(thumb * 1.29 - 72, 0, 255).astype('uint8')))
badge.resize((156, 156), Image.Resampling.LANCZOS).save(ART / 'badge.png')
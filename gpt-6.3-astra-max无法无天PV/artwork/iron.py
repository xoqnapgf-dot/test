"""Render a length of interlocked black iron, orthographically, for UV animation."""

import cv2 as cv
import numpy as np
from PIL import Image
from brush import ART, Paper


size, pitch = 320, 1.70
angles = [-37, 47, -23, 65, -19, 78, -14, 58, -46, 33]
height = 556
width = int(len(angles) * pitch * size)
depth = np.full((height, width), -2, np.float32)
color = np.zeros((height, width, 4), np.uint8)
T = Paper(width, height, 1, 4721)


def sat(x):
    return np.clip(x, 0., 1.)


def torus(x, y, z, angle):
    s, c = np.sin(angle), np.cos(angle)
    a, b = y * c + z * s, z * c - y * s
    radial = np.sqrt(np.maximum(0, np.abs(x) - .536) ** 2 + a * a) - .51
    return np.sqrt(radial * radial + b * b) - .196


for i, angle_deg in enumerate(angles):
    angle = np.float32(np.radians(angle_deg))
    center = (i + .5) * size * pitch
    l, r = max(0, round(center - size * 1.32)), min(width, round(center + size * 1.32))
    y, x = np.indices((height, r - l), np.float32)
    x = (x + l - center) / size
    y = (y - height / 2) / size

    def noise(a, b=None):
        return T.noise(a, b, shape=x.shape)

    # Work backwards from the surface for the normals, keeping height noise
    # continuous through the seam at the straight sections of the link.
    rough = .45 * noise(41) + .3 * noise(20) + .3 * noise(9) + .3 * noise(4)
    z = np.full(x.shape, .8, np.float32)
    for s in range(33):
        d = torus(x, y, z, angle) - .005 * rough
        z = np.maximum(-2., z - d)
    visible = (z > depth[:, l:r]) & (d < .0025)
    norm = np.stack([torus(x + .0004, y, z, angle), torus(x, y + .0004, z, angle),
                     torus(x, y, z + .0004, angle)]) - torus(x, y, z, angle)
    norm /= .0004
    pits = .37 * noise(3) + .24 * noise(8) + .16 * noise(1.2) + .24 * noise(37, 3)
    metal = sat(.9 * pits - .15) + rough * .48 + noise(1) * .036
    norm[0] += np.gradient(metal, axis=1) * .7
    norm[1] += np.gradient(metal, axis=0) * .72
    nx, ny, nz = norm / np.maximum(.0001, np.linalg.norm(norm, axis=0))

    ao = np.ones(x.shape, np.float32)
    for step in (-1, 1):
        if not 0 <= i + step < len(angles):
            continue
        other = np.float32(np.radians(angles[i + step]))
        away = x - step * pitch
        for advance, weight in ((0., .43), (.23, .77), (.5, .34)):
            dist = torus(away + nx * advance, y + ny * advance, z + nz * advance, other)
            ao *= (1 - weight * sat(1 - dist / (.17 + advance)))
    ao *= sat(.8 + z * .97)

    def glint(x, y, z, width):
        h = (nx * x + ny * y + nz * z) / np.sqrt(x*x + y*y + z*z)
        return np.exp((np.minimum(1, h) - 1) / width)

    # Narrow softboxes reflected in blackened steel, and a red bounce light.
    top = glint(.16, -.58, .7, .009) + glint(-.61, -.73, .3, .018)
    rim = glint(-.23, .92, .37, .008) + glint(.89, -.29, .24, .013)
    strip = np.exp(-((ny + .85) * 23) ** 2) * sat(nz * 2.3)
    broad = glint(-.37, -.79, .46, .24)
    grain = np.maximum(.1, .83 + rough * .2 + .22 * noise(2) + pits * .36)
    light = (34 * broad + 185 * top + 72 * rim + 116 * strip + 8 * sat(nz + ny)) * grain
    red = (155 * glint(-.13, .85, .36, .015) + 55 * glint(.36, .71, .14, .11)) * grain
    frame = np.stack([light * .94 + red, light * .942 + .088 * red, light + .04 * red], -1)
    target = color[:, l:r]
    target[visible, :3] = np.minimum(255., 4. + frame[visible] * ao[visible, None]).astype(np.uint8)
    target[visible, 3] = 255
    depth[:, l:r][visible] = z[visible]


img = Image.fromarray(cv.resize(color, (width // 2, height // 2), interpolation=cv.INTER_AREA))
img.save(ART / 'iron.webp', quality=91, method=6)
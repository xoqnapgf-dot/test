"""Tool for preparing our dry brush stencils, not a runtime dependency.

Run the scripts here from the project root with Python 3, NumPy, SciPy,
opencv-python-headless, and Pillow.
"""

from pathlib import Path

import cv2 as cv
import numpy as np
from PIL import Image
from scipy.interpolate import CubicSpline, PchipInterpolator


ART = Path('src/plates')
ART.mkdir(parents=True, exist_ok=True)


class Paper:
    def __init__(self, width, height, zoom, seed, x=0, y=0):
        self.zoom = zoom
        self.xy = np.array((x, y))
        self.rng = np.random.default_rng(seed)
        self.mask = np.zeros((round(height * zoom), round(width * zoom)), np.uint8)
        self.strokes = []

    def noise(self, scale, across=None, shape=None):
        height, width = self.mask.shape if shape is None else shape
        n = self.rng.standard_normal((1 + int(height / (across or scale)),
                                      1 + int(width / scale)), np.float32)
        return cv.resize(n, (width, height), interpolation=cv.INTER_CUBIC)

    def brush(self, points, skew=0, dry=1, spread=1, fray=(1, 1), level=255):
        """Follow a pressure curve with a noisy bundle of individual bristles."""
        path = np.array(points, dtype=float)
        arclen = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path[:, :2], axis=0), axis=1))]
        length = arclen[-1]
        scale = self.zoom
        r = self.rng
        n = int(2.9 * scale * np.max(path[:, 2]) + 40)
        size = max(int(length * .7), 50)
        t = np.linspace(0, length, size)
        c = CubicSpline(arclen, path[:, :2], bc_type='natural')
        width = np.maximum(0, PchipInterpolator(arclen, path[:, 2])(t))
        self.strokes.append(np.column_stack([c(t) + self.xy, width]))
        flow = c(t, 1)
        flow /= np.linalg.norm(flow, axis=-1)[:, None]
        normal = np.stack((-flow[:, 1], flow[:, 0]), -1)
        u = np.linspace(-1.2, 1.2, n)[:, None]
        uv = (n, size)

        # Ink between the hairs breaks first towards the sides of the nib.
        bands = (.34 * self.noise(size * .46, n / 14, uv) + .27 * self.noise(size / 4, n / 80, uv)
                 + .23 * self.noise(size / 6, 1.6, uv) + .14 * self.noise(size / 14, 1., uv))
        gaps = bands * dry - np.abs(u) ** 2.7 * 1.52 + 1.16
        reach = self.noise(1, 8, (n, 2)) + self.noise(1, 1, (n, 2)) * .54
        reach *= .16 + .68 * np.abs(u)
        gap = np.max(width) * .54
        margin = np.minimum(t - fray[0] * gap * reach[:, :1],
                            length - t + fray[1] * gap * reach[:, 1:])
        loaded = (margin >= 0) & (gaps > 0)
        offset = width * u
        angle = np.linspace(skew[0], skew[-1], size) if isinstance(skew, tuple) else skew
        wander = (self.noise(size / 6, n / 15, uv) * .032 + self.noise(5, 5, uv) * .014)
        across = offset + spread * np.abs(u) * wander * (width + gap * .83)
        along = angle * offset
        lines = ((c(t) + self.xy + normal * across[:, :, None] + flow * along[:, :, None]) * scale + .5).astype(np.int32)

        strokes = [[], [], []]
        for i in range(n):
            edges = np.flatnonzero(np.diff(np.r_[False, loaded[i], False])).reshape(-1, 2)
            b = 2 if abs(u[i, 0]) < .70 else (0 if abs(u[i, 0]) > 1 else 1)
            for a, z in edges:
                if z - a > 1:
                    strokes[b].append(lines[i, a:z])
        for i, paths in enumerate(strokes):
            cv.polylines(self.mask, paths, False, level, (1, 1, 2)[i], cv.LINE_AA)

        # A split at the tip of the brush can carry through the whole stroke.
        for _ in range(round(dry * 6)):
            side = r.choice([-1, 1]) * r.uniform(.58, 1.09) if r.random() < .85 else r.uniform(-1, 1)
            k = r.uniform(-.12, 1.1)
            for j in range(r.integers(1, 5)):
                h = r.uniform(.03, .26) * dry
                a, z = max(0, int(size * (k - h))), min(size, int(size * (k + h)))
                if z - a < 3:
                    continue
                mid = side + r.normal(0, .052)
                curve = np.linspace(0, 1, z-a)
                s0 = (mid + r.normal(0, .1) * curve + r.normal(0, .022) * np.sin(7 * curve)) * width[a:z]
                d = width[a:z] ** .50 * (r.uniform(.08, .32) if not j else r.uniform(.018, .11))
                d *= (.08 + np.sin(curve * np.pi)) ** .84 * r.uniform(.6, 1.31, z - a)
                push = normal + flow * np.reshape(angle, (-1, 1))
                v = c(t[a:z]) + self.xy
                edges = [v + push[a:z] * (s0 + s * d)[:, None] for s in (-1, 1)]
                path = np.vstack([edges[0], edges[1][::-1]])
                cv.fillPoly(self.mask, [np.int32(path * scale)], int(r.uniform(0, 64)), lineType=cv.LINE_AA)

    def flicks(self, x, y, dx, dy, spread=12, size=3, count=22, level=255):
        """A small fan of tapering droplets in the direction of a brush flick."""
        r, z = self.rng, self.zoom
        d = np.array([dx, dy]) / np.hypot(dx, dy)
        for _ in range(int(count * 2.7)):
            t = r.exponential(.55)
            pos = np.array([x, y]) + np.array([dx, dy]) * t + r.normal(0, spread * (t + .43), 2)
            radius = min(size * 1.55, r.exponential(size * .43)) / (1. + .75 * t) + .14
            angle = np.arctan2(d[1], d[0]) + r.uniform(-.31, .31)
            stretch = r.exponential(.44) + 1.0
            pts = np.linspace(0, 2 * np.pi, 17)
            w = radius * r.uniform(.72, 1.18, 17)
            x0, y0 = w * np.cos(pts) * stretch, w * np.sin(pts)
            out = np.array([np.cos(angle) * x0 - np.sin(angle) * y0,
                            np.sin(angle) * x0 + np.cos(angle) * y0]).T
            cv.fillPoly(self.mask, [np.int32((pos + self.xy + out) * z)], level, lineType=cv.LINE_AA)

    def distress(self, roughness=1, wear=1):
        y, x = np.indices(self.mask.shape, np.float32)
        unit = self.zoom * roughness
        for layer in (x, y):
            for scale, amount in ((11, 1.35), (3.6, .82), (1.45, .64), (.57, .44)):
                layer += self.noise(max(1, unit * scale)) * (unit * amount)
        raw = cv.remap(self.mask, x, y, cv.INTER_LINEAR, borderMode=cv.BORDER_REFLECT)
        blemish = (self.noise(17 * unit) * .37 + self.noise(4 * unit) * .53 +
                   self.noise(1.75 * unit) * .60 + self.noise(1) * .56)
        bare = np.clip((blemish - (2.44 - .54 * wear)) * 3., 0., 1.)
        ink = (raw.astype(np.float32) * 1.24 - 27 + 19 * blemish) * (1. - bare)
        self.mask[:] = np.clip(ink, 0, 255)

    def timing(self, intervals, side):
        """Record the first instant at which the moving brush visits each pixel."""
        dwell = np.full((side, side), 250, np.uint8)
        scale = side * self.zoom / self.mask.shape[0]
        for (start, end), curve in zip(intervals, self.strokes, strict=True):
            trail = np.full_like(dwell, 255)
            for point, phase in zip(curve[::-1], np.linspace(end, start, len(curve))):
                x, y, radius = point * scale
                cv.circle(trail, (round(x), round(y)), round(radius * 1.42) + 5,
                          round(phase * 236 + 10), -1)
            dwell = cv.min(dwell, trail)
        return dwell

    def save(self, path, resize=1, quality=93):
        m = self.mask
        if resize != 1:
            m = cv.resize(m, (0, 0), fx=resize, fy=resize, interpolation=cv.INTER_AREA)
        Image.fromarray(m).save(path, quality=quality, method=6)
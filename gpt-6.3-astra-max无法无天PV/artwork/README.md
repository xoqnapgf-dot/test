# LAWLESS / print sources

These are the offline tools used to draw the plates in `src/plates`. The site
does not run Python or fetch media at playback time. The only fonts are for
the Latin caption and the player controls. All four large glyphs have their
own pressure curves in `letters.py`; the two occurrences of Wu differ.

`brush.py` spreads bristles around the curves and cuts the line into dry
streaks. It also records the first time each spot is painted. `stencils.py`
packs those times into the grayscale atlas used by the GPU and 2D players.
The four tiles on the left are the text, the large tile on the right is the
hand-painted circle and A. `paper.py` creates the torn sheet, dots, ink and
slash; `iron.py` raymarches the chain links. `score.py` synthesizes the 120
BPM track without samples.

The precomputed outputs are included. To make changes, run the relevant
commands below **from the project root**. Use Python 3.11 with NumPy, SciPy,
Pillow, and opencv-python-headless. Audio and video encoding require ffmpeg
on PATH (or set `FFMPEG`); PNG palette optimization uses pngquant if present.

```sh
python artwork/stencils.py
python artwork/paper.py
python artwork/iron.py
python artwork/score.py
python artwork/lockup.py
```

The downloadable movie is a separate, frame-accurate print of the web
sequence. Its offline exporter needs Playwright with Chromium installed,
including WebGL 2. It uses the built HTML, so rebuild before you export.
The last build copies the new downloads to `dist/downloads`.

```sh
npm run build
node artwork/encode.cjs
npm run build
```
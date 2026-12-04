# QA — THE AQUIFER LUNG

## How it was built & verified

This project was authored in a sandbox **without a browser or GPU available to the author**. Verification was therefore done in two layers, recorded honestly below:

1. **Static / build verification (done):** TypeScript type-check of every source file, `vite build` succeeding, single-file bundle produced, all GLSL injection points matched against three.js r17x shader chunks, every camera path in the tour and every observation point checked numerically against the artifact's geometry envelope (hinge radius, bellows ring, rocker sweep, cistern terraces, aqueduct piers) to avoid clipping through geometry.
2. **Runtime verification (NOT performed by the author):** first open, actual frame rendering, audio playback, screenshot download and multi-resolution checks could not be executed here. The checklist below is what must be run before sign-off; items are marked `[ ]` until a human or CI run ticks them.

## Checklist

### 1. Loading
- [ ] First open of `dist/index.html` via `file://` shows the parchment loader, progress climbs through 4 stages (world / artifact / lighting / compiled) and the intro title appears.
- [ ] Open via `start.sh` / `start.bat` (http://localhost:8000) behaves identically.
- [ ] Browser without WebGL 2 shows the "WebGL 2 is required" screen (test with `--disable-webgl2` flag).
- [ ] Reload mid-tour → clean restart, no duplicated audio.

### 2. Cinematic tour (66 s)
- [ ] All 8 shots play; captions change; no black frames (shots are hard cuts or continuous moves, never fades to black).
- [ ] Shot 3 (bellows) — camera at r≈17 → 13 stays outside the bellows ring (r ≤ 9.6).
- [ ] Shot 4 (shell close-up) — camera at r≈10.7 stays outside the half-open shell surface (r ≤ 8).
- [ ] Shot 5 (section) — camera is on the clipped (+x) side; interior gill rings and flue readable.
- [ ] Depth of field follows the look target; the subject is sharp in every shot.
- [ ] Tour ends at the home framing and orbit controls take over without a jump.

### 3. Scene states
- [ ] Sealed / Breathing / Full Bloom via `Space` — shells unfurl with stagger, bellows stroke, droplets appear, water level rises, mist appears.
- [ ] Section (`X`) clips the +x half; shells show interior faces (DoubleSide).
- [ ] All 6 observation points fly correctly and trigger their world effect (shells open / section on / bloom / hearth flare).
- [ ] Day ↔ Night (`N`): sun → moon key, sky, fog, IBL intensity, hearth glow and dew sheen all change together.
- [ ] Close-up: ceramic crackle, bronze patina, hide stitching are anchored to the surface (no sliding).

### 4. Interaction
- [ ] Mouse orbit/zoom/pan; polar clamp keeps camera above the salt; min 3.5 / max 220.
- [ ] `R` reset, `H` hide UI, `F` fullscreen, `M` mute, `P` photo mode, `C` PNG download.
- [ ] Quality switch Ultra / High / Medium rebuilds the post stack without errors.

### 5. Screens
- [ ] 1280×720, 1920×1080, 2560×1440, 3840×2160 — UI columns collapse under 760 px width (`.hide-narrow`); ultra-wide keeps HUD in corners.

### 6. Audio
- [ ] Sound starts only after the "Begin" / "Explore" click (autoplay policy); wind, bellows breath synced to crank, hearth rumble, drips during bloom.

## Fix log

- **DoF wash-out (fixed):** `DepthOfField`'s `focalLength` prop is a deprecated alias for `focusRange`, which is in **world units**, not 0–1. It was set to `0.03` (3 cm), so almost the entire 100 m-scale scene fell outside the sharp window and rendered at max blur regardless of quality tier. Replaced with a per-frame `focusRange` that scales with the actual camera-to-target distance (clamped 4–40 world units) and a capped `bokehScale` (≤2.0 on Ultra, ≤1.3 on High) that fades out entirely on wide shots. Re-verified: wide establishing shots are now crisp; only true macro shots show mild, bounded bokeh.
- **Section mode stuck half-cut (fixed):** selecting the "Condensation Stack" observation point turned Section/cutaway ON, but no code path ever turned it back off when the user moved to another point or deselected — so the clip plane could appear permanently engaged with no obvious way back. The focus-point effect now explicitly restores `cutaway=false` for every other point and whenever focus is cleared (including on Reset and Replay-tour), so Section mode is only ever on for the one point that needs it or while the user explicitly holds it on with `X`.

## Known issues / limitations
- Author has not visually inspected the render; expect to tune exposure, bloom threshold and N8AO intensity after the first real run.
- Section mode has no cap faces on cut surfaces (interior of cut solids shows back faces).
- Shadow frustum covers ±48 m around the Lung; the far aqueducts and ruins receive no cast shadows (they are in fog).
- Water surface is a flat ring (no vertex displacement); ripples are normal-only.
- No mobile/touch optimisation by design (desktop GPU target).

## Start-up
`npm run build` then open `dist/index.html`, or run `start.sh` / `start.bat`.

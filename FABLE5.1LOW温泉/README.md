# THE AQUIFER LUNG · 息泉
### An entry for *THE IMPOSSIBLE ARTIFACT / 不可能造物*

A real-time, fully procedural 3D world. A ceramic-and-bronze **condensation lung** stands in the dead salt pan of Ashkelen. By day it seals itself and banks heat in an ember hearth; by night that heat drives a six-bellows rocker train, twelve stoneware gill-shells unfurl, and desert air is drawn across cold blown-glass gill rings where dew beads, spirals down into the flue and drains through eight glass veins into terraced cisterns.

Everything — geometry, materials, sky, water, audio — is generated at runtime. There are **no downloaded models, textures, HDRIs, fonts or audio files**, and no network requests.

## Run

The production build is a **single self-contained `dist/index.html`** (JS + CSS inlined by `vite-plugin-singlefile`), so it can be opened directly from disk (`file://`) in a desktop browser with WebGL 2.

```bash
npm install
npm run build        # → dist/index.html  (open it directly)
npm run dev          # development server
```

If your browser blocks something under `file://`, use the one-click local server:

- Windows: `start.bat`
- macOS / Linux: `./start.sh`

(both try `python3 -m http.server`, then `npx serve`.)

## Controls

| Input | Action |
|------|--------|
| Drag / Wheel / ⇧Drag | Orbit / zoom / pan |
| `Space` | Cycle Lung state: Sealed → Breathing → Full Bloom |
| `N` | Scorch day ↔ Breath night |
| `X` | Section (cutaway) mode |
| `1`–`6` | Fly to observation points (each one also changes the world state) |
| `T` | Replay the 66 s cinematic tour |
| `R` | Reset camera |
| `H` | Hide / show interface |
| `P` / `C` | Photo mode / capture PNG |
| `F` / `M` | Fullscreen / mute |
| `Esc` | Skip tour / leave photo mode |

Quality tiers (top bar): **Ultra** (default: DPR 2, 4096 shadow map, 8× MSAA, N8AO high, DoF, bloom, CA), High, Medium.

## Project layout

```
index.html              entry (title, no-JS fallback)
src/
  App.tsx               root
  store.ts              zustand world/UI state, observation points
  audio.ts              procedural WebAudio engine (wind, bellows, hearth, drips)
  three/
    Scene.tsx           Canvas, WebGL2 check, capture, error boundary
    Artifact.tsx        the Lung — hearth, bellows train, shells, gill stack, crown, veins
    World.tsx           sky dome, salt pan terrain, cistern terraces, aqueducts, ruins, dust
    Lighting.tsx        key/hemi lights, fog, offline IBL, post-processing stack
    Director.tsx        cinematic tour, focus flights, orbit controls
    geometry.ts         procedural geometry (shell solid, bellows lathe, terraces, veins, terrain)
    materials.ts        procedural material families (onBeforeCompile + custom ShaderMaterials)
    sim.ts              frame-smoothed world simulation shared by all systems
  ui/UI.tsx             loading, intro, tour captions, HUD, error screen
shaders/                GLSL sources imported with ?raw
docs/concept.md         three candidate concepts and the decision
docs/design-system.md   visual specification
QA.md                   verification log, known issues
assets/, models/, textures/, audio/   provenance notes (all content is procedural)
LICENSES.md             third-party library licences
```

## Material families (≥ 4 required)

1. **Glazed stoneware** — custom procedural shader: voronoi crackle, iron speckle, glaze flaking at rims, dust on upward faces, dew sheen on inner faces at night.
2. **Cast bronze** — custom procedural shader: cavity verdigris (biased to undersides), rubbed-bright edges, casting grain, metalness falls with patina.
3. **Blown glass / dew** — `MeshPhysicalMaterial` transmission with thickness and attenuation; droplets as instanced beads.
4. **Oiled hide** — custom procedural shader: pleat shading, waxed-linen stitch rows, ridge wear, sheen.
5. **Salt & sandstone** — custom procedural shaders: desiccation polygons, plate-edge bleaching, wet darkening near the cisterns, worn pilgrim paths, salt efflorescence at the waterline.
6. **Ember** — custom `ShaderMaterial`: voronoi coals, dark seams, heat pulse.
7. **Sky** / **Water** — custom `ShaderMaterial`s (analytic sky with sun/moon/stars; water with radial ripples, drip rings and fresnel).

## Dynamic systems

- **Mechanical:** crank ring → connecting rods → rocker arms → bellows stroke (phase-offset, speed follows breath amplitude); shells unfurl with stagger; crown yaws, vane trails.
- **Fluid:** 420 instanced dew droplets run the gill helix and fall through the flue; cistern level rises with yield; vein glass darkens with water; radial ripples and drip rings on the water; basin mist.
- **Thermal/light:** hearth heat pulses coals and two interior lights; day/night transition moves the key light, hemisphere, fog, IBL intensity and sky.
- **Atmosphere:** low dust motes; exponential fog thickens with night mist.

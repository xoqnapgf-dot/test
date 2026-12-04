# assets/

This project ships **no binary assets**. Every visual and audible element is generated at runtime:

- `models/` — the Lung and the world are built procedurally in `src/three/geometry.ts` and `src/three/Artifact.tsx` / `World.tsx` (parametric shell solids, lathes, tubes along curves, instanced lattices). No downloaded meshes.
- `textures/` — all surface detail comes from the GLSL in `shaders/` (object-space voronoi crackle, fbm patina, salt polygons, stitch rows). The only raster texture is a 128×128 radial-gradient canvas created at runtime for the basin mist sprites.
- `audio/` — wind, bellows breath, hearth rumble and dew drips are synthesised with the WebAudio API in `src/audio.ts` (pink-noise buffer, band-pass filters, oscillators). No audio files.

See `LICENSES.md` for library licences.

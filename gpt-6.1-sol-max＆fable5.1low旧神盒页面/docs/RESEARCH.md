# Research And Design Record

## Task Focus

This is a visual, interactive, single-page reading experience for a supplied fictional cosmology, not a scientific explainer. The supplied text is the authoritative content. No attempt is made to correct its fictional mathematics, reinterpret its claims as academic facts, or replace it with a newer version.

## Complete Source

- Download: `public/content/original.txt`.
- Source: the exact raw file from the GitHub URL supplied by the user.
- UTF-8 bytes: 166150. Unicode characters: 55933. Nonempty and empty source lines: 60, plus a trailing newline.
- SHA-256: `83959963af3635f8848dd61835b2497905048641fdd34ca193a9cd9375b793c6`.
- All 60 lines were read. Line 23 exceeded the file reader's per-line display limit; its remaining 1305 characters were read separately. Line 60 was read in contiguous ranges 0-8000, 8000-16000, and 16000-end.
- Search also located the old Zhihu version and a distinct newer version. These were used only to establish that versions differ. No replacement or merging is permitted.
- Navigation labels, images, and diagrams are editorial additions. The original reading body must concatenate back to the exact original string, including original punctuation, numbering, and line breaks.

## Reference Reading

### Table-VideoSOP

Read the repository introduction and the complete relevant documents `experience/镜头推进与转场.md` and `experience/视觉叙事与连续MG.md`. The web preview truncated the camera document; the remaining portion was read directly from the raw source.

- Specific method: preserve a shared visual object while changing scale or focus; establish the relationship before revealing its consequences; keep the reading subject stable during reading windows.
- Application: a persistent cube motif connects the logo, chapter numbering, and diagram. Hero motion is confined to the environment, not moving text. Atlas selections reveal an image through a mask while preserving the index and its context.
- Not copied: video production workflow, project coordinates, example characters, timing templates, or the reference's card-based presentation.

### awesome-opus5-5-videos

Read the catalogue and the relevant `prasenx-693512.md` prompt. Its specific stack is GLSL, Canvas, and Web Audio.

- Specific method: implement the scene as live code rather than a prerecorded video and give transitions intentional timing.
- Application: a lightweight live dust field, a measured hero reveal, and a responsive chapter transition.
- Not copied: a 15-second showreel, soundtrack, prompt, composition, or fast beat-driven cuts. A long-form reader requires calm, not showreel pacing.

### skillry.dev

Opened the catalogue and an individual motion entry. Catalogue entries are dynamically rendered, so the text extraction does not expose the complete gallery; the corresponding public prompt repository supplied the relevant implementation context.

- Specific method: evaluate key states and the continuity of one shared object, not just isolated attractive frames.
- Application: screenshot dark and light themes, desktop and mobile, chapter changes, and modal states.
- Not copied: subscription UI, creator artwork, a remake, or unsupported quality claims. No claim is made to have watched every catalogue video.

### three.js Official Example

Read `webgl_buffergeometry_drawrange.html` from the official source, rather than relying on the empty examples shell returned by the web extractor.

- Specific method: bound particle counts, update positions in one animation loop, and avoid unbounded connections.
- Application: a much smaller Canvas 2D dust field, capped device pixel ratio, resize handling, and suspension when off-screen or hidden.
- Not copied: Three.js dependencies, its 500-particle connection graph, debug GUI, or all-pairs geometry. No actual 3D scene is necessary for this reading experience.

### The Book Of Shaders, Chapter 13

Read the full Fractal Brownian Motion chapter, including turbulence, ridges, and domain warping.

- Specific method: combine decreasing-amplitude, increasing-frequency detail; finite visual detail is sufficient and avoids unnecessary infinite iteration.
- Application: art direction uses nested geometries and layered cloud detail to evoke recursive scale, while live motion remains inexpensive.
- Not copied: shader code, source illustrations, or a heavyweight full-screen procedural renderer.

### LYGIA

Read `generative/fbm.glsl`, including octave, scale, amplitude parameters and its licensing notice.

- Specific method: keep iteration budgets explicit and distinguish detail scale from amplitude.
- Application: a finite, restrained visual budget; the reading surface is intentionally quiet.
- Not copied: library source. The library is not a shipped dependency.

### Editorial And Technical Research

- Dark editorial typography: controlled contrast, serif display hierarchy, and restrained warm metal accents. Applied through original Chinese typography and open layouts, not a copied template.
- MDN `overflow-wrap`: use `anywhere` for long symbol sequences and grid minimum sizes. Original formulas remain text and reflow on mobile without horizontal scrolling.
- Vite official static-asset and build documentation: public resources are copied to the build; raw imports avoid a runtime fetch of the article.
- `vite-plugin-singlefile` documentation: inline script and style permit local HTML use; public resources require separate attention. Images and subset fonts will also be embedded while their original files remain under `public`.
- Motion official documentation: use shared layout/state, reduced-motion support, and explicit transitions. No copied animation templates.

## Visual Direction

- Dark: almost-black aubergine, muted champagne gold, warm ivory typography, luminous nested cosmic architecture.
- Light: warm mineral paper, dark brown typography, antique bronze, a separately created alabaster-and-dawn hero. No filter inversion.
- One full-bleed hero composition; no hero cards or floating badges.
- A compact, interactive level atlas is secondary to an unabridged reader.
- Ten locally generated JPG images: two theme-specific covers and eight concept illustrations. They are visual interpretations, not official character art.
- No voice or music is needed. Audio and synthesis references are therefore not applicable.

## Planned Verification

- Exact byte hash of the preserved source, plus exact concatenation of rendered source text.
- Build and TypeScript checks.
- Browser interaction tests, keyboard and dialog checks, stored settings, bookmarks, and source export.
- Screenshots at multiple desktop and mobile sizes and both themes, including maximum reading font size.
- No horizontal document overflow, missing images, console errors, or runtime external-resource requests.
- Direct `file:` opening of the built HTML and a nested static-hosting path, with the browser set offline where applicable.
- State honestly which browser engines and perceptual checks were actually exercised.

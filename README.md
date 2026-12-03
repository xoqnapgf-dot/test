# AI Works Test Gallery

A playground for AI-made experiments: animation, real-time music videos, interactive tools, and web design.
Every project is a self-contained folder **named after its content**, with its own
`index.html` and relative paths, so it runs from disk or from any static host
(conventions in [`CLAUDE.md`](CLAUDE.md)).

Each project is a fresh test: it is built from scratch, without reading earlier projects, unless the user asks otherwise (see `CLAUDE.md`).

## Gallery and iPhone home-screen app

The root [`index.html`](index.html) is the gallery. It lists 11 project folders and 11 standalone HTML works in [`standalone/`](standalone/), with search, category filters and links to the full works. Works open in the same tab, so the browser back button or supported system gesture returns to the gallery without covering the artwork.

**This is a public, unencrypted website.** Anyone with the URL or repository access can browse the works and the Suno data. Do not publish private content or credentials here. Making the repository private later does not necessarily make GitHub Pages private, and old public versions may remain in copies or caches.

GitHub Pages publishes `main:/` at <https://xoqnapgf-dot.github.io/test/>; changes on a working branch only appear there after they reach `main`. To add the gallery to iPhone, open the HTTPS site in Safari and choose **Share → Add to Home Screen**. The gallery shell, standalone works and Suno data are cached after a successful service-worker installation; other projects manage their own offline data and may require a connection. To install the infinite-monkey app separately, open its project page directly before choosing Add to Home Screen. Saved local data can differ between installations and browser contexts.

| Project | What it is |
| --- | --- |
| [`kaminare-pv/`](kaminare-pv/) | **カミナレ** — a 3-minute real-time music video (WebGL, sumi ink, stained glass, thunder). Open `kaminare-pv/index.html`. |
| [`destruction-energy-explainer/`](destruction-energy-explainer/) | **破坏的账本** — a 7′50″ narrated real-time explainer on materials and destruction energy (strength, fragmentation, phase change, binding energy, flux), with 3D fracture, procedural materials and word-cued charts. Open `destruction-energy-explainer/index.html`. |
| [`power-scale-general-rules/`](power-scale-general-rules/) | **判定通则** — a 31′ narrated real-time explainer of the power-scale system's front matter: its three segments, rating vs debunking, the batching workflow and all sixteen general rules (0.1–0.16), in an observatory/case-file look with engraved 3D, particle ∞, real Chandra/Hubble plates and a sampled orchestral score. Open `power-scale-general-rules/index.html`. |
| [`ai-orbit-cube/`](ai-orbit-cube/) | **AI Orbit Cube** — an offline/static-hostable 3D Rubik’s cube carrying 54 distinct capabilities across six evolving GPT, Claude, Gemini, DeepSeek, Qwen, and GLM worlds. Drag tiles to migrate/blend worlds; explore the dated, non-ranking catalogue in the small corner guide. Open `ai-orbit-cube/index.html`. |
| [`bandori-review-vol1/`](bandori-review-vol1/) | **邦多利角色个人向点评 · 上** — a 5′04″ vertical (9:16) character-review video voiced by an open-source 曼波 TTS, with per-character cued motion graphics, official card art and stamps, ducked BGM and 《前へススメ!》 cut to the narration. Open `bandori-review-vol1/index.html`. |
| [`bandori-review-vol2/`](bandori-review-vol2/) | **邦多利角色个人向点评 · 下** — the 5′24″ second episode (美咲, 蝶团/RAS, 爱音, Soyo & Taki, 初华), re-cut in a real up主 style: anime stills and card art in a 16:9 frame over a blurred backdrop, plain white subtitles, hand-drawn red circles and pop-up memes, 《春日影》/《Imprisoned XII》 piano under the MyGO and Ave Mujica parts. Every voice line is read back by Whisper and re-synthesized until it passes. Open `bandori-review-vol2/index.html`. |
| [`infinite-monkey-lab/`](infinite-monkey-lab/) | **无限猴子 · 纯随机像素实验** — a Chinese, offline-ready iPhone home-screen web app for manually sampling reproducible 320×180 3-3-2 random pixel images. No image model or AI inference; includes saved samples, JSON backup, PNG export and deterministic replay. Open `infinite-monkey-lab/index.html`; see its README for GitHub Pages setup. |
| [`suno-v6-remaster/`](suno-v6-remaster/) | **Suno v6 Remaster / Suno v6 リマスター** — EN/JA prompt-field viewer; browse the 75 songs without a password. Open `suno-v6-remaster/index.html`. |
| [`shader-seascape-render/`](shader-seascape-render/) | **从一条射线到一片海** — a 96-second, nine-chapter film rendered live in the browser by WebGL fragment shaders: per-pixel rays, a marched fractal-noise terrain, material masks and traced soft shadows, a Rayleigh/Mie sky with ozone, a wind-wave sea with Fresnel reflections and foam, a volumetric cloud slab with sun occlusion, and an ACES bloom grade — **no 3D models, no textures, no video, no network**. Open `shader-seascape-render/index.html`. |
| [`ruguo-mingtian-mv/`](ruguo-mingtian-mv/) | **如果明天我会离开 · 副歌 MV**: a 47-second real-time music video for the first chorus of a Suno v6 Mandarin hip-hop/folk song. It starts as a music player, then the cover art expands to full screen and comes alive in 2.5D: a Depth Anything V2 depth map, a matted walker layer over an inpainted plate, per-pixel parallax, depth of field, valley fog, light shafts and lens effects. Each chorus line gets its own camera move and kinetic subtitle, timed per character by Whisper forced alignment. It returns to the player for the harmonica. Fades are baked into the audio. Landscape and portrait. Open `ruguo-mingtian-mv/index.html`. |

# AI Works Test Gallery

A playground for AI-made experiments: animation, real-time music videos, interactive tools, and web design.
Every project is a self-contained folder **named after its content**, with its own
`index.html` and relative paths, so it runs from disk or from any static host
(conventions in [`CLAUDE.md`](CLAUDE.md)).

Each project is a fresh test: it is built from scratch, without reading earlier projects, unless the user asks otherwise (see `CLAUDE.md`).

## Data hygiene

Keep private source text and credentials out of tracked plaintext files. Store protected material only in an encrypted archive, keep its password outside the repository, and record operational changes without copying sensitive content into logs.

## Gallery and iPhone home-screen app

The root [`index.html`](index.html) is the museum lobby. It lists each project folder, opens an in-page preview, and every project page has a small return-to-lobby control. GitHub Pages is already configured to publish the repository root from `main`; after these changes reach `main`, the gallery will appear at <https://xoqnapgf-dot.github.io/test/>.

### Security limits — read before publishing

**Draft status:** the 11 temporary-password ciphertext files are deliberately omitted from this branch until they can be rebuilt with the intended password. A fresh checkout therefore cannot open those exhibits, and the corresponding standalone-file checks will fail. The encrypted deployment has not been generated or published; do not merge this draft into the live Pages source.

**The repository is currently public. The password screen is not server-side access control.** The original project folders, their assets, the catalogue, filenames, previews, and prior Git history are not encrypted; anyone with a direct URL or repository access can read them without unlocking the lobby. Removing files from the current tree does not remove earlier Git commits, published versions, clones or caches. GitHub Pages access and availability depend on the repository visibility and account plan; making a repository private does not automatically make its Pages site private. Do not publish sensitive material until an access-controlled hosting approach and the history have been reviewed.

The 11 new single-file exhibits in [`standalone/`](standalone/) are AES-256-GCM ciphertext. The browser derives a key with PBKDF2 and decrypts them after the lobby password is entered. Use a strong, unique password; the ciphertext and its password verifier allow offline guessing. Titles and file names are visible. The existing vault password was used during development and is **not suitable for production**; rotate it before publishing. WebCrypto requires HTTPS (or localhost), not direct `file://` access. Decrypted pages may themselves load external resources, and anyone who unlocks a work can save or share it.

Back up the entire `standalone/` folder before changing a vault. To rotate its password, use an interactive shell (do not type secrets into shell history or commit them):

```bash
read -rs -p 'Existing password: ' GALLERY_PASSWORD; echo; export GALLERY_PASSWORD
read -rs -p 'New strong password: ' NEW_GALLERY_PASSWORD; echo; export NEW_GALLERY_PASSWORD
node tools/rekey-standalone.cjs
unset GALLERY_PASSWORD NEW_GALLERY_PASSWORD
```

To add a new standalone exhibit, temporarily place its `.html` in `standalone/`, enter the existing password via `read -rs` as above, then run `node tools/encrypt-standalone.cjs` and unset the environment variable. Verify the result, keep a secure backup, and remove the plaintext before committing. This creates the encrypted file but the catalog and offline cache also need updating. Bump the service worker cache version after vault updates; previously cached copies remain available to users who received them.


To add the lobby to iPhone: open the published HTTPS site in Safari, tap **Share → Add to Home Screen**, and launch it from the new icon. The lobby shell and encrypted standalone exhibits are cached for offline access; project resources are cached as ciphertext when opened in the encrypted deployment. Each interactive project keeps its own local data; project pages that do not have their own offline cache still need a network connection when first opened.

| Project | What it is |
| --- | --- |
| [`kaminare-pv/`](kaminare-pv/) | **カミナレ** — a 3-minute real-time music video (WebGL, sumi ink, stained glass, thunder). Open `kaminare-pv/index.html`. |
| [`destruction-energy-explainer/`](destruction-energy-explainer/) | **破坏的账本** — a 7′50″ narrated real-time explainer on materials and destruction energy (strength, fragmentation, phase change, binding energy, flux), with 3D fracture, procedural materials and word-cued charts. Open `destruction-energy-explainer/index.html`. |
| [`power-scale-general-rules/`](power-scale-general-rules/) | **判定通则** — a 31′ narrated real-time explainer of the power-scale system's front matter: its three segments, rating vs debunking, the batching workflow and all sixteen general rules (0.1–0.16), in an observatory/case-file look with engraved 3D, particle ∞, real Chandra/Hubble plates and a sampled orchestral score. Open `power-scale-general-rules/index.html`. |
| [`ai-orbit-cube/`](ai-orbit-cube/) | **AI Orbit Cube** — an offline/static-hostable 3D Rubik’s cube carrying 54 distinct capabilities across six evolving GPT, Claude, Gemini, DeepSeek, Qwen, and GLM worlds. Drag tiles to migrate/blend worlds; explore the dated, non-ranking catalogue in the small corner guide. Open `ai-orbit-cube/index.html`. |
| [`bandori-review-vol1/`](bandori-review-vol1/) | **邦多利角色个人向点评 · 上** — a 5′04″ vertical (9:16) character-review video voiced by an open-source 曼波 TTS, with per-character cued motion graphics, official card art and stamps, ducked BGM and 《前へススメ!》 cut to the narration. Open `bandori-review-vol1/index.html`. |
| [`bandori-review-vol2/`](bandori-review-vol2/) | **邦多利角色个人向点评 · 下** — the 5′24″ second episode (美咲, 蝶团/RAS, 爱音, Soyo & Taki, 初华), re-cut in a real up主 style: anime stills and card art in a 16:9 frame over a blurred backdrop, plain white subtitles, hand-drawn red circles and pop-up memes, 《春日影》/《Imprisoned XII》 piano under the MyGO and Ave Mujica parts. Every voice line is read back by Whisper and re-synthesized until it passes. Open `bandori-review-vol2/index.html`. |
| [`infinite-monkey-lab/`](infinite-monkey-lab/) | **无限猴子 · 纯随机像素实验** — a Chinese, offline-ready iPhone home-screen web app for manually sampling reproducible 320×180 3-3-2 random pixel images. No image model or AI inference; includes saved samples, JSON backup, PNG export and deterministic replay. Open `infinite-monkey-lab/index.html`; see its README for GitHub Pages setup. |
| [`suno-v6-remaster/`](suno-v6-remaster/) | **Suno v6 Remaster / Suno v6 リマスター** — EN/JA prompt-field viewer; the encrypted deployment opens it without a second password once the gallery is unlocked. Open `suno-v6-remaster/index.html`. |
| [`shader-seascape-render/`](shader-seascape-render/) | **从一条射线到一片海** — a 96-second, nine-chapter film rendered live in the browser by WebGL fragment shaders: per-pixel rays, a marched fractal-noise terrain, material masks and traced soft shadows, a Rayleigh/Mie sky with ozone, a wind-wave sea with Fresnel reflections and foam, a volumetric cloud slab with sun occlusion, and an ACES bloom grade — **no 3D models, no textures, no video, no network**. Open `shader-seascape-render/index.html`. |
| [`ruguo-mingtian-mv/`](ruguo-mingtian-mv/) | **如果明天我会离开 · 副歌 MV**: a 47-second real-time music video for the first chorus of a Suno v6 Mandarin hip-hop/folk song. It starts as a music player, then the cover art expands to full screen and comes alive in 2.5D: a Depth Anything V2 depth map, a matted walker layer over an inpainted plate, per-pixel parallax, depth of field, valley fog, light shafts and lens effects. Each chorus line gets its own camera move and kinetic subtitle, timed per character by Whisper forced alignment. It returns to the player for the harmonica. Fades are baked into the audio. Landscape and portrait. Open `ruguo-mingtian-mv/index.html`. |

### Experimental encrypted static deployment

`tools/build-private-deployment.cjs` creates a **separate** directory containing the public gallery shell plus encrypted copies of the 11 project folders; it does not turn this source checkout or its history private. AES-GCM binds each encrypted file to its resource path; the service worker decrypts resources in memory and caches ciphertext only. The shell, catalogue, password verifier, encrypted standalone filenames, manifest and icons remain public. The service worker keeps the key temporarily in memory and can request it from an unlocked gallery tab; if it is restarted after that tab closes, reopen and unlock the gallery. Static encryption cannot provide authentication, prevent password guessing, prevent an authorized visitor saving plaintext, or retroactively protect public commits.

The development vault uses a temporary password and must not be published as-is. To build with a new gallery password without needing the old one, point `GALLERY_SOURCE_DIR` at a private folder containing the original uploaded HTML files. The builder checks their names and sizes, encrypts them directly into the separate deployment, and leaves the originals and development vault untouched. For subsequent builds, provide the originals again, or use a previously re-encrypted vault with the matching password. In a trusted local shell:

```bash
read -rs -p 'Gallery password: ' GALLERY_PASSWORD; echo; export GALLERY_PASSWORD
export GALLERY_SOURCE_DIR='/path/to/original-html-files'
node tools/build-private-deployment.cjs
unset GALLERY_PASSWORD GALLERY_SOURCE_DIR
```

The ignored `private-deployment/` directory is the **only** directory intended for a clean static deployment. Do not overlay it onto the current Pages root: leftover plaintext project files would still be accessible. The GitHub Pages site currently publishes `main:/`; pushing this source branch or enabling Pages on the source tree would expose its unencrypted files. A separate clean deployment location must be arranged and its contents audited, and old Git history and previously published URLs require separate handling. No password is included in the generated directory. The builder reads the Suno records from the original Git version in memory by default and encrypts them into the deployment; set `SUNO_DATA_FILE` to a private JSON file containing all 75 records if the original history is unavailable. The old separately encrypted Suno ZIP is no longer needed. Use HTTPS for WebCrypto and service workers.

This deployment mode is experimental: ciphertext resources are cached only after they are requested, not all automatically. The infinite-monkey project still uses localStorage in its origin, but its own project-scoped service worker and separate home-screen installation are disabled to avoid caching decrypted files and interfering with decryption. Previously installed versions may have separate saved data; back it up before changing deployments. iPhone home-screen behaviour and every real multimedia project still need testing on the intended HTTPS host before relying on this mode.

If you do not know the development vault password, `tools/reset-standalone.cjs` can instead create a new vault from the 11 original uploaded files without changing the old vault. Set `GALLERY_SOURCE_DIR` to the folder containing those original files and `GALLERY_NEW_VAULT_DIR` to a **new**, nonexistent directory outside the repository; then enter and export a new strong password as `NEW_GALLERY_PASSWORD` using `read -rs` and run the script. It checks required names and byte sizes, but byte sizes alone do not prove the files are authentic. Back up the old vault, verify the new vault and originals, and only then replace `standalone/` with the new ciphertext and `config.json`. Keep the originals in private storage, never in the published site. Clear the environment variable afterwards. Suno no longer has a separate ZIP password in the encrypted deployment.

# Changelog

## 2026-12-10

- Audited every exhibit for broken font references: 26 projects pointed at 663 local font files that were absent from the checkout (split CJK subsets, self-hosted Latin faces, renamed custom families). Rebuilt all of them from their correct upstream sources — Noto Sans/Serif SC, Cormorant Garamond, Inter, IBM Plex Mono, Manrope, Outfit, Oswald, Instrument Serif, Ma Shan Zheng, Special Elite, Titan One, Noto Sans Symbols 2 and LXGW WenKai Regular/Mono — subsetting each file to the `unicode-range` or page text declared by its `@font-face` and instancing single weights where declared. A full-repo scan now reports zero missing font references (663 files, ~51 MB added).
- Fixed `sin-world-ch1-kerria`'s three font URLs, which escaped the project via `../public/fonts/`; they now load from the project's own `fonts/` folder alongside its existing OFL license files.
- Registered two ordinal novels and two Republican-era alternate-history archives, linking to their static builds and reusing their cover art. The gallery now has 162 exhibits (151 projects + 11 standalone works).

## 2026-12-09

- Added two distinct exhibits: 光速アンコール · APPEND Lv.31 单曲音游 and the 76-second MyGO!!!!! × Ave Mujica archive promo, each linked to its built `dist/index.html` with its own preview image.
- Kept the existing 1:26 MyGO!!!!! × Ave Mujica promo alongside the new 1:16 cut. Although their titles match, the builds, durations and content differ, so both have separate gallery cards; their duration marks and descriptions distinguish them.
- Updated the gallery's static counters, asset version stamps, README project table, and project-count tests: 158 exhibits (147 projects + 11 standalone works).

## 2026-12-07

- Added five new exhibits to the gallery catalog: 三清道场设定 · 公理集合论大基数疏证, 好玩之外 · 写给你的游戏品味肖像, 光速アンコール // LIGHT-SPEED ENCORE 实时剧场版 MV, 铸魂者 · THE SOULFORGER 实时交互歌曲 MV, and 铸魂者 · SOULFORGER PJSK 单曲专属音游 (156 total exhibits, 145 projects).
- Those five are Vite apps whose root `index.html` is only the dev entry, so their cards now link to the built site via a new per-exhibit `entry` field (e.g. `entry: 'dist/index.html'`); built the missing `dist/` for `gemini-4-neon铸魂MV`.
- Generated `preview.jpg` cover images for the five new projects from their own artwork and refreshed the static hero statistics, collection range and asset version stamps to match the live counts.
- Updated the gallery tests for the new ids (which include non-ASCII folder names) and now assert that every declared `entry` target exists; added `node_modules/` to `.gitignore`.

## 2026-12-06

- Comprehensively refreshed the gallery lobby: animated hero artwork (drifting orbits, rotating halo, floating motes) with live exhibit statistics, masthead navigation with a scroll-progress line, and a floating back-to-top progress ring.
- Added per-category counts to the filter chips, a sort control (default / title / category) that keeps museum accession numbers fixed, a search clear button and Escape-to-clear.
- Polished the collection with staggered scroll reveals, cover image fade-in with placeholder fallback, light-sweep hover effects, gold hairline accents, clamped descriptions and equal-height card rhythm; refined typography, controls, colophon and footer throughout.
- Replaced the search glyph with an inline SVG magnifier so the icon renders consistently on every platform.
- Replaced the native sort `<select>` with a designed dropdown menu (dark glass panel, glowing selected dot, rotating chevron) with full keyboard and screen-reader support, since the system popup could not be styled.
- Hardened the shell against mixed-version loads (a stale cached `gallery.js` next to a fresh `index.html` left the sort control dead): assets are now version-stamped with `?v=`, the menu keeps a hidden `#sort` mirror in sync so older cached scripts that listen on it still sort, and new scripts fall back to wiring a legacy native select when the cached markup is older.

## 2026-12-03

- Removed two user-designated documents from the current working tree.
- Added repository guidance to keep private source text and credentials out of plaintext files and logs.
- Added a responsive project lobby, in-page previews, return-to-lobby controls, and a GitHub Pages/iPhone home-screen PWA shell.
- Kept the prompt vault password-only online; cached ciphertext for offline access without storing the password.
- Added a password gate to the lobby and stored eleven single-file exhibits as AES-256-GCM ciphertext under `standalone/`, decrypted in-browser only after the gate password is verified.
- No sensitive document contents or passwords are recorded here.
- Added an experimental separate static build that encrypts project resources and decrypts them through a service worker; the original checkout and Git history remain unchanged.
- Removed the separate Suno unlock screen; its dataset is protected by the gallery encryption in a private static build.

## Public gallery restoration

- Removed the password gate and experimental encryption deployment.
- Restored the 11 standalone HTML works and the Suno collection as public files; opening any exhibit no longer requires a password.
- Refreshed the gallery cache and retained the independent project entry points and return controls.

## Gallery navigation

- Open works in the same tab for native browser-back navigation; remove the gallery overlay and return controls.
- Hide the cube gesture hint and remove the optional monkey home-screen prompt; keep storage warnings.

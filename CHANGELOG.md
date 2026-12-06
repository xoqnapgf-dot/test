# Changelog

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

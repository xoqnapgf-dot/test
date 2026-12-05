# 余识 / AFTERMIND

A Chinese research-led reading experience about hypothetical neural reactivation, memory, identity, and the consequences of a single-practitioner resurrection technology.

## Run

The installed Node dependencies are included in the working project.

```sh
npm run dev
npm run build
npm run preview
```

For a new source checkout, use `npm ci` before these commands. Source files use relative imports. No environment variables, API keys, accounts, runtime web services, or backend are required.

On Windows or when using the npmmirror registry, dependency versions are pinned to mirror-available releases. If an npm 404 for a Rollup tarball occurs, follow [`docs/INSTALL-TROUBLESHOOTING.md`](docs/INSTALL-TROUBLESHOOTING.md); no Node reinstall is required.

## Open Offline

Double-click `start.html` in the project root, open `dist/index.html` directly in a modern browser, or upload the entire `dist/` directory to any static host, including a subdirectory. The existing Vite single-file plugin embeds the compiled application and stylesheet. The locally generated artwork and licensed Chinese fonts are embedded as data resources, so file-origin CORS rules cannot break font or image loading.

Original used assets remain in `public/images/` and `public/fonts/`, and are also copied into `dist/`. The source remains a modular React/TypeScript application, not a hand-authored single HTML project. `dist/index.html` is the compiled portable entry point.

Only deliberately opening a cited external document requires a network connection. All article text, evidence boundaries, source summaries, scenario evaluation, interactions, and text downloads operate offline.

## Assets

- `public/images/after-mind.jpg`: original generated conceptual editorial artwork. It is a JPEG, not a WebP, and is not a medical anatomical illustration.
- `public/icons/aftermind.svg`: original flat-vector brand favicon; the production tab icon is embedded.
- `public/fonts/aftermind-serif.woff2`: Noto Serif SC subset, weights 400-600.
- `public/fonts/aftermind-sans.woff2`: Noto Sans SC subset, weights 400-600.
- Font redistribution licenses are included beside the font files.
- `public/THIRD_PARTY_NOTICES.txt` includes the original licenses of the libraries used to build the application.
- `node scripts/embed-assets.mjs` regenerates the embedded asset module and font stylesheet from those relative local files. It is not necessary for ordinary rebuilds unless assets change.
- `scripts/subset-fonts.py` is an optional asset-authoring tool, not a runtime or ordinary build dependency. It requires Python fontTools and the upstream font sources in `.font-source/`.

## Content And Boundaries

`docs/RESEARCH.md` records the research rounds, complete-source access alternatives, reference-reading notes, and distinctions between experimental evidence, conditional inference, and worldbuilding axioms. The interactive lab is qualitative, not a clinical predictor or an experimental protocol.

## Verification

The final verification record is in `docs/VERIFICATION.md`. Browser tests and screenshots are kept separate from shipped runtime assets.
# Verification Record

## Shipped Entry Points

- `start.html`: relative-path launcher for the compiled website.
- `dist/index.html`: complete portable production entry, usable directly over `file://` or from a static host.
- `src/App.tsx`: React application entry, with separate components, research data, and scenario logic.
- `public/`: original used JPEG, font subsets and licenses, original favicon, and third-party notices.

## Build And Dependency Checks

- `npx tsc --noEmit`: passed with strict TypeScript checks.
- `npm run build`: passed with Vite 7.3.7 and the existing single-file plugin.
- `npm audit`: zero reported vulnerabilities after updating the pre-existing vulnerable Vite/esbuild dependencies through npm.
- Both local Chinese WOFF2 fonts were checked against the non-ASCII characters in the source. No missing glyphs were found.
- The original hero is a JPEG, 1672 by 940 pixels. Its extension, MIME type, intrinsic dimensions, and successful decoding were checked.

## Functional Browser Checks

`node tests/verify.mjs` passed all 13 recorded groups:

- Initial desktop rendering, document title, a single H1, JPEG decoding, and both Chinese font faces.
- All six chapters and scroll-following chapter highlighting.
- All three memory-network states, reset, animation pause/play, arrow-key tab navigation, Home, and End.
- Inline source citations, readable source details, external source destinations, and Escape dismissal.
- All six scenario presets, manual control changes, all 162 combinations of scenario inputs, and text-file export.
- All four social-consequence phases and correctly disabled first/last navigation controls.
- Source categories, keyword search, a real empty-results state, and search/filter reset.
- All eight complete source-detail dialogs.
- Reading guide, complete research-note export, and persistence of the motion preference.
- Document-width overflow checks at 320, 360, 390, 768, 1024, 1440, and 1920 pixels.
- Mobile menu, native chapter-anchor offset, visibility of the active horizontal chapter, and major reading sections.
- Fully offline `file://` loading of the production HTML, including fonts, JPEG, scenario controls, and citations, with zero HTTP requests.
- Deployment under a nested static-host path rather than only an origin root.

No uncaught browser errors were recorded.

## Extended Production Checks

`node tests/extended.mjs` passed all eight recorded groups:

- Every internal anchor points to an existing element.
- Modal Tab focus stays within the dialog; close button and backdrop dismissal work.
- All seven scientific and setting-rule disclosures expand to complete text.
- Mobile guide scrolling, lab output reading, and Escape dismissal of mobile navigation.
- System `prefers-reduced-motion` disables initial motion and SVG signal animation.
- Production has embedded JPEG, Chinese fonts, JavaScript, and CSS; it has no external runtime stylesheet or script tags.
- Firefox opens a standalone copy of the compiled HTML relocated outside `dist/`, with networking disabled. The image, Chinese font, preset selection, native source dialog, and research-note download work.
- Firefox follows the root `start.html` launcher's relative link to `dist/index.html` while offline.

No uncaught Firefox errors were recorded.

## Accessibility Checks

Automated axe checks used the `wcag2a`, `wcag2aa`, and `wcag21aa` tags.

- Main page: zero detected violations.
- Source dialog: zero detected violations.
- Reading-guide dialog: zero detected violations.
- Scenario-archive dialog: zero detected violations.
- Mobile reading-guide dialog: zero detected violations.

The original low-contrast secondary palette was corrected while retaining the ivory and sage visual language. This is an automated audit result, not a claim of complete accessibility certification. Manual screen-reader testing was not performed.

## Actual Visual Review

Screenshots were opened and visually inspected, rather than relying only on build output:

- Desktop hero and each major chapter.
- The fully expanded 1440-pixel layout and an eight-frame overview sheet.
- Mobile hero, science section, memory section, lab controls and output, source library, and reading-guide dialog.
- Tablet layout at 768 pixels.
- Source-detail dialog and alternate memory/scenario/social states.
- Firefox's offline initial composition.
- Three actual SVG-animation frames at different times. The signal's computed dash offset changed from approximately 84.47 to 45.88 to 13.18, confirming real propagation rather than a still image.

Refinements made after inspection included fixing a StrictMode dialog-cleanup bug, hiding the mobile-only menu at desktop sizes, correcting doubled anchor offsets, keeping the active mobile chapter visible, improving keyboard focus trapping, increasing reading text sizes/contrast, and giving mobile Chinese headings deliberate semantic line breaks.

## Portability And Resources

- Runtime assets are embedded from local originals in `public/`.
- The source does not depend on a remote API, font CDN, image CDN, analytics, accounts, environment variables, or backend.
- Node dependencies are installed in the project. Node 20.20.2 was used for the actual build.
- The compiled entry was checked independently of the dev server and current project-relative resource locations.
- External original-paper links intentionally require networking. Their locally written evidence summaries and limitations do not.
- Source-reading downloads and Python authoring utilities were temporary research tools, not dependencies of the delivered website or ordinary rebuilds.

## Evidence And Limits

- Research retrieval, alternative full-text access, source comparisons, and worldbuilding boundaries are recorded in `docs/RESEARCH.md`.
- No resurrection experiment, medical validation, real neural simulation, or identity-detection test was performed. The lab is explicitly qualitative fiction analysis and does not return invented clinical probabilities.
- Safari/WebKit, real iOS/Android hardware, older browsers, and assistive technologies were not tested. Responsive checks used browser viewport emulation, not a claim of physical-device testing.
- No narration, music, or video was included, so there is no unperformed audio-listening claim.

## Reproducible Evidence

- `tests/verify.mjs`
- `tests/extended.mjs`
- `tests/artifacts/verification.json`
- `tests/artifacts/extended-verification.json`
- `tests/artifacts/motion-and-load.json`
- `tests/screenshots/`

To rerun browser checks on a new machine, install Playwright's browser engines and required system libraries first. Production viewing and ordinary rebuilding do not require these test tools.
# IMS release verification

## Release Result

- Production build: passed with `npm run build` and `node scripts/build-portable.mjs --skip-vite`.
- TypeScript: passed with `npx tsc --noEmit`.
- Functional scenarios: 15 of 15 passed in `tests/verify.mjs`.
- Browser engines: Chromium, Firefox, and WebKit. Exact versions are recorded in `tests/verification-report.json`.
- Accessibility: no violations reported by the configured axe WCAG 2 A/AA and WCAG 2.1 AA checks across five audited states. This is not a claim of complete manual accessibility certification.
- Dependency audit: zero reported vulnerabilities in the final audit.
- Standalone document: approximately 1.74 MiB, including all chapters, code, styles, images, and fonts.

The current machine-readable evidence is `tests/verification-report.json`. Actual screenshots are in `tests/screenshots`; actual downloaded and reopened files are in `tests/downloads` and `tests/relocated/isolated`.

## Functional Coverage

1. Nested static deployment, local Chinese font loading, hero imagery, and the eleven-entry index.
2. All eleven substantive chapters, every chapter's section navigation, and actual clipboard verification of document citations.
3. Full-text search, keyboard selection, empty results, result navigation, and Escape dismissal.
4. Bookmark creation, persistence after reload, saved-document navigation, removal, and empty state.
5. Identifier country/type selection, zero and invalid-text rejection, four-digit padding, eight-digit mobile display, and actual clipboard output; risk tabs and keyboard selection.
6. All five workflow steps, glossary filtering, expansion, clear action, and empty state.
7. Headquarters exterior/interior views, all five entrance states, paused states, automatic sequence completion, and reset.
8. Light-theme persistence and restoration of dark mode.
9. All eleven chapters at 320, 390, 768, 1280, and 1920 CSS pixels without horizontal document overflow; mobile drawer navigation and closing. The primary desktop composition was also inspected at 1440 pixels.
10. Browser history navigation, unknown chapter hashes, and malformed percent encoding.
11. Native-save API success and cancellation using controlled test doubles, denied-permission fallback, actual Blob download, and embedded-asset validation.
12. Artificially delayed export data: the handbook renders before the payload finishes, and an early export waits and then downloads successfully. An intentionally failed payload produces a clear error and re-enables the button. The delay test is not a public-network speed benchmark.
13. Direct opening of `START.html` and `dist/index.html`, relocation of the single HTML into a folder with no supporting assets, network-blocked reading, all chapter navigation, local Chinese fonts, both facility images, search, and re-exporting the single file.
14. Denied localStorage access without a reading failure, print-only content visibility, and generation of an actual A4 PDF of the classification chapter.
15. Independent Firefox and WebKit checks of nested static and local single-file editions, image loading, identifier interaction, search, Escape, layout width, actual HTML download, and reopening their own exported files.

## Visual Review

The generated forest and interior images were opened before use. Both originals remain in `public/images` and are also retained in the built folder.

Desktop overview, full document layout, search, classification controls, mobile overview and drawer, headquarters states, light theme, and offline browser outputs were rendered to real screenshots. The headquarters sequence was also observed through timed automated playback and explicit state captures, not merely inferred from its source code.

Issues found and corrected during iteration:

- Escape in a populated search input could clear the query instead of dismissing the dialog. Dialog-level keyboard handling now closes it consistently.
- A general small-screen modal height rule reduced the navigation drawer's height. The drawer now uses the full dynamic viewport, with a separately scrollable chapter list and visible footer.
- Large identifier examples could crowd a narrow mobile container. The display now scales its typography, and the eight-digit case is included in responsive tests.
- Light-theme secondary text had inadequate contrast. Palette adjustments were made and the automated audit repeated with no remaining reported violations.
- A fixed dark root background and theme initialization could create an undesirable intermediate light-mode frame. Early theme restoration and variable-based root colors now avoid that mismatch.
- Toast positioning used a transform that could conflict with animation transforms. Independent CSS translation now preserves horizontal placement.
- The export payload initially participated in deferred script ordering. It now loads asynchronously at low priority, while an early save waits for completion rather than requiring a second click.
- Mobile directory spacing was refined after screenshot inspection so all eleven chapter labels fit comfortably in the tested 390 by 844 viewport.

## Portability Boundaries

Application asset paths are relative. Hash-based chapter navigation does not require a server router. The multi-file entry uses classic scripts, avoiding external ES-module restrictions under file URLs. The single-file edition embeds its dependencies as inline code and data URLs; it makes no runtime calls to external services.

Vite emits informational warnings about the intentionally external classic export script and preserved relative font URLs. The packaging stage handles these explicitly. Their actual presence and successful runtime loading were verified; these warnings are not concealed 404 failures.

Normal browsing in the tested scenarios produced no unexpected JavaScript errors or external network requests. The test suite deliberately blocks network access for the independent-file checks and deliberately aborts the export resource once to verify its failure branch.

## Not Verified

- No person clicked a native operating-system save dialog. Its success, user cancellation, and permission-denial branches were checked using API test doubles; actual fallback downloads were saved and reopened in all three engines.
- No physical iPhone, Android device, Windows computer, or macOS Safari application was used. Responsive browser viewports and Playwright WebKit are not substitutes for all physical-device testing.
- No claim is made about every hosting provider or restrictive embedding policy. A real nested static directory was tested; a host must allow ordinary JavaScript and file delivery.
- No manual screen-reader certification, physical print inspection, or full animation frame-rate benchmark was performed. A real PDF was generated, and visual/semantic states were inspected.
- No audio, narration, or music is present, so no listening claims are made.
- This is an offline-capable fictional handbook, not a backend authentication system. Its classification labels do not implement actual account security.
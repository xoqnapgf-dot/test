# IMS: research and pre-production decisions

## Task priority

This is a fictional institutional setting and a functional documentation website, not a novel, an anomaly database, a video, or a factual claim that supernatural events exist. Worldbuilding and interface quality have equal priority. The setting is established before implementation. No previous application source or content has been read.

The deliverable must contain substantive Chinese documents, local assets, relative application paths, an installed Node toolchain, a built dist folder, a directly openable HTML entry, and a complete single-file export. Browser permission limits must be respected rather than pretending that a website can silently write into an arbitrary folder.

## Reference reading, round 1

### Table-VideoSOP

Read the repository overview and the complete raw documents `experience/镜头推进与转场.md` and `experience/视觉叙事与连续MG.md`.

- Concrete method learned: retain one object's identity across state changes; establish the starting relationship before moving; preserve a stable reading interval; inspect initial, intermediate, and final states rather than only endpoints.
- Application: the headquarters access diagram will keep the same pillars and lift visible while the entrance opens and descends. Document transitions will finish quickly and leave prose motionless.
- Not copied: the production approval workflow, narration pipeline, character illustrations, camera recipes, and sample timing values. This is a reading interface, not a narrated film.

Source: https://github.com/duoduoler-ops/Table-VideoSOP

### awesome-opus5-5-videos

Read the collection overview and the full raw prompt `prompts/flxrnc-251921.md` (UI Motion Loop Design).

- Concrete method learned: define distinct visual states and keep a persistent object through them; test frames around each state boundary.
- Application: implement a deterministic, user-controlled access sequence and test its closed, raised, open, and lowered states.
- Not copied: the mascot, 14-second loop, colors, spring values, video output, or source prompt text.

Source: https://github.com/yihui-dev/awesome-opus5-5-videos

### Skillry

Read the public collection page. The individual `flxrnc-251921` page could not be fetched. Its corresponding GitHub raw prompt was opened as the alternative. No claim is made that the original video or remake was watched.

- Concrete method learned: compare an intended state with the actual output at the same point instead of judging from implementation claims.
- Application: inspect actual screenshots of the completed site and interactive states.
- Not copied: paid skills, hosted video assets, original artwork, or any template.

Source: https://skillry.dev/ai-videos/opus-5-5

### Prompt Motion

The address opened, but the extraction exposed only advertising copy and no useful motion examples. It provides no usable evidence for this implementation. The complete Table-VideoSOP documents and raw motion prompt above are the alternative sources.

Source: https://prompt-motion.com

### The National Archives design system: sidebar

Read the component guidance and examples.

- Concrete method learned: distinguish document navigation from in-page contents; highlight the current section; move navigation to an accessible small-screen presentation.
- Application: a left document index, a right in-page outline, and a mobile drawer with focus management.
- Not copied: the government branding, component markup, colors, fonts, or page template.

Source: https://design-system.nationalarchives.gov.uk/components/sidebar/

## Research, round 2: facts and technical constraints

### Cultural heritage

Cross-checked Rapa Nui using the UNESCO listing and the park's own Ma'u Henua information. Read UNESCO's Memphis and its Necropolis description. These are cultural heritage sites made by human societies, not evidence of supernatural construction. No disputed dates, statue counts, or speculative origin claims are needed in this setting.

Application: they can be named as research contexts, but being studied by IMS does not imply being anomalous. Local communities, archaeological context, and cultural ownership remain material considerations.

Sources:
- https://whc.unesco.org/en/list/715/
- https://www.rapanuinationalpark.com/en/
- https://whc.unesco.org/en/list/86/

### Country codes

Cross-checked ISO's indexed official explanation, IANA's country-code table, and ISO 3166 references. The ISO page itself failed to fetch; its indexed official excerpt was available, with independent corroboration. CN, CL, EG, and GB are the intended codes; UK is not the assigned ISO alpha-2 code. ZZ is user-assignable, not an official country. Its IMS-specific meaning will be defined explicitly.

Application: `CC-T-NNNN`, with an immutable origin prefix and four or more sequence digits. Facility, present custody, risk, and access level remain separate metadata. ZZ is reserved internally for multinational or unresolved-origin registrations.

Sources:
- https://www.iso.org/iso-3166-country-codes.html
- https://ftp.iana.org/tz/tzdb-2016g/iso3166.tab
- https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2

### Portable build and export

Read Vite production/relative-base guidance and MDN's complete showSaveFilePicker reference, cross-checked with Chrome's File System Access guidance.

- Relative Vite URLs alone do not solve module-script restrictions under file://. A separate classic-script production entry will be generated and tested.
- A save picker requires a user gesture and has limited browser support. It must be called before asynchronous packaging work. Cancellation is not a failure.
- A Blob download is the fallback for unsupported or embedded browsers. The browser controls its destination; no silent arbitrary-folder write is promised.
- The exported HTML must inline code, styles, fonts, and imagery and retain all navigation and interactive behavior.

Sources:
- https://vite.dev/guide/build
- https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker
- https://developer.chrome.com/docs/capabilities/web-apis/file-system-access

## Scope decisions before code

No narration, music, rendered video, live 3D, or custom shaders are needed. Consequently voice, music, Remotion, three.js, and shader-specific references are not used. A lightweight SVG mechanism diagram is more appropriate than a decorative 3D scene for this handbook.

The visual language is charcoal, pale mineral text, restrained mint, precise mono labels, and generous document spacing. The hero is a continuous forest-and-stone image, not a card. Three purposeful motions: first-load visual reveal, short document navigation transition, and the user-controlled headquarters access sequence. Reduced-motion users receive stable states.

## Setting invariants

1. IMS is a worldwide treaty-based research and monitoring institute, not a religion, a world government, or an army.
2. Most work concerns history, folklore, reported phenomena, places, and objects. A project is an administrative research unit, not a declaration that the supernatural is real.
3. The world contains bounded anomalies, never human-extinction or reality-ending mechanisms. No infinite escalation, contagious apocalypse, or universal memory erasure exists.
4. Emergency IMS instructions can override local and national orders within a defined incident scope. Time limits, review, restitution, and termination are mandatory. This authority derives from the fictional compact, not real international law.
5. Three staff access levels, four operational risk levels, four primary project types, and explicit evidence states are independent of each other.
6. The headquarters is an ordinary, physically finite underground building hidden in a forest. A manufactured altar-like circular platform and rising stone-clad columns conceal an access lift. It is not a teleportation portal or proof of ancient supernatural origins.
7. An independent maintenance/logistics route, fire exits, ventilation, drainage, and redundant power prevent the scenic entrance from becoming an architectural contradiction.
8. The handbook contains no invented individual anomaly files, named protagonists, or novel excerpts. Number examples are explicitly format examples only.

## Document architecture

Eleven complete chapters: organization overview; mission and principles; organization; authority and boundaries; personnel and access; research scope; classification and identifiers; research and response; headquarters and facilities; terminology and writing rules; revision and document control.

Setting text remains in-universe. Implementation notes, real source attribution, and verification limitations belong in the accompanying documentation, not as immersion-breaking notices inside institutional prose.
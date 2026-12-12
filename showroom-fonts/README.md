# Showroom offline font bundle

The exhibition pages now use this locally hosted font bundle instead of reaching out to Google Fonts at runtime. Each affected project links to `../showroom-fonts/fonts.css`; keep this shared folder beside the project folders when publishing or moving the showcase.

The bundle contains the families used by localized showcase pages: Caveat, Cinzel, Cormorant Garamond, DM Sans, IBM Plex Mono, Instrument Serif, JetBrains Mono, Long Cang, Ma Shan Zheng, Noto Sans JP, Noto Sans SC, Noto Serif SC, and Special Elite. Noto Sans JP is provided with the complete Unicode-range subset set for regular weight, so arbitrary Japanese text in the bilingual Suno tool does not depend on system fonts. Noto/brush font files include their Unicode-range subsets so browsers request only the characters used by the displayed page. The service worker stores the stylesheet and caches font files as they are requested, for repeat/offline visits.

Assets were downloaded from the pinned `@fontsource` npm packages listed in [LICENSES.md](LICENSES.md). The font licenses are included there. Font asset filenames are package-prefixed and referenced locally from `fonts.css`.

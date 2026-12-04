# audio/
No audio files. The soundscape is synthesised in `src/audio.ts`:
- wind — looping pink-noise buffer through a drifting band-pass; louder at night and when the shells are open
- bellows — the same noise through a second band-pass whose gain follows `sin(crank)` and whose centre frequency drops on the exhale half
- hearth — 38/57/71 Hz oscillators through a 160 Hz low-pass, gain follows heat
- dew drips — short decaying sine pings (900–2500 Hz) while the Lung is in flow
Audio starts only after the first user click (autoplay policy). `M` mutes.

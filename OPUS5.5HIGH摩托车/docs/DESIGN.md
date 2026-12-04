# HEATWAVE — Outlaw Moto (motorcycle edition)

Browser prototype of the Heatwave PRD, re-themed around a motorcycle. Purpose: validate the core loop
(drive → bait → cops crash → escalate → busted → instant restart) on phone and desktop before porting
to Unity. Everything is procedural (geometry, textures, audio) so the build has zero external assets.

## 1. Task focus

This is a game / interaction / visual-design task. Research effort went into: arcade vehicle feel,
interception AI, mobile rendering budgets, toon rendering technique and juice. Facts that were checked:

| Topic | Source checked | Used as |
|---|---|---|
| Lean angle `tan θ = v²/(r·g)` → since `v²/r = v·ω`, `θ = atan(v·ω/g)` | PhysicsForums thread, livephysics MotoGP sheet, azcalculator (3 sources agree) | Bike visual lean, ×1.15 exaggeration, clamped to ~43° |
| Toon `gradientMap` must use `NearestFilter` | three.js MeshToonMaterial docs | 4-step gradient DataTexture |
| `mergeGeometries` / `mergeVertices` exports | three.js `BufferGeometryUtils.js` source | Vertex-coloured merged meshes + smooth-normal outline hulls |
| Pooling over Instantiate/Destroy | Unity blog (mobile optimisation), Unity Learn Trash Dash, MDPI 2022 paper | Every cop, particle, skid and popup is pooled |
| TopDown Engine ships MMFeedbacks + Nice Touch | topdown-engine.moremountains.com | Unity port mapping (section 6) |
| Smashy Road / PAKO genre conventions (constant motion, cops crash into each other, simple steer) | Smashy Road wiki/guide pages, PAKO Steam reviews | Pacing reference only; nothing copied |

## 2. Reference notes (method → how used → what was NOT copied)

**Table-VideoSOP — 镜头推进与转场 / 视觉叙事与连续MG**
- Method: every camera move needs a subject and a landing point; shake is "a reaction to a concrete
  impact, with a trigger and a decay, never filler"; give each change enough time relative to its size.
- Used: camera shake is trauma-based (squared, decays ~1.5/s), only triggered by impacts; zoom impulse
  only on 3+ chains; title "attract mode" is a live continuous scene rather than a static card;
  banners stay on screen ≥1.2 s so they can be read.
- Not copied: the video-production workflow (scripts, dubbing, Remotion pipeline) — not relevant to a game.

**awesome-opus5-5-videos / skillry.dev**
- Method: strong entries define a single clear visual system + continuous motion, and describe the
  tech stack explicitly (Three.js + Canvas + Web Audio).
- Used: one coherent toy-diorama style, a live 3D background behind every menu, synthesized Web Audio.
- Not copied: no prompt, layout or art style was reused.

**three.js examples / docs**
- Method: `MeshToonMaterial` + gradient map; InstancedMesh for many identical objects; `onBeforeCompile`
  chunk injection to keep built-in lighting/shadows while changing colour.
- Used: all props/vehicles are toon shaded; particles/skids/debris are InstancedMesh (1 draw each);
  ground uses chunk injection so it still receives shadows.
- Not copied: OutlineEffect post-pass (too costly on mobile) → replaced with inverted-hull outlines.

**The Book of Shaders (ch. 11 Noise) + LYGIA**
- Method: value noise = random at integer lattice + smooth (cubic) interpolation; fBm = octave sum;
  noise used to modulate shapes and as a distance field.
- Used: ground shader = value-noise fBm sand tint, sine ripples warped by noise, noise-eroded
  abandoned highway, cracked dry wash.
- Not copied: LYGIA is not bundled (licence is Prosperity / non-commercial); the ~15 lines needed were
  written by hand.

**THREE-CustomShaderMaterial**
- Method: extend a lit base material with your own shader output (`csm_DiffuseColor`) instead of
  writing a full ShaderMaterial.
- Used: the same idea, implemented directly via `onBeforeCompile` (no extra dependency).

## 3. What changed for the motorcycle version

| Car PRD | Moto edition |
|---|---|
| Car hull | Bike + rider "HULL"; lighter mass (gets knocked around more), fragile but nimble |
| Drift | Rear-wheel power-slide: grip drops with speed × steer, single skid track, rooster-tail dust |
| — | **Bike-only gaps**: rock pairs 2.6 m apart. Bike (Ø1.7 m) fits, cruisers (Ø4 m) do not → lure cops through |
| — | **Ramps**: jumps over low props / other vehicles; cops that follow fly and crash |
| Elite: Interceptor | **Moto Interceptor**: police bike, faster than the player, sharp steering, 45 HP glass cannon |
| — | Lean: physically-derived lean angle, rider leans further, wheelie pitch under hard acceleration |

## 4. Systems

- **Arcade physics**, fixed 60 Hz step. Velocity is split into forward / lateral components each step;
  lateral is decayed by `grip × lerp(1, driftFactor, speed·steer)` → natural slides at speed.
- **Police AI**: target = player + playerVel × T (T scales with distance and wanted level, elite
  predicts more), plus optional flank offset. Avoids only "obvious" obstacles (mesas, buildings, walls),
  re-evaluated every 0.2 s (so it reacts late), ignores rocks/barrels/cacti/other cops (by personality),
  lower grip than the player → overshoots turns. Stuck detection → reverse.
- **Destruction**: cops have HP; damage from obstacle impact speed, cop–cop impact, explosions.
  Wrecks stay on the field for ~5 s as heavy obstacles → chain pileups.
- **Hazards**: explosive barrels (radius 9 m, chain-react), destructible cacti/fences, tumbleweeds.
- **Wanted**: heat = survival seconds + score × 0.004. Thresholds 0/20/45/80/120. Cop counts 2/4/6/8/11,
  elites from level 4. Past level 5 heat keeps raising speed and count (cap 12 active) → eventually
  impossible, as specified.
- **Score**: +10/s, smash 250 / 600 / 1000 / 2000 (chain), near miss +100, drift variable, big air,
  barrels, props. All values live in `src/game/config.ts`.
- **Juice**: physics impulse + debris + sparks + smoke + flash + shockwave + shake + 70 ms hit-stop +
  sound + popup on every cop destruction; slow-motion on bust.
- **Mobile**: merged vertex-coloured meshes (1 draw per vehicle body), InstancedMesh for all FX,
  adaptive quality (pixel ratio → shadow size → shadows off) when frame time > 22 ms.

## 5. Controls

- Joystick (default): floating stick wherever the thumb lands; bike turns toward the stick direction.
- Drag: relative horizontal drag from the touch-down point steers left/right.
- Sides: hold left / right half of the screen.
- Desktop: A/D or ←/→, mouse drag also works. P / Esc pause. Enter / R restart.
- Lifting the finger keeps the bike going straight (no loss of control).

A live **TUNE** panel exposes the PRD's inspector variables (Acceleration, Max Speed, Turn Speed, Turn
Curve, Lateral Grip, Drift Factor, Mass, Collision Force, Drag, Angular Drag, Recovery Speed + cop speed /
prediction / turn). Values persist in localStorage.

## 6. Unity / TopDown Engine port mapping

| Prototype module | Unity target |
|---|---|
| `Game.drive()` | `VehiclePhysics` on a Rigidbody (no WheelColliders). Same fwd/lateral split in FixedUpdate. Tuning = serialized fields / ScriptableObject |
| `Game.copAI()` | `PoliceAI` MonoBehaviour. TopDown Engine's AIBrain could host it, but its character controller (`TopDownController3D`) is built for characters, so a custom Rigidbody vehicle controller is recommended |
| `fx.ts` pools | MoreMountains object poolers (MMTools) or a small custom pool |
| shake / hit-stop / flash | MMFeedbacks (camera shake, freeze frame, flash) — included with TopDown Engine |
| joystick | Nice Touch joystick (bundled with TopDown Engine) |
| `audio.ts` | AudioManager + real samples; siren layering per wanted level |

*Not verified*: exact MMTools pooler class names were not re-checked against the installed package
version — confirm in the project before relying on them.

## 7. Review pass (bugs found by reading the code, then fixed)

| Issue | Fix |
|---|---|
| Bike pinned against a wall at ~0 m/s could not rotate (turn rate ∝ forward speed) → soft-lock | 0.35 low-speed pivot floor in `drive()` |
| Bike only ~27 px long on a 390 px phone at 30–38 m view width | framing 25–31 m, bike visuals ×1.2 (physics collider unchanged) |
| Thumb still held through the bust → lifting it restarted instantly | restart requires pointer-down **and** up on the BUSTED screen, timestamp-guarded |
| Esc closing the Tune sheet also resumed the game | pause requests ignored while the sheet is open |
| Hit-flash / charred / siren shaders compiled on first use → hitch at the first kill | `renderer.compile()` pre-warm at startup |
| Light units over-exposed lit faces (≈1.13× albedo) | sun 2.0 + hemi 1.1 → ≈1.0× lit, ≈0.35× in shadow |
| Car circle collider let cruisers "almost" fit the bike gaps / looked like invisible walls | cruisers use a 2-circle capsule (width 2.4); gaps are 2.2 m |

## 8. Verification status (honest)

- Verified: TypeScript strict compile + production build (`npm run build`), output is a single
  self-contained `dist/index.html` (no external URLs; favicon is a data URI) so it opens from disk or any static host.
- Verified by reasoning/arithmetic only: lean formula, turn radii (≈11.8 m at top speed full lock,
  ≈3 m at 10 m/s), kill thresholds (cruiser dies to a ≈15 m/s head-on obstacle impact, interceptor ≈5 m/s),
  camera framing maths, light exposure.
- **Not verified** in this environment (no browser, GPU, phone or speakers available to the agent):
  actual rendering/screenshots, touch feel on a physical phone, device frame rate / thermals, and audio.
  Audio levels were set by gain-staging reasoning (voices → SFX 0.9 / music 0.3 → master 0.85 →
  compressor), not by listening. These are the first things to check on device (PRD milestone 6).

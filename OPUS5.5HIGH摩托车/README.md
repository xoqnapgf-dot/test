# HEATWAVE · Outlaw Moto

One-thumb motorcycle police-chase arcade prototype (portrait, mobile-first, works on desktop).
You can't attack — lure the cops into rocks, walls, explosive barrels and each other.

## Run

```bash
npm install
npm run dev      # local dev server
npm run build    # → dist/index.html (single self-contained file, no external assets)
```

`dist/index.html` can be opened directly from disk or dropped on any static host.

## Controls

| | |
|---|---|
| Phone | **STICK** (default): thumb anywhere, point where to ride · **DRAG**: slide left/right · **SIDES**: hold left/right half |
| Desktop | A / D or ← / →, mouse drag also works · P / Esc pause · Enter / R restart |

The bike accelerates by itself. Lift your thumb and it keeps riding straight.

## Gameplay cheatsheet

- Cops predict where you're going and try to cut you off — turn late and they overshoot.
- Rock pairs with a narrow gap are **bike-only**: cruisers that follow you through crash.
- Ramps launch you over barriers and props; cops that follow fly and faceplant.
- Red barrels explode (and chain-react). Wrecks stay on the field for a few seconds → pileups.
- Chains: 250 → 600 → 1,000 → 2,000 per cop. Near misses, drifts and big air also score.
- 5 wanted levels; past level 5 the heat keeps rising until it's impossible.

## Tuning

Title screen ⚙ or Pause → **TUNE** exposes the PRD inspector variables (acceleration, max speed,
turn speed/curve, lateral grip, drift factor, mass, collision force, drag, angular drag, recovery speed)
plus cop speed / prediction / turn rate. Values persist locally.

## Code map

```
src/game/config.ts   all tunables + score/wanted tables
src/game/Game.ts     loop, arcade physics, police AI, collisions, scoring, camera juice, input, overlay
src/game/arena.ts    hand-designed desert arena, noise ground shader, colliders, destructible props
src/game/models.ts   toon materials, merged vertex-colour vehicles, outline hulls
src/game/fx.ts       instanced particle / debris / skid / shockwave pools
src/game/audio.ts    synthesized engine, squeal, sirens, impacts, adaptive music
docs/DESIGN.md       research notes, design decisions, Unity / TopDown Engine port mapping, verification status
```

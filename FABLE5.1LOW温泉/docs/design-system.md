# Design System — THE AQUIFER LUNG / 息泉

**World name:** Ashkelen Pan (阿什凯伦盐原)
**One-line concept:** A ceramic lung the size of a temple breathes the desert night and exhales water.

## Five visual keywords
`thrown stoneware` · `cast bronze gone green` · `blown glass full of dew` · `salt crust` · `cold dawn after heat`

## Silhouette language
- **Primary silhouette:** a tall, slightly top-heavy *urn / seed-pod* standing on a wide, low, stepped basin. Vertical mass, horizontal base. Readable at 300 m.
- **Secondary structures:** radial symmetry of 12 (shells), 6 (bellows), 8 (veins). All ribs, fins, channels and terraces radiate from the flue axis — the whole site is one plan drawing.
- **Micro detail:** glaze crackle, iron-speckle in the glaze, dust settling on upward faces, verdigris pooling in crevices, bright bronze on rubbed edges, rivets in bands, stitch rows on hide, salt efflorescence at every waterline, droplets as discrete beads not spray.

## Material families (all procedural, no downloaded textures)
| Family | Base | Roughness | Special |
|--------|------|-----------|---------|
| Ghessari glazed stoneware | cream-ochre glaze `#d9b98a` over iron body `#6b4a33` | 0.25 glaze / 0.8 bare body on edges | custom crackle + dust shader |
| Cast bronze | `#8a5a2b` metal | 0.35 polished edges → 0.7 patina | custom patina shader: verdigris `#4f8a7a` in cavities, bright edge wear |
| Blown glass / dew | clear, tint `#cfe8e4` | 0.05 | transmission, thickness, droplet instancing |
| Oiled hide (bellows) | `#4a2e22` | 0.75, sheen | pleat shading, stitch rows |
| Salt & stone | `#e8dfd0` crust / `#9c8a74` sandstone | 0.9 | voronoi crack shader, wet darkening near water |
| Ember / heat | `#ff7a2a` → `#ffd38a` | — | pulsing emissive, only visible through vents and seams |

## Colour system
- **Primary:** ochre-cream `#d9b98a`
- **Secondary:** verdigris `#4f8a7a`
- **Material neutrals:** sandstone `#9c8a74`, iron body `#6b4a33`
- **Emission:** ember amber `#ff8c3a` (hearth), dew-cyan `#9fe3d8` (only in moonlight on glass)
- **UI:** ink `#1b1612` on parchment `#efe4d0` by day, parchment type on ink by night. Hairline rules, no fills, no rounded glass cards.

## Lighting
- **Day (Scorch):** sun 55° elevation, from the south-west, 5600 K, hard shadows, warm haze on the horizon, bleached sky.
- **Night (Breath):** moon 35° elevation from the north-east, 9000 K steel-blue key, hearth amber as a second warm key from *inside* the object, low cold ground fog in the basin.
- Rim separation comes from the opposite horizon glow; contact shadows from SSAO + high-res shadow map.

## Era / civilisation feel
Pre-industrial high craft. No screens, no steel, no plastic, no straight-line "tech lines". Everything is thrown, cast, blown or stitched.

## Forbidden clichés
black-and-neon, hexagons, floating random geometry, meaningless particles, glowing circuit lines, gears as decoration, wet-plastic surfaces everywhere, heavy bloom, glass UI cards, SaaS dashboards.

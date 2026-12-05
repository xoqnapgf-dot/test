/**
 * Palette sampled from reference/pip_sheet.png swatches with Pillow.
 * Sheet size 1312×1199. Swatch centers at y=1059:
 *   Cream #F1E6D4, Soft Yellow #F5CA59, Muted Orange #DF753C,
 *   Graphite #565655, Dusty Brown #7B6555, Mint Blue #9EC4B9.
 * Darker metals are derived (the swatch graphite is a mid tone; the
 * sheet's arms, tires and visor read darker). Sprout green is not on
 * the sheet — it is the emotional prop, tuned to sit with the cream.
 */
export const palette = {
  cream: "#F1E6D4",
  softYellow: "#F5CA59",
  mutedOrange: "#DF753C",
  graphite: "#565655",
  dustyBrown: "#7B6555",
  mint: "#9EC4B9",

  creamHi: "#FFF8EC",
  creamShadow: "#D4C0A2",
  creamDeep: "#BBA888",
  yellowDeep: "#E2B03A",
  orangeDeep: "#C45E2A",
  graphiteMid: "#3C3C3A",
  graphiteDeep: "#2A2A28",
  tire: "#1A1B1C",
  visor: "#121418",
  eye: "#F7E8C6",
  pupil: "#1C1814",
  dirt: "#7B6555",
  sprout: "#7DAA62",
  sproutDeep: "#4E7A45",
  sproutGlow: "#C6E8A8",
  blush: "#E7A08C",
  skyPrompt: "#E9F3F0",
} as const;

export type Palette = typeof palette;

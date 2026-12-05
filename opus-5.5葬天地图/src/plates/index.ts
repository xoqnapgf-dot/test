import { OUTER } from "./outer";
import { INNER } from "./inner";
import type { PlateDef } from "./types";

export const PLATES: Record<string, PlateDef> = { ...OUTER, ...INNER };
export type { PlateDef, Box } from "./types";

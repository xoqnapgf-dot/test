export { seg, smooth, smoother, clamp, lerp, noise1, noise2, TAU, easeOut, easeIn, easeInOut, easeOutBack, bump, pulse, rng, freezeLag, fract } from '../kit/math';
import { hash1 } from '../kit/math';
export const jitter = (i: number) => hash1(i) * 2 - 1;

// quick determinism / continuity check via the built bundle is hard; inspect generated data with tsx-like import using vite build not needed.
import { readFileSync } from 'fs';
const src = readFileSync('src/lib/market.ts','utf8');
console.log(src.length, src.includes('布朗桥'), src.includes('sessionBase'));

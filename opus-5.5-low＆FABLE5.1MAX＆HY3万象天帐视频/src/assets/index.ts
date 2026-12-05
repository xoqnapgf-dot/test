// All binary assets live as base64 text chunks (src/assets/pack/*.json, src/fonts/*.css),
// so the built index.html is fully self-contained: no external files, no broken links.
const chunks = import.meta.glob('./pack/*.json', { eager: true, import: 'default' }) as Record<string, Record<string, string>>;
const IMAGES: Record<string, string> = {};
const AUDIO: Record<string, string> = {};
for (const [k, v] of Object.entries(chunks)) Object.assign(k.includes('/img-') ? IMAGES : AUDIO, v);

export const IMG = (name: string): string => IMAGES[name] ?? '';
export const AUD = (file: string): string => AUDIO[file] ?? '';

import data from "../data/media.json";

const embedded: Record<string, string> = data;
const urls = new Map<string, string>();

/** All shipped media live in the bundle. Audio gets a compact, seekable blob URL. */
export function asset(path: string): string {
  const value = embedded[path];
  if (!value) throw new Error(`Missing packaged asset: ${path}`);
  if (!path.startsWith("audio/")) return value;
  const existing = urls.get(path);
  if (existing) return existing;
  const comma = value.indexOf(",");
  const binary = atob(value.slice(comma + 1));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
  urls.set(path, url);
  return url;
}
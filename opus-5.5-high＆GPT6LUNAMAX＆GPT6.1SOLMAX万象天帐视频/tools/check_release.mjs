import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const media = JSON.parse(readFileSync("src/data/media.json", "utf8"));
const manifest = JSON.parse(readFileSync("public/asset-manifest.json", "utf8"));
for (const [name, expected] of Object.entries(manifest)) {
  if (!media[name]?.startsWith(`data:${expected.mime};base64,`)) throw Error(`Missing inline asset: ${name}`);
  const bytes = Buffer.from(media[name].split(",")[1], "base64");
  if (bytes.length !== expected.bytes || createHash("sha256").update(bytes).digest("hex") !== expected.sha256) throw Error(`Corrupt inline asset: ${name}`);
}
if (!existsSync("dist/index.html")) throw Error("Run npm run build first.");
const html = readFileSync("dist/index.html", "utf8");
if (/<script\b[^>]*\bsrc\s*=/i.test(html)) throw Error("The release still loads an external script.");
if (/<link\b[^>]*href=["'](?!data:)/i.test(html)) throw Error("The release still loads an external stylesheet or icon.");
for (const name of Object.keys(media)) if (!html.includes(media[name])) throw Error(`Asset was not included in release: ${name}`);
console.log(`Release OK: ${Object.keys(media).length} inline assets, ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MiB standalone HTML.`);
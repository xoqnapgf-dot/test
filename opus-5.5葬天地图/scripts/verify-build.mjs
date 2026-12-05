/** Run after npm run build: node scripts/verify-build.mjs */
import { readFile, readdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const errors = [];
const ok = (condition, message) => { if (!condition) errors.push(message); };

async function walk(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const url = new URL(entry.name + (entry.isDirectory() ? "/" : ""), dir);
    if (entry.isDirectory()) files.push(...await walk(url));
    else files.push(url);
  }
  return files;
}
async function exists(url) {
  try { await access(url); return true; } catch { return false; }
}
async function resolvesLocal(from, specifier) {
  const base = new URL(specifier, from);
  const candidates = [base];
  for (const ext of [".ts", ".tsx", ".js", ".jsx", ".css", ".json"]) {
    candidates.push(new URL(base.href + ext));
    candidates.push(new URL("./index" + ext, base.href.endsWith("/") ? base : new URL(".", base)));
  }
  for (const candidate of candidates) if (await exists(candidate)) return true;
  return false;
}

const sourceFiles = await walk(new URL("src/", root));
let importCount = 0;
for (const file of sourceFiles) {
  if (!/\.(tsx?|css)$/.test(file.pathname)) continue;
  const text = await readFile(file, "utf8");
  const specifiers = new Set();
  for (const match of text.matchAll(/(?:\bfrom\s*|\bimport\s*|\bimport\s*\(\s*)["'](\.[^"']+)["']/g)) {
    specifiers.add(match[1]);
  }
  if (file.pathname.endsWith(".css")) {
    for (const match of text.matchAll(/url\(\s*["']?([^"')]+)/g)) {
      const value = match[1].trim();
      if (!/^(?:data:|#|https?:|\/\/)/.test(value)) specifiers.add(value);
    }
  }
  for (const specifier of specifiers) {
    importCount++;
    if (!await resolvesLocal(file, specifier)) {
      errors.push(`Unresolved local resource: ${path.relative(fileURLToPath(root), fileURLToPath(file))} -> ${specifier}`);
    }
  }
}

const media = await readFile(new URL("src/assets/media.ts", root), "utf8");
const signatures = {
  frontis: { mime: "image/jpeg", magic: [0xff, 0xd8, 0xff] },
  paper: { mime: "image/jpeg", magic: [0xff, 0xd8, 0xff] },
  lotus: { mime: "image/webp", magic: [0x52, 0x49, 0x46, 0x46] },
  serif400: { mime: "font/woff2", magic: [0x77, 0x4f, 0x46, 0x32] },
  serif700: { mime: "font/woff2", magic: [0x77, 0x4f, 0x46, 0x32] },
  brush: { mime: "font/woff2", magic: [0x77, 0x4f, 0x46, 0x32] },
};
for (const [name, spec] of Object.entries(signatures)) {
  const match = media.match(new RegExp(`const ${name} = "data:${spec.mime};base64,([A-Za-z0-9+/=]+)";`));
  ok(Boolean(match), `Missing embedded asset: ${name}`);
  if (!match) continue;
  const bytes = Buffer.from(match[1], "base64");
  ok(bytes.length > 1000, `Embedded asset is too small: ${name}`);
  ok(spec.magic.every((byte, i) => bytes[i] === byte), `Invalid asset signature: ${name}`);
  if (name === "lotus") ok(bytes.subarray(8, 12).toString("ascii") === "WEBP", "Invalid WebP container.");
}

const distURL = new URL("dist/index.html", root);
ok(await exists(distURL), "dist/index.html is missing; run npm run build first.");
if (await exists(distURL)) {
  const html = await readFile(distURL, "utf8");
  ok(html.includes("葬天殇"), "Built HTML has the wrong title.");
  ok(html.includes("data:image/jpeg;base64,"), "Built HTML has no embedded JPEG.");
  ok(html.includes("data:image/webp;base64,"), "Built HTML has no embedded WebP.");
  ok(html.includes("data:font/woff2;base64,"), "Built HTML has no embedded fonts.");
  ok(!/\.\/assets\/(?:fonts\/|paper\.jpg|frontis\.jpg|lotus\.webp)/.test(html), "Built HTML still references derived asset files.");
  const tags = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
  for (const match of tags.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
    ok(/^(?:data:|#)/.test(match[1]), `External HTML resource remains: ${match[1]}`);
  }
  ok(!/<script\b[^>]*\bsrc\s*=/i.test(tags), "Built HTML still needs an external JavaScript file.");
  console.log(`Built HTML: ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB.`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`PASS: ${importCount} local imports, 6 embedded media assets, and self-contained dist/index.html.`);
}

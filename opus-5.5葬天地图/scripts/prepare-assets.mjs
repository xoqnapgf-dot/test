/**
 * Prepare self-contained media from the original assets in this project.
 * Run from the project directory: node scripts/prepare-assets.mjs
 * Ordinary Vite builds do NOT need this step: src/assets/media.ts is included.
 * No Python, global tools, absolute asset URLs, or network access are required.
 */
import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import subsetFont from "subset-font";

const srcURL = new URL("../src/", import.meta.url);
const rawURL = new URL("../src/assets/raw/", import.meta.url);
const fontsURL = new URL("../assets/font-sources/", import.meta.url);
const outputURL = new URL("../src/assets/media.ts", import.meta.url);

async function collectText(dir) {
  let text = "";
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const url = new URL(entry.name + (entry.isDirectory() ? "/" : ""), dir);
    if (entry.isDirectory()) {
      if (entry.name !== "assets" && entry.name !== "node_modules") text += await collectText(url);
    } else if (/\.(tsx?|css|html)$/.test(entry.name)) {
      text += await readFile(url, "utf8");
    }
  }
  return text;
}

function dataURI(buffer, mime) {
  if (!buffer?.length) throw new Error(`Empty asset: ${mime}`);
  return `data:${mime};base64,${buffer.toString("base64")}`;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

try {
  const sourceText = (await collectText(srcURL)) +
    (await readFile(new URL("../index.html", import.meta.url), "utf8")) +
    " 0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ" +
    "·—…⋯「」『』，。、；：！？（）《》〈〉“”‘’→←↑↓›‹▲▼×+−-/|%.,:;!?()[]";
  const characters = [...new Set([...sourceText].filter((c) => c.codePointAt(0) >= 32))].sort().join("");

  console.log(`Preparing embedded media; font coverage: ${characters.length} characters.`);
  const frontis = await sharp(fileURLToPath(new URL("frontis.png", rawURL)))
    .resize({ width: 1600, withoutEnlargement: true })
    .jpeg({ quality: 76, progressive: true, mozjpeg: true })
    .toBuffer();
  const paper = await sharp(fileURLToPath(new URL("paper.png", rawURL)))
    .resize(1280, 1280, { fit: "cover" })
    .jpeg({ quality: 78, progressive: true, mozjpeg: true })
    .toBuffer();

  // Key the indigo background out of the gold lotus, retaining its fine lines.
  const { data: pixels, info } = await sharp(fileURLToPath(new URL("lotus.png", rawURL)))
    .resize(1000, 1000, { fit: "cover" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rs = [], gs = [], bs = [];
  for (let y = 0; y < Math.min(60, info.height); y++) {
    for (let x = 0; x < Math.min(60, info.width); x++) {
      const i = (y * info.width + x) * info.channels;
      rs.push(pixels[i]); gs.push(pixels[i + 1]); bs.push(pixels[i + 2]);
    }
  }
  const backgroundLuminance = (median(rs) + median(gs) + median(bs)) / 3;
  const keyed = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0; i < pixels.length; i += info.channels) {
    const luminance = (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
    const alpha = Math.pow(Math.max(0, Math.min(1,
      (luminance - backgroundLuminance - 8) / (200 - backgroundLuminance)
    )), 0.85);
    const j = (i / info.channels) * 4;
    keyed[j] = 236; keyed[j + 1] = 206; keyed[j + 2] = 140;
    keyed[j + 3] = Math.round(alpha * 255);
  }
  const lotus = await sharp(keyed, {
    raw: { width: info.width, height: info.height, channels: 4 },
  }).webp({ quality: 82, effort: 6 }).toBuffer();

  const serifSource = await readFile(new URL("noto-serif-sc.ttf", fontsURL));
  const brushSource = await readFile(new URL("ma-shan-zheng.ttf", fontsURL));
  const fontOptions = {
    targetFormat: "woff2",
    preserveNameIds: [0, 1, 2, 3, 4, 5, 6, 13, 14],
    noHinting: true,
  };
  const [serif400, serif700, brush] = await Promise.all([
    subsetFont(serifSource, characters, { ...fontOptions, variationAxes: { wght: 400 } }),
    subsetFont(serifSource, characters, { ...fontOptions, variationAxes: { wght: 700 } }),
    subsetFont(brushSource, characters, fontOptions),
  ]);
  for (const font of [serif400, serif700, brush]) {
    if (font.subarray(0, 4).toString("ascii") !== "wOF2") throw new Error("Invalid WOFF2 output.");
  }

  const assets = {
    frontis: dataURI(frontis, "image/jpeg"),
    paper: dataURI(paper, "image/jpeg"),
    lotus: dataURI(lotus, "image/webp"),
    serif400: dataURI(serif400, "font/woff2"),
    serif700: dataURI(serif700, "font/woff2"),
    brush: dataURI(brush, "font/woff2"),
  };
  // Build CSS at runtime from the same constants: do not duplicate font data in the source.
  const fontCssModule = `export const fontCss = [
  '@font-face{font-family:"ZT Serif";src:url("' + serif400 + '") format("woff2");font-weight:400;font-display:swap;}',
  '@font-face{font-family:"ZT Serif";src:url("' + serif700 + '") format("woff2");font-weight:600 900;font-display:swap;}',
  '@font-face{font-family:"ZT Brush";src:url("' + brush + '") format("woff2");font-weight:400;font-display:swap;}',
].join("\\n");`;
  const finalModule = [
    "/* EMBEDDED MEDIA — generated by scripts/prepare-assets.mjs.",
    " * INCLUDED SOURCE ASSET: keep this TypeScript file in every source package.",
    " * It contains all optimized images and subset fonts as data URIs.",
    " * Normal builds need no derived JPG/WebP/WOFF2 files and no network access.",
    " * Font licenses: assets/font-sources/OFL-*.txt (SIL Open Font License 1.1).",
    " */",
    ...Object.entries(assets).map(([name, uri]) => `const ${name} = ${JSON.stringify(uri)};`),
    `export const embeddedAssets = { ${Object.keys(assets).join(", ")} } as const;`,
    "export const frontisUrl = frontis;",
    "export const paperUrl = paper;",
    "export const lotusUrl = lotus;",
    fontCssModule,
    "",
  ].join("\n");
  await writeFile(outputURL, finalModule, "utf8");
  console.log(`Wrote ${path.relative(process.cwd(), fileURLToPath(outputURL))}: ${(Buffer.byteLength(finalModule) / 1024 / 1024).toFixed(2)} MB.`);
  console.log("All six media assets are embedded. Run npm run build normally.");
} catch (error) {
  console.error("Asset preparation failed:", error instanceof Error ? error.message : error);
  console.error("This optional script needs the original images and font sources; normal builds use the included media.ts.");
  process.exitCode = 1;
}

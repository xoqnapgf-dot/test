import embeddedAssets from "./data/embedded-assets.json";

const assets = embeddedAssets as Record<string, string>;

export function asset(relativePath: string) {
  return assets[relativePath] ?? relativePath;
}

export function illustration(name: string) {
  return asset(`./images/${name}.jpg`);
}

export const embeddedFontCss = `
@font-face {
  font-family: 'Archive Serif';
  src: url('${asset("./fonts/archive-serif.woff2")}') format('woff2');
  font-style: normal;
  font-weight: 200 900;
  font-display: swap;
}
@font-face {
  font-family: 'Archive Sans';
  src: url('${asset("./fonts/archive-sans.woff2")}') format('woff2');
  font-style: normal;
  font-weight: 100 900;
  font-display: swap;
}
@font-face {
  font-family: 'Archive Roman';
  src: url('${asset("./fonts/archive-roman.woff2")}') format('woff2');
  font-style: normal;
  font-weight: 400 900;
  font-display: swap;
}`;

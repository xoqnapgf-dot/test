// Public links for the CSS copy button and glyphs beyond the embedded specimen.
export function specimenCss(family: string, weight = 400): string {
  const slug = family.toLowerCase().replace(/\s+/g, '-');
  const path = slug === 'chiron-sung-hk'
    ? '@fontsource-variable/chiron-sung-hk/index.css'
    : `@fontsource/${slug}/${weight}.css`;
  return `https://cdn.jsdelivr.net/npm/${path}`;
}

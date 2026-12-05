import { useEffect, useState, type ImgHTMLAttributes } from "react";

/* ---------- fonts: injected at runtime so the URLs stay document-relative (./fonts/...) ---------- */
export function injectFonts() {
  if (document.getElementById("bzb-fonts")) return;
  const css = `
@font-face{font-family:"BZB Serif";src:url("./fonts/serif-regular.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
@font-face{font-family:"BZB Serif";src:url("./fonts/serif-bold.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap;}
@font-face{font-family:"BZB Kai";src:url("./fonts/wenkai.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap;}
`;
  const el = document.createElement("style");
  el.id = "bzb-fonts";
  el.textContent = css;
  document.head.appendChild(el);
}

/* ---------- hash router (works from file:// and any static host) ---------- */
export type Route =
  | { name: "home" }
  | { name: "read"; id: string }
  | { name: "yulu" }
  | { name: "notes" };

export function parseHash(h: string): Route {
  const s = h.replace(/^#\/?/, "");
  if (s.startsWith("read/")) return { name: "read", id: s.slice(5) };
  if (s === "yulu") return { name: "yulu" };
  if (s === "notes") return { name: "notes" };
  return { name: "home" };
}
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
export function go(to: string) {
  if (window.location.hash === to) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = to;
  }
}

/* ---------- theme & reading preferences ---------- */
const LS = "bzb-prefs";
export interface Prefs { theme: "paper" | "night"; size: number }
const defaults: Prefs = { theme: "paper", size: 18 };
export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(LS);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return defaults;
}
export function applyPrefs(p: Prefs) {
  document.documentElement.dataset.theme = p.theme;
  document.documentElement.style.setProperty("--reader-size", `${p.size / 16}rem`);
  try { localStorage.setItem(LS, JSON.stringify(p)); } catch { /* ignore */ }
}
export function usePrefs() {
  const [prefs, setPrefs] = useState<Prefs>(() => loadPrefs());
  useEffect(() => { applyPrefs(prefs); }, [prefs]);
  return [prefs, setPrefs] as const;
}

/* ---------- reading progress (per chapter, persisted) ---------- */
const LS_POS = "bzb-last";
export function saveLast(id: string) { try { localStorage.setItem(LS_POS, id); } catch { /* ignore */ } }
export function loadLast(): string | null { try { return localStorage.getItem(LS_POS); } catch { return null; } }

/* ---------- image with .jpg -> .webp fallback (in case a pipeline converts assets) ---------- */
export function Img({ name, alt, ...rest }: { name: string; alt: string } & ImgHTMLAttributes<HTMLImageElement>) {
  const [src, setSrc] = useState(`./images/${name}.jpg`);
  useEffect(() => { setSrc(`./images/${name}.jpg`); }, [name]);
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (src.endsWith(".jpg")) setSrc(`./images/${name}.webp`);
        else if (src.endsWith(".webp")) setSrc(`./images/${name}.png`);
      }}
      {...rest}
    />
  );
}

/* ---------- scroll reveal ---------- */
export function useReveal(deps: unknown[] = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.in)"));
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export function useScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  return p;
}

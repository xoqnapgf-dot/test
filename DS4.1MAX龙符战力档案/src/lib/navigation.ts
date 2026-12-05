/**
 * Navigation helpers.
 *
 * The site intentionally uses hash routes so it can be served from a plain
 * index.html.  These helpers keep every internal link working even when the
 * app is embedded in an iframe or a host rewrites the page URL.
 */

export function isInternalRoute(href: string | null): boolean {
  return Boolean(href && href.startsWith("#/"));
}

export function isPlainAnchor(href: string | null): boolean {
  return Boolean(href && href.startsWith("#") && !href.startsWith("#/"));
}

export function routeToHref(route: string) {
  return route.startsWith("#") ? route : `#${route}`;
}

/** Replace the current hash without firing a hashchange (used by tabs). */
export function replaceHash(href: string) {
  if (!isInternalRoute(href)) return;
  try {
    window.history.replaceState(null, "", href);
  } catch {
    window.location.hash = href;
  }
}

export function scrollToId(id: string, offset = 92) {
  const element = document.getElementById(id);
  if (!element) return false;
  const y = element.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  return true;
}

export function syncPageTab(path: string, key: string, value: string, extra?: Record<string, string>) {
  const params = new URLSearchParams({ [key]: value, ...(extra ?? {}) });
  replaceHash(`#/${path}?${params.toString()}`);
}

export function splitSection(href: string): { route: string; section: string | null } {
  if (!href.startsWith("#")) return { route: href, section: null };
  const raw = href.slice(1);
  const marker = raw.indexOf("#");
  if (marker === -1) return { route: href, section: null };
  const route = `#${raw.slice(0, marker)}` || "#/";
  const section = raw.slice(marker + 1) || null;
  return { route, section };
}


/** After a tab change, keep the new panel visible beneath the sticky bars. */
export function settleTabChange(offset = 78) {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      const tablist = document.querySelector('[role="tablist"]');
      if (!tablist) return;
      const stickyTop = tablist.getBoundingClientRect().top;
      const target = window.scrollY + stickyTop - offset;
      if (window.scrollY > target + 8) {
        window.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
      }
    });
  });
}


/** Set/remove a focus query parameter without adding noisy history entries. */
export function setFocusParam(page: string, id: string | null, keep: Record<string, string> = {}) {
  const params = new URLSearchParams(keep);
  if (id) params.set("focus", id);
  const query = params.toString();
  replaceHash(`#/${page}${query ? `?${query}` : ""}`);
}

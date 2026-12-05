import { useEffect, useMemo, useState } from "react";
import { Layout } from "./components/Layout";
import { SearchOverlay } from "./components/SearchOverlay";
import { navItems, type PageKey } from "./data/content";
import { EvidenceFilterContext, type FilterMode } from "./lib/context";
import { isInternalRoute, isPlainAnchor, scrollToId, splitSection } from "./lib/navigation";
import { OverviewPage } from "./pages/Overview";
import { WorldPage } from "./pages/World";
import { CultivationPage } from "./pages/Cultivation";
import { ArtifactsPage } from "./pages/Artifacts";
import { CharactersPage } from "./pages/Characters";
import { PowerPage } from "./pages/Power";
import { ChroniclePage } from "./pages/Chronicle";
import { SourcesPage } from "./pages/Sources";

interface RouteState {
  page: PageKey;
  query: Record<string, string>;
}

const validPages = new Set(navItems.map((item) => item.key));

function normalizeHash(href: string) {
  const { route, section } = splitSection(href);
  if (!section) return route;
  const params = new URLSearchParams({ section });
  return `${route}${route.includes("?") ? "&" : "?"}${params.toString()}`;
}

function parseHash(rawHash: string): RouteState {
  const raw = rawHash.replace(/^#/, "");
  const [path, queryString = ""] = raw.split("?");
  const candidate = path.replace(/^\/+|\/+$/g, "").split("#")[0];
  const page = (validPages.has(candidate as PageKey) ? candidate : "overview") as PageKey;
  const query = Object.fromEntries(new URLSearchParams(queryString).entries());
  return { page, query };
}

function currentRoute(): RouteState {
  return parseHash(window.location.hash);
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => currentRoute());
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterMode, setFilterMode] = useState<FilterMode>("all");

  useEffect(() => {
    const syncRoute = () => setRoute(currentRoute());
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("popstate", syncRoute);
    return () => {
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("popstate", syncRoute);
    };
  }, []);

  /* Capture every internal link. This keeps navigation working in a
     single-file build, inside an iframe, and when a host rewrites the URL. */
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;

      if (isInternalRoute(href)) {
        event.preventDefault();
        const next = normalizeHash(href);
        if (window.location.hash !== next) {
          try {
            window.history.pushState(null, "", next);
          } catch {
            window.location.hash = next;
          }
        }
        setRoute(parseHash(next));
        return;
      }

      if (isPlainAnchor(href) && href.length > 1) {
        const id = href.slice(1);
        const el = document.getElementById(id) ?? document.getElementById(decodeURIComponent(id));
        if (el) {
          event.preventDefault();
          scrollToId(el.id);
          if (el.id === "main-content") {
            el.focus({ preventScroll: true });
          }
          /* Keep the current hash route intact so refresh/share still lands
             on the same page. The section is only a transient scroll target. */
        }
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const item = navItems.find((entry) => entry.key === route.page) ?? navItems[0];
    document.title = `${item.label} | 龙符·天宪考`;
    if (route.query.section) {
      const section = decodeURIComponent(route.query.section);
      const timer = window.setTimeout(() => scrollToId(section, 96), 120);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [route]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filterValue = useMemo(
    () => ({ mode: filterMode, setMode: setFilterMode }),
    [filterMode]
  );

  const content = (() => {
    switch (route.page) {
      case "world":
        return <WorldPage query={route.query} />;
      case "cultivation":
        return <CultivationPage query={route.query} />;
      case "artifacts":
        return <ArtifactsPage query={route.query} />;
      case "characters":
        return <CharactersPage query={route.query} />;
      case "power":
        return <PowerPage query={route.query} />;
      case "chronicle":
        return <ChroniclePage query={route.query} />;
      case "sources":
        return <SourcesPage query={route.query} />;
      case "overview":
      default:
        return <OverviewPage />;
    }
  })();

  return (
    <EvidenceFilterContext.Provider value={filterValue}>
      <Layout page={route.page} onSearch={() => setSearchOpen(true)}>
        <div key={`${route.page}-${JSON.stringify(route.query)}`} className="page-enter">
          {content}
        </div>
      </Layout>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </EvidenceFilterContext.Provider>
  );
}

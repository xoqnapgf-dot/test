import { useCallback, useEffect, useMemo, useState } from "react";
import { BackToTop, SiteFooter, SiteHeader, type PageId } from "./components/Chrome";
import { SearchDialog } from "./components/SearchDialog";
import { HomePage } from "./pages/HomePage";
import { StagesPage } from "./pages/StagesPage";
import { StageDetailPage } from "./pages/StageDetailPage";
import { AtlasPage } from "./pages/AtlasPage";
import { ArchivePage } from "./pages/ArchivePage";
import { NotesPage } from "./pages/NotesPage";
import { getStage, stages } from "./data/stages";
import { getArchiveSection } from "./data/archive";
import { getTerm } from "./data/glossary";

type Route = {
  page: PageId;
  param?: string;
};

function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, "").split("?")[0];
  if (clean === "" || clean === "/") return { page: "home" };
  const [first, second] = clean.split("/");
  if (first === "stages") {
    if (!second) return { page: "stages" };
    const id = Number(second);
    if (Number.isInteger(id) && id >= 1 && id <= stages.length) return { page: "stages", param: String(id) };
    return { page: "stages" };
  }
  if (first === "atlas") return { page: "atlas", param: second };
  if (first === "archive") return { page: "archive", param: second };
  if (first === "notes") return { page: "notes" };
  return { page: "home" };
}

const titles: Record<PageId, string> = {
  home: "旧神盒世界 · 中文阅读档案",
  stages: "十二阶段 · 旧神盒世界",
  atlas: "概念谱系 · 旧神盒世界",
  archive: "原典库 · 旧神盒世界",
  notes: "阅读说明 · 旧神盒世界",
};

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [searchOpen, setSearchOpen] = useState(false);
  const [archiveQuery, setArchiveQuery] = useState("");
  const [archiveKey, setArchiveKey] = useState(0);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const stageId = route.page === "stages" && route.param ? Number(route.param) : null;
    if (stageId) {
      document.title = `第${["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"][stageId - 1]}阶段 · ${getStage(stageId).title} · 旧神盒世界`;
    } else if (route.page === "archive" && route.param && getArchiveSection(route.param)) {
      document.title = `${getArchiveSection(route.param)?.title} · 原典库 · 旧神盒世界`;
    } else if (route.page === "atlas" && route.param && getTerm(route.param)) {
      document.title = `${getTerm(route.param)?.name} · 概念谱系 · 旧神盒世界`;
    } else {
      document.title = titles[route.page];
    }
  }, [route]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inField = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.tagName === "SELECT";
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "/" && !inField) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openArchiveWithQuery = useCallback((query: string) => {
    setArchiveQuery(query);
    setArchiveKey((value) => value + 1);
    window.location.hash = "#/archive";
  }, []);

  const page = useMemo(() => {
    switch (route.page) {
      case "stages":
        return route.param ? <StageDetailPage stageId={Number(route.param)} /> : <StagesPage />;
      case "atlas":
        return <AtlasPage initialSelected={route.param} />;
      case "archive":
        return (
          <ArchivePage
            key={archiveKey}
            initialSectionId={route.param}
            initialQuery={archiveQuery}
            onClearInitialQuery={() => setArchiveQuery("")}
          />
        );
      case "notes":
        return <NotesPage />;
      default:
        return <HomePage />;
    }
  }, [route, archiveQuery, archiveKey]);

  return (
    <div className="site-shell grain">
      <a
        href="#main-content"
        className="fixed left-3 top-3 z-[100] -translate-y-20 bg-[var(--paper)] px-4 py-2 text-[0.75rem] text-[#0b120d] transition-transform focus:translate-y-0"
      >
        跳到主要内容
      </a>
      <SiteHeader current={route.page} onOpenSearch={() => setSearchOpen(true)} />
      <div id="main-content" key={`${route.page}-${route.param ?? ""}-${archiveKey}`}>
        {page}
      </div>
      <SiteFooter />
      <BackToTop />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} onOpenArchive={openArchiveWithQuery} />
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Briefcase,
  ChevronRight,
  CircleHelp,
  Download,
  GraduationCap,
  LayoutGrid,
  LineChart,
  Menu,
  Newspaper,
  Pause,
  Play,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Trophy,
  X,
} from "lucide-react";
import { GameProvider, useGame } from "./store";
import { UiProvider, useUi, type RouteName } from "./ui";
import { Onboarding } from "./components/Onboarding";
import { OrderTicket } from "./components/OrderTicket";
import { Modal, Sparkline, StockSeal } from "./components/ui";
import { Dashboard } from "./pages/Dashboard";
import { MarketPage } from "./pages/Market";
import { StockDetail } from "./pages/StockDetail";
import { PortfolioPage } from "./pages/Portfolio";
import { NewsPage } from "./pages/News";
import { AcademyPage } from "./pages/Academy";
import { TournamentPage } from "./pages/Tournament";
import { fmt, fmtMoney, fmtPct, marketClock } from "./lib/market";
import type { ToastMsg } from "./store";
import { cn } from "./utils/cn";

const NAV_ITEMS: { route: RouteName; label: string; en: string; icon: typeof LayoutGrid; number: string }[] = [
  { route: "dashboard", label: "总览", en: "Overview", icon: LayoutGrid, number: "01" },
  { route: "market", label: "行情", en: "Market", icon: LineChart, number: "02" },
  { route: "portfolio", label: "持仓", en: "Portfolio", icon: Briefcase, number: "03" },
  { route: "news", label: "情报", en: "Wire", icon: Newspaper, number: "04" },
  { route: "academy", label: "学堂", en: "Academy", icon: GraduationCap, number: "05" },
  { route: "tournament", label: "赛季", en: "Season", icon: Trophy, number: "06" },
];

const PAGE_TITLE: Record<RouteName, { cn: string; en: string }> = {
  dashboard: { cn: "交易总览", en: "Overview" },
  market: { cn: "行情中心", en: "Market" },
  portfolio: { cn: "我的持仓", en: "Portfolio" },
  news: { cn: "市场情报", en: "Wire" },
  academy: { cn: "投资学堂", en: "Academy" },
  tournament: { cn: "模拟赛季", en: "Season" },
  stock: { cn: "个股研究", en: "Research" },
};

export default function App() {
  return (
    <GameProvider>
      <UiProvider>
        <Shell />
      </UiProvider>
    </GameProvider>
  );
}

function Shell() {
  const { account, portfolio, clock, date, weekday } = useGame();
  const { route, menuOpen, setMenuOpen, settingsOpen, setSettingsOpen } = useUi();
  const [searchOpen, setSearchOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [reportSession, setReportSession] = useState<number | null>(null);
  const reportSeen = useRef<number>(clock.session);
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setBellOpen(false);
  }, [route, setMenuOpen]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!account.started) {
      reportSeen.current = clock.session;
      setReportSession(null);
      return;
    }
    if (clock.session > reportSeen.current) {
      setReportSession(clock.session);
      reportSeen.current = clock.session;
    }
  }, [clock.session, account.started]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT");
      if (typing) return;
      if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setBellOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  if (!account.started) {
    return (
      <>
        <Onboarding />
        <ToastStack />
      </>
    );
  }

  return (
    <div className="min-h-[100dvh]">
      <Sidebar />
      {menuOpen ? (
        <div className="fixed inset-0 z-40 bg-pine/40 backdrop-blur-[2px] lg:hidden" onClick={() => setMenuOpen(false)} />
      ) : null}

      <div className="lg:pl-[238px]">
        <Topbar
          onSearch={() => setSearchOpen(true)}
          onBell={() => setBellOpen(true)}
          onSettings={() => setSettingsOpen(true)}
        />
        <TickerTape />
        <main ref={mainRef} className="mx-auto w-full max-w-[1500px] px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-12">
          <div key={route} className="animate-rise">
            {route === "dashboard" && <Dashboard />}
            {route === "market" && <MarketPage />}
            {route === "portfolio" && <PortfolioPage />}
            {route === "news" && <NewsPage />}
            {route === "academy" && <AcademyPage />}
            {route === "tournament" && <TournamentPage />}
            {route === "stock" && <StockDetail />}
          </div>
          <Footer />
        </main>
      </div>

      <MobileNav />
      <OrderTicket />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <NotificationPanel open={bellOpen} onClose={() => setBellOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <DailyReport session={reportSession} onClose={() => setReportSession(null)} />
      <ToastStack />
      <div className="sr-only" aria-live="polite">
        {date} {weekday} 模拟行情，账户净值 {fmtMoney(portfolio.nav)}，当日 {fmt(portfolio.dayPct)}%
      </div>
      <span className="hidden">{clock.session}</span>
    </div>
  );
}

function Sidebar() {
  const { account, portfolio, clock, date, weekday, skipToClose } = useGame();
  const { route, navigate, menuOpen, setMenuOpen, setSettingsOpen } = useUi();
  const session = clock.session;
  const progress = Math.min(100, (clock.minute / 240) * 100);
  const level = Math.floor(account.xp / 80) + 1;
  const xpInLevel = account.xp % 80;

  return (
    <aside
      className={cn(
        "sidebar-shell fixed inset-y-0 left-0 z-50 flex w-[238px] flex-col bg-pine text-[#f3eddf] lg:translate-x-0",
        menuOpen && "open"
      )}
    >
      <div className="relative px-5 pb-5 pt-6">
        <div className="absolute inset-x-0 top-0 h-[180px] bg-[radial-gradient(90%_90%_at_10%_0%,rgba(163,135,76,0.13),transparent_70%)] pointer-events-none" />
        <div className="relative flex items-center gap-2.5">
          <button onClick={() => navigate("dashboard")} className="flex items-center gap-2.5 text-left" aria-label="苍梧首页">
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-[7px] border border-gold-2/55 font-cn-serif text-[19px] leading-none text-gold-2">
              苍
            </span>
            <span>
              <span className="block font-cn-serif text-[17px] tracking-[0.2em] leading-none">苍梧</span>
              <span className="mt-1.5 block font-display text-[8.5px] tracking-[0.2em] text-[#e9deca]/45">PAPER MARKET</span>
            </span>
          </button>
          <button onClick={() => setMenuOpen(false)} className="ml-auto rounded-md p-1.5 text-white/60 hover:bg-white/10 lg:hidden" aria-label="关闭菜单">
            <X size={18} />
          </button>
        </div>
        <div className="mt-6 flex items-center gap-2 rounded-[8px] border border-white/10 bg-white/[.035] px-2.5 py-2">
          <span className="live-dot" />
          <span className="text-[10px] tracking-[0.08em] text-[#e7dfcd]/80">模拟交易中</span>
          <span className="ml-auto font-display text-[10px] italic text-gold-2/80">No. {String(session).padStart(2, "0")}</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="主导航">
        <div className="mb-2 px-3 text-[9px] tracking-[0.24em] text-[#f2ebdb]/30">TERMINAL / 交易台</div>
        <div className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = route === item.route || (route === "stock" && item.route === "market");
            return (
              <button
                key={item.route}
                onClick={() => navigate(item.route)}
                className={cn("sidebar-link w-full text-left", active && "active")}
                aria-current={active ? "page" : undefined}
              >
                <span className="nav-number">{item.number}</span>
                <item.icon size={15} strokeWidth={1.7} className={active ? "text-gold-2" : "opacity-60"} />
                <span className="flex-1">{item.label}</span>
                {item.route === "news" ? (
                  <span className="text-[9px] num rounded-full bg-white/10 px-1.5 py-0.5 text-white/55">
                    {NEWS_COUNT}
                  </span>
                ) : null}
                {active ? <span className="h-1 w-1 rounded-full bg-gold-2" /> : null}
              </button>
            );
          })}
        </div>

        <div className="mt-5 mb-2 px-3 text-[9px] tracking-[0.24em] text-[#f2ebdb]/30">DISCIPLINE / 修炼</div>
        <div className="space-y-0.5">
          <button onClick={() => navigate("academy")} className="sidebar-link w-full text-left">
            <span className="nav-number">07</span>
            <BookOpen size={15} strokeWidth={1.7} className="opacity-60" />
            <span className="flex-1">投资手记</span>
            <span className="text-[9px] text-white/35">{account.lessons.length}/6</span>
          </button>
          <button onClick={() => setSettingsOpen(true)} className="sidebar-link w-full text-left">
            <span className="nav-number">08</span>
            <Settings size={15} strokeWidth={1.7} className="opacity-60" />
            <span className="flex-1">账户设置</span>
          </button>
        </div>

        <div className="mt-6 rounded-[10px] border border-white/10 bg-white/[.035] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[9px] tracking-[0.16em] text-[#ece4d1]/40 uppercase">Session Progress</span>
            <span className="font-display text-[10px] italic text-gold-2/80">{Math.round(progress)}%</span>
          </div>
          <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-gold/70 to-gold-2 transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[10px] text-[#e8e0ce]/55">{date.replace("2026年", "")}</span>
            <span className="num text-[10px] text-[#efe7d4]/80">{marketClock(clock.minute)}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-[9.5px] text-[#e8e0ce]/35 mt-0.5">{weekday} · 第 {session} 个交易日</div>
            <button
              onClick={skipToClose}
              className="mt-0.5 rounded border border-white/12 px-1.5 py-0.5 text-[8.5px] text-[#efe7d4]/65 transition-colors hover:border-gold-2/40 hover:text-gold-2"
              title="立即推进到收盘并结算当日净值"
            >
              收盘 ›
            </button>
          </div>
        </div>
      </nav>

      <div className="relative border-t border-white/10 p-3.5">
        <div className="mb-3 flex items-center gap-2 px-1">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold/20 font-cn-serif text-[12px] text-gold-2">
            {account.name.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11.5px] text-[#f3ecdc]">{account.name}</div>
            <div className="text-[9px] text-[#e8e0ce]/40">{account.risk}型 · Lv.{level}</div>
          </div>
          <button onClick={() => setSettingsOpen(true)} className="rounded-md p-1.5 text-white/40 hover:bg-white/10 hover:text-white/80" aria-label="账户设置">
            <Settings size={14} />
          </button>
        </div>
        <div className="mb-3">
          <div className="flex items-center justify-between text-[9px] text-[#e8e0ce]/35">
            <span>阅历 {account.xp}</span>
            <span>距下一级 {80 - xpInLevel}</span>
          </div>
          <div className="mt-1 h-[2px] overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-gold/70" style={{ width: `${(xpInLevel / 80) * 100}%` }} />
          </div>
        </div>
        <div className="flex items-end justify-between px-1">
          <div>
            <div className="text-[9px] text-[#e8e0ce]/35">账户净值</div>
            <div className="display-num text-[19px] text-[#f4eddd]">{fmtMoney(portfolio.nav, 0)}</div>
          </div>
          <span
            className={cn(
              "num text-[10.5px] rounded px-1.5 py-0.5",
              portfolio.totalPct >= 0 ? "bg-up/25 text-[#f3ae9c]" : "bg-down/30 text-[#a8d4bb]"
            )}
          >
            {portfolio.totalPct >= 0 ? "+" : "−"}{fmt(Math.abs(portfolio.totalPct), 2)}%
          </span>
        </div>
        <p className="mt-3 text-center font-cn-serif text-[9.5px] tracking-[0.2em] text-[#ede4d0]/25">知止 · 守静 · 长期</p>
      </div>
    </aside>
  );
}

const NEWS_COUNT = 13;

function Topbar({ onSearch, onBell, onSettings }: { onSearch: () => void; onBell: () => void; onSettings: () => void }) {
  const { account, clock, date, play, pause, setSpeed, portfolio, skipToClose } = useGame();
  const { route, code, navigate, setMenuOpen } = useUi();
  const unread = account.notifications.filter((n) => !n.read).length + account.alerts.filter((a) => a.triggered && !a.read).length;
  const page = PAGE_TITLE[route];

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-[62px] w-full max-w-[1500px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => setMenuOpen(true)}
          className="flex h-8 w-8 flex-none items-center justify-center rounded-lg border border-line bg-card/60 text-ink-2 lg:hidden"
          aria-label="打开菜单"
        >
          <Menu size={17} />
        </button>
        <div className="flex min-w-0 flex-none items-center gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 whitespace-nowrap text-[9px] tracking-[0.16em] text-muted uppercase">
              <span className="hidden sm:inline">Cangwu</span>
              <ChevronRight size={10} className="hidden sm:inline" />
              <span className="truncate">{page.en}</span>
            </div>
            <div className="flex items-baseline gap-2">
              <h1 className="whitespace-nowrap font-cn-serif text-[15px] leading-tight text-ink">{page.cn}</h1>
              {route === "stock" && code ? <span className="hidden text-[10px] text-muted num sm:inline">{code}</span> : null}
            </div>
          </div>
          <div className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-card/60 px-2.5 py-1 md:flex xl:hidden 2xl:flex">
            <span className={cn("live-dot !h-1.5 !w-1.5", !clock.running && "!bg-gold !shadow-none")} />
            <span className="num text-[10.5px] text-ink">{marketClock(clock.minute)}</span>
            <span className="hidden text-[9.5px] text-muted sm:inline">{date.slice(5)}</span>
          </div>
        </div>

        <div className="mx-auto hidden min-w-0 flex-none items-center gap-2 xl:flex">
          <div className="flex flex-none items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-card/60 px-2.5 py-1.5">
            <span className={cn("live-dot", !clock.running && "!bg-gold !shadow-none")} />
            <span className="num text-[10.5px] text-ink">{marketClock(clock.minute)}</span>
            <span className="h-3 w-px bg-line" />
            <span className="text-[9.5px] text-muted">{date.slice(5)}</span>
          </div>
          <div className="flex flex-none items-center gap-0.5 whitespace-nowrap rounded-full border border-line bg-card/60 p-0.5">
            <button
              onClick={clock.running ? pause : play}
              className="flex h-6 w-6 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-paper"
              aria-label={clock.running ? "暂停模拟" : "继续模拟"}
              title={clock.running ? "暂停时间" : "继续时间"}
            >
              {clock.running ? <Pause size={11} fill="currentColor" /> : <Play size={11} fill="currentColor" />}
            </button>
            {[1, 2, 4].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[9.5px] num transition-colors",
                  clock.speed === s ? "bg-pine text-[#f4eedf]" : "text-muted hover:text-ink"
                )}
                aria-pressed={clock.speed === s}
              >
                {s}×
              </button>
            ))}
            <span className="mx-0.5 h-3 w-px bg-line" />
            <button
              onClick={skipToClose}
              className="rounded-full px-2 py-0.5 text-[9.5px] text-muted transition-colors hover:bg-paper hover:text-ink"
              title="立即推进到收盘并结算当日净值"
            >
              收盘
            </button>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
          <button
            onClick={onSearch}
            className="hidden sm:flex h-8 w-[136px] flex-none items-center gap-2 rounded-full border border-line bg-card/50 px-3 text-left text-[11px] text-muted transition-colors hover:border-line hover:bg-card-solid lg:w-[170px]"
          >
            <Search size={13} />
            <span className="flex-1 truncate">搜索股票 / 代码</span>
            <kbd className="hidden lg:inline rounded border border-line px-1 text-[8.5px] text-muted/60">/</kbd>
          </button>
          <button onClick={onSearch} className="btn btn-ghost btn-icon sm:hidden" aria-label="搜索">
            <Search size={17} />
          </button>
          <button onClick={onBell} className="relative btn btn-ghost btn-icon" aria-label="通知">
            <Bell size={17} strokeWidth={1.7} />
            {unread > 0 ? (
              <span className="absolute right-1 top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-up px-0.5 text-[8px] num text-[#fff7f2]">
                {unread > 9 ? "9+" : unread}
              </span>
            ) : null}
          </button>
          <button
            onClick={() => navigate("portfolio")}
            className="hidden items-center gap-2 rounded-full border border-line bg-card/60 py-1 pl-1 pr-2.5 sm:flex"
            aria-label="账户"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pine font-cn-serif text-[11px] text-gold-2">
              {account.name.slice(0, 1)}
            </span>
            <span className="text-[10.5px] text-ink hidden 2xl:block">{fmtMoney(portfolio.nav, 0)}</span>
            <span className={cn("h-1.5 w-1.5 rounded-full", portfolio.dayPct >= 0 ? "bg-up" : "bg-down")} />
          </button>
          <button onClick={onSettings} className="btn btn-ghost btn-icon sm:hidden" aria-label="设置">
            <Settings size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}

function TickerTape() {
  const { index, clock, play, pause, setSpeed, skipToClose } = useGame();
  const { navigate } = useUi();
  const items = [
    { label: "苍梧全指", value: index.level, pct: index.changePct, code: undefined },
    ...index.sectors.slice(0, 5).map((s) => ({ label: `苍梧·${s.name}`, value: undefined, pct: s.changePct, code: s.name })),
  ];
  return (
    <div className="relative z-10 border-b border-white/10 bg-[#0a281f] text-[#f2ebdb]">
      <div className="mx-auto flex h-[40px] w-full max-w-[1500px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="hidden flex-none items-center gap-1.5 border-r border-white/10 pr-3 sm:flex">
          <span className="live-dot" />
          <span className="font-display text-[9px] tracking-[0.18em] text-[#e9dfca]/45">LIVE · SIM</span>
        </div>
        <div className="scroll-x flex min-w-0 flex-1 items-center gap-4 sm:gap-6">
          {items.map((it) => (
            <button
              key={it.label}
              onClick={() => navigate(it.code ? "market" : "market")}
              className="flex flex-none items-center gap-2 py-1 text-left"
            >
              <span className="whitespace-nowrap text-[10px] text-[#e8dfcc]/55">{it.label}</span>
              {it.value !== undefined ? <span className="num text-[11px] text-[#f4ecda]">{fmt(it.value)}</span> : null}
              <span className={cn("num text-[10px]", it.pct > 0.0001 ? "text-[#e78a74]" : it.pct < -0.0001 ? "text-[#8ec5a7]" : "text-[#cfc9bb]")}>
                {it.pct >= 0 ? "+" : "−"}{fmt(Math.abs(it.pct))}%
              </span>
            </button>
          ))}
        </div>
        <div className="hidden flex-none items-center gap-3 border-l border-white/10 pl-3 md:flex">
          <span className={cn("flex items-center gap-1 text-[10px]", index.changePct > 0.0001 ? "text-[#e78a74]" : index.changePct < -0.0001 ? "text-[#8ec5a7]" : "text-[#cfc9bb]")}>
            <span className="h-1 w-1 rounded-full bg-current" /> 涨 {index.up}
            <span className="ml-1 h-1 w-1 rounded-full bg-current opacity-70" /> 跌 {index.down}
          </span>
          <span className="font-display text-[9.5px] italic text-[#e9dfca]/35">Cangwu Paper Exchange</span>
        </div>
        <div className="flex flex-none items-center gap-1 md:hidden">
          <button onClick={clock.running ? pause : play} className="p-1 text-white/60" aria-label={clock.running ? "暂停" : "继续"}>
            {clock.running ? <Pause size={11} fill="currentColor" /> : <Play size={11} fill="currentColor" />}
          </button>
          <span className="num text-[9.5px] text-white/50">{marketClock(clock.minute)}</span>
          <button onClick={skipToClose} className="rounded border border-white/15 px-1.5 text-[9px] text-white/60" aria-label="推进到收盘">收盘</button>
        </div>
      </div>
      <button className="sr-only" onClick={() => setSpeed(1)}>速度</button>
    </div>
  );
}

function MobileNav() {
  const { route, navigate } = useUi();
  const { account } = useGame();
  const items = NAV_ITEMS.slice(0, 5);
  return (
    <nav className="mobile-nav fixed inset-x-0 bottom-0 z-40 border-t border-line bg-[#faf7ef]/95 backdrop-blur-md lg:hidden" aria-label="移动导航">
      <div className="mx-auto flex max-w-lg items-stretch justify-between px-2 pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const active = route === item.route || (route === "stock" && item.route === "market");
          return (
            <button
              key={item.route}
              onClick={() => navigate(item.route)}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[9.5px] transition-colors",
                active ? "text-pine" : "text-muted"
              )}
              aria-current={active ? "page" : undefined}
            >
              <span className="relative">
                <item.icon size={18} strokeWidth={active ? 2 : 1.6} />
                {active ? <span className="absolute -bottom-1 left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-gold" /> : null}
              </span>
              {item.label}
            </button>
          );
        })}
        <button
          onClick={() => navigate("tournament")}
          className={cn("flex flex-1 flex-col items-center gap-1 py-2.5 text-[9.5px]", route === "tournament" ? "text-pine" : "text-muted")}
          aria-current={route === "tournament" ? "page" : undefined}
        >
          <span className="relative">
            <Trophy size={18} strokeWidth={route === "tournament" ? 2 : 1.6} />
            {account.session > 0 ? null : null}
          </span>
          赛季
        </button>
      </div>
    </nav>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { quotes, index } = useGame();
  const { navigate } = useUi();
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      setQ("");
      setCursor(0);
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = !term
      ? quotes.slice().sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 6)
      : quotes.filter((s) => `${s.name}${s.code}${s.sector}${s.profile.themes.join("")}`.toLowerCase().includes(term)).slice(0, 8);
    return list;
  }, [q, quotes]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setCursor((c) => Math.min(results.length - 1, c + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setCursor((c) => Math.max(0, c - 1));
      } else if (e.key === "Enter" && results[cursor]) {
        navigate(`stock/${results[cursor].code}`);
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, results, cursor, navigate, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[75] flex items-start justify-center bg-pine/35 px-4 pt-[10vh] modal-backdrop" onMouseDown={onClose}>
      <div className="w-full max-w-[540px] rounded-2xl border border-line bg-card-solid shadow-2xl animate-scale-in" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line-soft px-4 py-3">
          <Search size={16} className="text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setCursor(0);
            }}
            placeholder="搜索公司、代码或主题，例如「储能」"
            className="flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-muted/70"
            aria-label="搜索股票"
          />
          <button onClick={onClose} className="rounded p-1 text-muted hover:bg-paper" aria-label="关闭搜索">
            <X size={15} />
          </button>
        </div>
        <div className="max-h-[52vh] overflow-y-auto p-2">
          <div className="flex items-center justify-between px-2 py-1.5 text-[9.5px] tracking-[0.16em] text-muted uppercase">
            <span>{q ? `结果 · ${results.length}` : "今日活跃"}</span>
            <span>行情 {fmt(index.level)}</span>
          </div>
          {results.length === 0 ? (
            <div className="py-8 text-center text-[12px] text-muted">没有找到匹配的公司，试试「消费」或「新能源」。</div>
          ) : (
            results.map((s, i) => (
              <button
                key={s.code}
                onMouseEnter={() => setCursor(i)}
                onClick={() => {
                  navigate(`stock/${s.code}`);
                  onClose();
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-paper/70",
                  cursor === i && "bg-paper/70 ring-1 ring-line"
                )}
              >
                <StockSeal name={s.name} sector={s.sector} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] text-ink">{s.name}</span>
                    <span className="text-[10px] text-muted num">{s.code}</span>
                  </div>
                  <div className="text-[9.5px] text-muted">{s.sector} · {s.board} · PE {fmt(s.pe, 1)}</div>
                </div>
                <Sparkline data={s.spark} width={56} height={22} positive={s.changePct >= 0} fill={false} />
                <div className="w-[62px] text-right">
                  <div className={cn("num text-[12px]", s.changePct >= 0 ? "text-up" : "text-down")}>{fmt(s.price)}</div>
                  <div className={cn("num text-[9.5px]", s.changePct >= 0 ? "text-up/80" : "text-down/80")}>
                    {s.changePct >= 0 ? "+" : "−"}{fmt(Math.abs(s.changePct))}%
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
        <div className="flex items-center justify-between border-t border-line-soft px-4 py-2.5 text-[9px] text-muted/70">
          <span>↑↓ 浏览 · Enter 打开 · Esc 关闭</span>
          <span className="flex items-center gap-1"><ShieldCheck size={10} /> 模拟行情</span>
        </div>
      </div>
    </div>
  );
}

function NotificationPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { account, markNotificationsRead } = useGame();
  const { navigate } = useUi();
  if (!open) return null;
  const items = account.notifications.slice(0, 8);
  return (
    <>
      <div className="fixed inset-0 z-[60]" onClick={onClose} />
      <div className="fixed right-3 top-[58px] z-[61] w-[340px] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-line bg-card-solid shadow-2xl animate-scale-in sm:right-6">
        <div className="flex items-center justify-between border-b border-line-soft px-4 py-3">
          <div>
            <div className="font-cn-serif text-[13.5px] text-ink">通知与提醒</div>
            <div className="text-[9px] tracking-[0.14em] text-muted uppercase">Notifications</div>
          </div>
          <button
            onClick={markNotificationsRead}
            className="text-[10px] text-muted hover:text-ink"
          >
            全部已读
          </button>
        </div>
        <div className="max-h-[340px] overflow-y-auto">
          {items.length === 0 ? (
            <div className="px-4 py-10 text-center text-[11.5px] text-muted">
              暂无通知。成交、提醒与收盘结算会出现在这里。
            </div>
          ) : (
            items.map((n) => (
              <div key={n.id} className={cn("flex gap-2.5 border-b border-line-soft/70 px-4 py-3", !n.read && "bg-gold/[.035]")}>
                <span
                  className={cn(
                    "mt-1 h-1.5 w-1.5 flex-none rounded-full",
                    n.kind === "fill" ? "bg-gold" : n.kind === "success" ? "bg-down" : n.kind === "warning" ? "bg-up" : "bg-muted"
                  )}
                />
                <div className="min-w-0">
                  <div className="text-[11.5px] text-ink leading-snug">{n.title}</div>
                  <div className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{n.body}</div>
                  <div className="mt-1 text-[9px] text-muted/60 num">第 {account.session} 日 · {marketClock(n.minute)}</div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="flex items-center gap-2 border-t border-line-soft px-4 py-2.5">
          <button
            onClick={() => {
              navigate("portfolio");
              onClose();
            }}
            className="link-arrow"
          >
            查看成交流水 <ArrowRight size={12} />
          </button>
          <span className="ml-auto text-[9px] text-muted/60">仅保留最近 40 条</span>
        </div>
      </div>
    </>
  );
}

function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { account, reset, portfolio } = useGame();
  const [confirm, setConfirm] = useState(false);
  const exportSnapshot = () => {
    const payload = {
      app: "苍梧模拟交易所",
      version: "1.5.0",
      exportedAt: new Date().toISOString(),
      disclosure: "全部公司与行情为虚构，不构成投资建议。",
      account: { ...account, trades: account.trades },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `苍梧账户快照-${account.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  useEffect(() => {
    if (!open) setConfirm(false);
  }, [open]);
  return (
    <Modal open={open} onClose={onClose} title="账户设置" subtitle="管理你的模拟交易档案" width="max-w-md">
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-[10px] border border-line bg-paper/40 p-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pine font-cn-serif text-[17px] text-gold-2">
            {account.name.slice(0, 1)}
          </span>
          <div>
            <div className="font-cn-serif text-[14px] text-ink">{account.name}</div>
            <div className="text-[10.5px] text-muted">{account.risk}型投资者 · 初始资金 {fmtMoney(account.capital0, 0)}</div>
          </div>
          <span className="chip chip-pine ml-auto">Lv.{Math.floor(account.xp / 80) + 1}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-[8px] border border-line/70 p-2.5">
            <div className="text-muted text-[9.5px]">累计收益</div>
            <div className={cn("num text-[14px] mt-1", portfolio.totalPct >= 0 ? "text-up" : "text-down")}>
              {portfolio.totalPct >= 0 ? "+" : "−"}{fmt(Math.abs(portfolio.totalPct))}%
            </div>
          </div>
          <div className="rounded-[8px] border border-line/70 p-2.5">
            <div className="text-muted text-[9.5px]">累计费用</div>
            <div className="num text-[14px] mt-1 text-ink">{fmtMoney(account.feesPaid)}</div>
          </div>
          <div className="rounded-[8px] border border-line/70 p-2.5">
            <div className="text-muted text-[9.5px]">交易笔数</div>
            <div className="num text-[14px] mt-1 text-ink">{account.trades.length}</div>
          </div>
          <div className="rounded-[8px] border border-line/70 p-2.5">
            <div className="text-muted text-[9.5px]">阅历值</div>
            <div className="num text-[14px] mt-1 text-ink">{account.xp}</div>
          </div>
        </div>

        <div className="rounded-[10px] border border-line/80 bg-card p-3.5">
          <div className="flex items-center gap-2 text-[11.5px] text-ink">
            <ShieldCheck size={13} className="text-jade" /> 数据与隐私
          </div>
          <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
            账户和交易记录仅保存在本机浏览器 localStorage 中，不会上传。行情由确定性引擎生成，刷新页面后时间会从保存点继续。
          </p>
        </div>

        <div className="rounded-[10px] border border-line/80 bg-card p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11.5px] text-ink">导出账户快照</div>
              <div className="mt-0.5 text-[10px] text-muted">下载包含持仓、成交与净值的 JSON 备份。</div>
            </div>
            <button onClick={exportSnapshot} className="btn btn-outline btn-sm flex-none"><Download size={12} /> 导出</button>
          </div>
        </div>

        <div className="rounded-[10px] border border-up/20 bg-up-soft/40 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[11.5px] text-ink">重置模拟账户</div>
              <div className="mt-0.5 text-[10px] text-muted">清除全部持仓、成就与记录，重新选择资金。</div>
            </div>
            {!confirm ? (
              <button onClick={() => setConfirm(true)} className="btn btn-outline btn-sm flex-none !border-up/30 !text-up">
                <RotateCcw size={12} /> 重置
              </button>
            ) : (
              <button
                onClick={() => {
                  reset();
                  onClose();
                }}
                className="btn btn-sm btn-buy flex-none"
              >
                确认清除
              </button>
            )}
          </div>
          {confirm ? <div className="mt-2 text-[9.5px] text-up">此操作不可撤销。点击「确认清除」后将返回开户页。</div> : null}
        </div>

        <details className="rounded-[10px] border border-line/70 p-3.5 text-[10.5px] text-muted" open>
          <summary className="cursor-pointer list-none flex items-center gap-2 text-[11.5px] text-ink-2">
            <CircleHelp size={13} /> 玩法与模拟规则
          </summary>
          <div className="mt-2 space-y-1.5 leading-relaxed">
            <p>1. 在「行情」选择公司，用市价或限价下单。市价单即时成交；限价单若未穿越现价，会挂到收盘自动失效。</p>
            <p>2. 每个交易日模拟 240 分钟（上午 120 + 下午 120）。1× 下约 1 分钟走完一天，也可用 2×/4×，或点「收盘」直接结算。</p>
            <p>3. T+1：当天买入的股票，下一交易日才能卖出。买入数量须为 100 股整数倍。</p>
            <p>4. 费用：佣金万 2.5（最低 5 元，双边）、过户费 0.001%（双边）、印花税 0.05%（仅卖出）。费用计入持仓成本。</p>
            <p>5. 涨跌停：主板 ±10%，创业板/科创板 ±20%。封板状态下模拟盘不撮合对应方向的市价单。</p>
            <p>6. 建仓后可查看收盘结算单、组合诊断、价格提醒与赛季排行。所有进度保存在本机浏览器。</p>
          </div>
        </details>
        <details className="rounded-[10px] border border-line/70 p-3.5 text-[10.5px] text-muted">
          <summary className="cursor-pointer list-none flex items-center gap-2 text-[11.5px] text-ink-2">
            <CircleHelp size={13} /> 内容声明
          </summary>
          <div className="mt-2 space-y-1.5 leading-relaxed">
            <p>交易规则参照 A 股公开常识：100 股一手、T+1 卖出、主板 ±10% 与创业板/科创板 ±20%、佣金万 2.5 最低 5 元、卖出印花税 0.05%、过户费 0.001%。</p>
            <p>全部公司名称、证券代码（790/793/798 系列模拟前缀）、财务数据、新闻与行情均为虚构创作，不对应任何真实证券，亦不构成投资建议。</p>
            <p>版本 1.5.0 · 苍梧模拟交易所 · 本应用不涉及真实资金。</p>
          </div>
        </details>
        <button onClick={onClose} className="btn btn-primary w-full">完成</button>
      </div>
    </Modal>
  );
}

function DailyReport({ session, onClose }: { session: number | null; onClose: () => void }) {
  const { account, portfolio, clock, play } = useGame();
  if (session === null) return null;
  const prev = account.navHistory[account.navHistory.length - 2];
  const current = account.navHistory[account.navHistory.length - 1];
    const dayTrades = account.trades.filter((t) => t.session === session - 1);
  const buys = dayTrades.filter((t) => t.side === "buy");
  const sells = dayTrades.filter((t) => t.side === "sell");
  const fees = dayTrades.reduce((s, t) => s + t.fee + t.stamp, 0);
  const change = current && prev ? current.nav - prev.nav : 0;
  const pct = prev && prev.nav ? (change / prev.nav) * 100 : 0;
  const bench = prev && current ? ((current.index / prev.index) - 1) * 100 : 0;
  const holdingCount = Object.values(account.holdings).filter((h) => h.qty > 0).length;
  const note =
    dayTrades.length === 0
      ? "今天没有交易。空仓或持有不动，也是一种需要被审视的决策。"
      : sells.length > buys.length
        ? "今天以减仓为主。问自己：是因为逻辑变化，还是因为价格波动？"
        : buys.length > sells.length
          ? "今天以建仓为主。检查你的买入理由是否经得起一次 10% 的回撤。"
          : "今天有买有卖。再平衡是纪律，但频率也需要成本来检验。";
  return (
    <Modal open onClose={onClose} title="收盘结算单" subtitle={`第 ${session - 1} 个交易日 · 已归档`} width="max-w-[470px]">
      <div className="rounded-[10px] border border-line bg-paper/30 p-4">
        <div className="flex items-center justify-between text-[9px] tracking-[0.16em] text-muted uppercase">
          <span>Cangwu exchange · daily statement</span>
          <span className="num">No. {String(session - 1).padStart(3, "0")}</span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <div className="text-[9.5px] text-muted">结算净值</div>
            <div className="display-num mt-1 text-[28px] leading-none text-ink">{fmtMoney(current?.nav ?? portfolio.nav, 0)}</div>
          </div>
          <div className={cn("rounded-md px-2 py-1 num text-[11px]", change >= 0 ? "bg-up-soft text-up" : "bg-down-soft text-down")}>
            {change >= 0 ? "+" : "−"}{fmtMoney(Math.abs(change), 0)} · {fmtPct(pct)}
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-line-soft pt-3 text-[10.5px]">
          <div className="flex justify-between"><dt className="text-muted">基准同期</dt><dd className={cn("num", bench >= 0 ? "text-up" : "text-down")}>{fmtPct(bench)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">持仓家数</dt><dd className="num text-ink">{holdingCount} 家</dd></div>
          <div className="flex justify-between"><dt className="text-muted">成交笔数</dt><dd className="num text-ink">{dayTrades.length} 笔</dd></div>
          <div className="flex justify-between"><dt className="text-muted">当日费用</dt><dd className="num text-ink">{fmtMoney(fees)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">可用现金</dt><dd className="num text-ink">{fmtMoney(portfolio.cash, 0)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">账户总览</dt><dd className="num text-ink">{account.trades.length} 笔累计</dd></div>
        </dl>
        {dayTrades.length ? (
          <div className="mt-2.5 space-y-1 border-t border-line-soft pt-2.5">
            {dayTrades.slice(0, 3).map((t) => (
              <div key={t.id} className="flex items-center gap-2 text-[9.5px]">
                <span className={cn("h-1 w-1 rounded-full", t.side === "buy" ? "bg-up" : "bg-down")} />
                <span className="text-ink-2">{t.name}</span>
                <span className="text-muted">{t.side === "buy" ? "买入" : "卖出"} {t.qty} 股</span>
                <span className="num ml-auto text-ink">{fmtMoney(t.amount, 0)}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-[8px] border border-gold/20 bg-gold/[.05] p-3 text-[10.5px] leading-relaxed text-ink-2">
        <span className="mt-0.5 text-gold">✳</span>
        <div>
          <div className="font-medium text-ink">复盘提示</div>
          <p className="mt-0.5 text-muted">{note}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[9px] text-muted">新交易日已开始 · {clock.session} 日 · {marketClock(clock.minute)}</span>
        <button onClick={() => { play(); onClose(); }} className="btn btn-primary btn-sm">进入新交易日 <ArrowRight size={12} /></button>
      </div>
    </Modal>
  );
}

function ToastStack() {
  const { toasts, clearToast } = useGame();
  return (
    <div className="pointer-events-none fixed bottom-[74px] right-3 z-[70] flex w-[calc(100vw-24px)] max-w-[340px] flex-col gap-2 sm:bottom-5 sm:right-5 lg:bottom-5">
      {toasts.map((t: ToastMsg) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto flex items-start gap-2.5 rounded-[10px] border bg-card-solid px-3.5 py-3 shadow-xl animate-scale-in",
            t.kind === "success" ? "border-down/25" : t.kind === "error" ? "border-up/30" : t.kind === "warning" ? "border-gold/30" : "border-line"
          )}
        >
          <span
            className={cn(
              "mt-1 h-1.5 w-1.5 flex-none rounded-full",
              t.kind === "success" ? "bg-down" : t.kind === "error" ? "bg-up" : t.kind === "warning" ? "bg-gold" : "bg-pine"
            )}
          />
          <span className="flex-1 text-[11.5px] leading-relaxed text-ink">{t.message}</span>
          <button onClick={() => clearToast(t.id)} className="mt-0.5 text-muted hover:text-ink" aria-label="关闭提示">
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-10 border-t border-line pt-5">
      <div className="flex flex-col gap-3 text-[10px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-gold" /> 苍梧模拟交易所</span>
          <span className="text-line">/</span>
          <span>确定性行情引擎 v1.5</span>
          <span className="text-line">/</span>
          <span>费用与规则按 A 股公开常识模拟</span>
        </div>
        <div className="max-w-[620px] leading-relaxed text-muted/80">
          全部公司、代码、财务数据与新闻均为虚构创作，不对应任何真实证券，不构成投资建议。模拟交易不涉及真实资金。
        </div>
      </div>
    </footer>
  );
}

import { useState } from "react";
import {
  BookOpen,
  Clock3,
  FileText,
  FolderOpen,
  History,
  LayoutGrid,
  Menu,
  Network,
  NotebookPen,
  Scale,
  Search,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { ViewId } from "../types";
import { CASE_META, deductions, evidence, characters } from "../data/caseData";
import { scenes } from "../data/scenes";
import { useGame } from "../state/GameContext";
import { cn } from "../utils/cn";
import { Modal } from "./ui";

const NAV: {
  id: ViewId;
  label: string;
  short: string;
  icon: typeof FileText;
  count?: "evidence" | "people" | "deductions" | "scenes";
}[] = [
  { id: "archive", label: "审阅卷宗", short: "卷宗", icon: FileText, count: "scenes" },
  { id: "evidence", label: "物证与文书", short: "物证", icon: Search, count: "evidence" },
  { id: "board", label: "推演板", short: "推理", icon: Network },
  { id: "people", label: "人物档案", short: "人物", icon: Users, count: "people" },
  { id: "timeline", label: "事件时间线", short: "时间", icon: History },
  { id: "notebook", label: "审阅手记", short: "手记", icon: NotebookPen, count: "deductions" },
  { id: "verdict", label: "结案推演", short: "结案", icon: Scale },
];

export function TopBar({
  onNavigate,
  onGuide,
  onHome,
}: {
  onNavigate: (view: ViewId) => void;
  onGuide: () => void;
  onHome: () => void;
}) {
  const {
    save,
    collectedEvidence,
    toggleSound,
    totalEvidence,
    correctDeductions,
  } = useGame();
  const [menuOpen, setMenuOpen] = useState(false);
  const completedScenes = scenes.filter(
    (scene) => save.sceneStates[scene.id]?.completed,
  ).length;
  const progress = Math.round(
    (completedScenes / scenes.length) * 72 +
      (collectedEvidence.length / totalEvidence) * 18 +
      (correctDeductions / deductions.length) * 10,
  );

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button
          type="button"
          className="brand"
          onClick={onHome}
          aria-label="返回卷宗封面"
          style={{ background: "transparent", border: 0, textAlign: "left" }}
        >
          <div className="brand-seal">渡</div>
          <div className="brand-text">
            <b>渡州档案</b>
            <span>CRIMINAL ARCHIVE / CASE 001</span>
          </div>
        </button>

        <div className="top-status">
          <span className="status-dot" />
          内部审阅 · 副本 {CASE_META.archiveNo}
        </div>

        <div className="top-spacer" />

        <div className="top-meta">
          <span className="mobile-progress-label" style={{ display: "none" }}>
            {progress}%
          </span>
          <span className="save-state">
            <span className="status-dot" />
            自动存档
          </span>
          <div
            className="top-progress"
            role="progressbar"
            aria-label="卷宗审阅进度"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <i style={{ width: `${Math.min(100, progress)}%` }} />
          </div>
          <button
            type="button"
            className={cn("icon-button", save.soundOn && "active")}
            onClick={toggleSound}
            aria-label={save.soundOn ? "关闭环境音" : "开启环境音"}
            title={save.soundOn ? "关闭环境音" : "环境音：雨与档案室"}
          >
            {save.soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={onGuide}
            aria-label="审阅须知"
            title="审阅须知"
          >
            <BookOpen size={14} />
          </button>
          <button
            type="button"
            className="icon-button mobile-only"
            onClick={() => setMenuOpen(true)}
            aria-label="全部栏目"
            title="全部栏目"
          >
            <Menu size={15} />
          </button>
        </div>
      </div>

      <Modal open={menuOpen} onClose={() => setMenuOpen(false)} labelledBy="mobile-menu-title">
        <div className="modal-header">
          <div className="modal-eyebrow">档案室 · 目录</div>
          <h2 className="modal-title" id="mobile-menu-title">
            你要翻哪一卷？
          </h2>
          <p className="modal-subtitle">
            卷宗、物证、推演、人物与时间线。所有进度均自动留在本机。
          </p>
        </div>
        <div className="modal-body" style={{ paddingTop: 8 }}>
          <div className="case-toc">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="case-toc-row"
                  style={{ minHeight: 44 }}
                  onClick={() => {
                    onNavigate(item.id);
                    setMenuOpen(false);
                  }}
                >
                  <Icon size={14} style={{ opacity: 0.62, width: 16 }} />
                  <span className="name">{item.label}</span>
                  <span className="date">
                    {item.count === "evidence"
                      ? `${collectedEvidence.length}/${evidence.length}`
                      : item.count === "people"
                        ? characters.length
                        : item.count === "deductions"
                          ? `${correctDeductions}/${deductions.length}`
                          : item.count === "scenes"
                            ? `${completedScenes}/${scenes.length}`
                            : null}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              className="case-toc-row"
              style={{ minHeight: 44 }}
              onClick={() => {
                setMenuOpen(false);
                onHome();
              }}
            >
              <FolderOpen size={14} style={{ opacity: 0.62, width: 16 }} />
              <span className="name">合上卷宗 · 回到封面</span>
              <span className="date">HOME</span>
            </button>
          </div>
          <div className="modal-footer" style={{ padding: "14px 0 0", border: 0, background: "transparent" }}>
            <span className="mono">CASE 001 · 第八瓶水</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setMenuOpen(false)}
            >
              <X size={12} />
              关闭
            </button>
          </div>
        </div>
      </Modal>
    </header>
  );
}

export function SideRail({
  view,
  onNavigate,
  onHome,
}: {
  view: ViewId;
  onNavigate: (view: ViewId) => void;
  onHome: () => void;
}) {
  const {
    save,
    collectedEvidence,
    totalEvidence,
    correctDeductions,
    caseClosed,
    openScene,
    isSceneUnlocked,
  } = useGame();
  const completed = scenes.filter(
    (scene) => save.sceneStates[scene.id]?.completed,
  ).length;
  const progress = Math.round(
    (completed / scenes.length) * 72 +
      (collectedEvidence.length / totalEvidence) * 18 +
      (correctDeductions / deductions.length) * 10,
  );

  const navCount = (item: (typeof NAV)[number]) => {
    switch (item.count) {
      case "evidence":
        return `${collectedEvidence.length}/${evidence.length}`;
      case "people":
        return String(characters.length);
      case "deductions":
        return `${correctDeductions}/${deductions.length}`;
      case "scenes":
        return `${completed}/${scenes.length}`;
      default:
        return null;
    }
  };

  return (
    <aside className="case-rail desktop-rail" aria-label="卷宗目录">
      <div className="rail-spine" />
      <div className="rail-head">
        <div className="rail-kicker">DUZHOU · NO. 001</div>
        <div className="rail-title">
          <h2>第八瓶水</h2>
          <span>卷一</span>
        </div>
        <p className="rail-sub">2015.12.11 — 2026.06.01</p>
        <div className="rail-stamp">
          {caseClosed ? "已 结" : "内 阅"}
          <br />
          {caseClosed ? "CLOSED" : "REVIEW"}
        </div>
      </div>

      <div className="rail-progress">
        <div className="rail-progress-row">
          <span>卷宗完整度</span>
          <span>{Math.min(100, progress)}%</span>
        </div>
        <div className="rail-progress-bar">
          <i style={{ width: `${Math.min(100, progress)}%` }} />
        </div>
        <div className="rail-counts">
          <span className="rail-count">
            物证 <b>{collectedEvidence.length}</b>/{totalEvidence}
          </span>
          <span className="rail-count">
            推演 <b>{correctDeductions}</b>/{deductions.length}
          </span>
        </div>
      </div>

      <nav className="rail-nav" aria-label="档案栏目">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={cn("rail-tab", view === item.id && "active")}
              onClick={() => onNavigate(item.id)}
              aria-current={view === item.id ? "page" : undefined}
            >
              <Icon />
              {item.label}
              {navCount(item) ? <span className="count">{navCount(item)}</span> : null}
            </button>
          );
        })}
      </nav>

      <div className="rail-chapters">
        <div className="rail-section-label">卷宗目录 / SECTIONS</div>
        {scenes.map((scene) => {
          const progressState = save.sceneStates[scene.id];
          const unlocked = isSceneUnlocked(scene.id);
          const current = save.currentScene === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              className={cn(
                "chapter-tab",
                current && "active",
                !unlocked && "locked",
              )}
              onClick={() => {
                if (!unlocked) return;
                openScene(scene.id);
                onNavigate("archive");
              }}
              disabled={!unlocked}
              title={unlocked ? scene.title : "尚未解封"}
            >
              <span className="num">{scene.numeral}</span>
              <span className="title">{unlocked ? scene.title : "未解封"}</span>
              <i
                className={cn(
                  "mark",
                  progressState?.completed && "done",
                  current && "current",
                )}
              />
            </button>
          );
        })}
      </div>

      <div className="rail-foot">
        <div>阅读无需联网 · 进度仅存本机</div>
        <button
          type="button"
          onClick={onHome}
          style={{
            color: "rgba(231,222,203,.45)",
            background: "transparent",
            border: 0,
            padding: "4px 0",
            fontFamily: "inherit",
            fontSize: "inherit",
            letterSpacing: "inherit",
            display: "flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <Clock3 size={9} /> 合上卷宗 · 回到封面
        </button>
      </div>
    </aside>
  );
}

const MOBILE_ITEMS: { id: ViewId; label: string; icon: typeof FileText }[] = [
  { id: "archive", label: "卷宗", icon: FileText },
  { id: "evidence", label: "物证", icon: Search },
  { id: "board", label: "推理", icon: Network },
  { id: "people", label: "人物", icon: Users },
  { id: "notebook", label: "手记", icon: NotebookPen },
];

export function MobileNav({
  view,
  onNavigate,
}: {
  view: ViewId;
  onNavigate: (view: ViewId) => void;
}) {
  const { save, caseReady, caseClosed } = useGame();
  const navView =
    view === "timeline" || view === "verdict" ? "" : view;
  return (
    <nav className="mobile-nav" aria-label="移动端导航">
      {MOBILE_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = navView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={cn("mobile-tab", active && "active")}
            onClick={() => onNavigate(item.id)}
            aria-current={active ? "page" : undefined}
          >
            <Icon />
            {item.label}
            {item.id === "notebook" && caseReady && !caseClosed ? (
              <span className="m-dot" />
            ) : null}
            {item.id === "archive" &&
            save.unread &&
            save.unread.length > 0 ? (
              <span className="m-dot" />
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}

export function ViewIcon({ view }: { view: ViewId }) {
  const map: Record<ViewId, typeof LayoutGrid> = {
    archive: FileText,
    evidence: Search,
    board: Network,
    people: Users,
    timeline: History,
    notebook: NotebookPen,
    verdict: Scale,
  };
  const Icon = map[view] ?? FolderOpen;
  return <Icon size={16} />;
}

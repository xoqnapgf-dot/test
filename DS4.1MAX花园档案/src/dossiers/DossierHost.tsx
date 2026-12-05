import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, ChevronRight, X } from "lucide-react";
import { characters, type Character } from "../data/archive";
import { useArchive } from "../lib/archive-context";
import { useLockBody } from "../lib/hooks";
import { MozheDossier, GardenDossier } from "./BotanicalDossiers";
import { AlgorithmDossier, FreminDossier, OzymandiasDossier } from "./TechnicalDossiers";
import { FeishuDossier, LiangDossier } from "./RawDossiers";
import { AndreasDossier } from "./MuseumDossiers";

function DossierNotFound({ id }: { id: string }) {
  const { navigate } = useArchive();
  return (
    <div className="dz-missing">
      <span className="mono">ERN—404 / FILE NOT FOUND</span>
      <h1>这份卷宗不存在</h1>
      <p>
        档案编号 <code>{id}</code> 没有对应的记录。它可能尚未归档，或者已在某次超验真空中被整体擦除。
      </p>
      <button className="btn btn--gold" onClick={() => navigate("/")}>
        返回封面 <ChevronRight size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

const renderers: Record<string, (character: Character) => ReactNode> = {
  mozhe: (character) => <MozheDossier character={character} />,
  garden: (character) => <GardenDossier character={character} />,
  algorithm: (character) => <AlgorithmDossier character={character} />,
  fremin: (character) => <FreminDossier character={character} />,
  feishu: (character) => <FeishuDossier character={character} />,
  liang: (character) => <LiangDossier character={character} />,
  andreas: (character) => <AndreasDossier character={character} />,
  ozymandias: (character) => <OzymandiasDossier character={character} />,
};

export function DossierHost({ id }: { id: string }) {
  const { navigate, isBookmarked, toggleBookmark, paletteOpen } = useArchive();
  const character = characters.find((item) => item.id === id);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  useLockBody(true);

  useEffect(() => {
    const timer = window.setTimeout(() => closeRef.current?.focus(), 250);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.title = character
      ? `${character.name} / ${character.en} · 花园档案`
      : "未归档卷宗 · 花园档案";
  }, [character]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !paletteOpen) navigate("/");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, paletteOpen]);

  const sealed = character ? isBookmarked("character", character.id) : false;
  const fileIndex = character ? characters.findIndex((item) => item.id === character.id) : -1;
  const previousFile =
    fileIndex >= 0
      ? characters[(fileIndex - 1 + characters.length) % characters.length]
      : null;
  const nextFile =
    fileIndex >= 0 ? characters[(fileIndex + 1) % characters.length] : null;

  const content = character
    ? renderers[character.id]?.(character)
    : <DossierNotFound id={id} />;

  return (
    <div
      className={`dossier-overlay ${character ? `dz-${character.id}` : "dz-missing-page"}`}
      role="dialog"
      aria-modal="true"
      aria-label={character ? `${character.name}人物卷宗` : "未找到卷宗"}
    >
      <div className="dz-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="dz-toolbar">
        <div className="dz-file">
          <span className="dz-file-mark">GD—{character?.index ?? "???"}</span>
          <span>{character ? `${character.name} / ${character.en}` : "UNFILED"}</span>
          <span className="dz-file-sep" aria-hidden="true" />
          <span className="dz-file-type">人物卷宗</span>
        </div>
        <div className="dz-toolbar-actions">
          {character && (
            <button
              className={`dz-seal ${sealed ? "is-sealed" : ""}`}
              onClick={() =>
                toggleBookmark({
                  kind: "character",
                  id: character.id,
                  title: character.name,
                  meta: character.epithet,
                })
              }
              aria-pressed={sealed}
            >
              {sealed ? (
                <BookmarkCheck size={12} strokeWidth={1.4} aria-hidden="true" />
              ) : (
                <Bookmark size={12} strokeWidth={1.4} aria-hidden="true" />
              )}
              <span>{sealed ? "已封存" : "封存"}</span>
            </button>
          )}
          {character && (
            <span className="dz-progress-label" aria-hidden="true">
              {String(progress).padStart(2, "0")}%
            </span>
          )}
          <button
            className="dz-close"
            ref={closeRef}
            onClick={() => navigate("/")}
            aria-label="关闭卷宗并返回目录"
          >
            <span>关闭卷宗</span>
            <X size={14} strokeWidth={1.4} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        className="dz-scroll"
        ref={scrollRef}
        onScroll={(event) => {
          const target = event.currentTarget;
          const max = target.scrollHeight - target.clientHeight;
          const reachedEnd = max - target.scrollTop < 6;
          setProgress(reachedEnd || max <= 0 ? 100 : Math.round((target.scrollTop / max) * 100));
        }}
      >
        {content}
        {character && (
          <div className="dz-foot-nav">
            <div className="dz-file-nav">
              {previousFile && (
                <button
                  className="dz-file-link"
                  onClick={() => navigate(`/dossier/${previousFile.id}`)}
                >
                  <ArrowLeft size={13} strokeWidth={1.4} aria-hidden="true" />
                  <span>
                    <em>PREV / {previousFile.index}</em>
                    {previousFile.name}
                  </span>
                </button>
              )}
              {nextFile && (
                <button
                  className="dz-file-link dz-file-link--next"
                  onClick={() => navigate(`/dossier/${nextFile.id}`)}
                >
                  <span>
                    <em>NEXT / {nextFile.index}</em>
                    {nextFile.name}
                  </span>
                  <ArrowRight size={13} strokeWidth={1.4} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="dz-foot-meta">
              <button className="dz-foot-btn" onClick={() => navigate("/")}>
                ← 回到档案目录
              </button>
              <span>
                END OF FILE / {character.index} — {character.name}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

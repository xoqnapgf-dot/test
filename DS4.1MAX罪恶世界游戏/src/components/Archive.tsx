import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileSearch,
  FolderOpen,
  HelpCircle,
  Lightbulb,
  Lock,
  MapPin,
  Maximize2,
  MessageCircleQuestion,
  RotateCcw,
  Scale,
  Search,
  X,
} from "lucide-react";
import { evidence as allEvidence } from "../data/caseData";
import { scenes, scenesById } from "../data/scenes";
import { useGame } from "../state/GameContext";
import type { Beat, Hotspot, ViewId } from "../types";
import { cn } from "../utils/cn";
import { ImageLightbox, Modal, Stamp } from "./ui";

function EvidenceNote({ ids }: { ids?: string[] }) {
  const { save } = useGame();
  if (!ids?.length) return null;
  const found = ids
    .filter((id) => save.evidence.includes(id))
    .map((id) => allEvidence.find((item) => item.id === id))
    .filter(Boolean);
  if (!found.length) return null;
  return (
    <>
      {found.map((item) => (
        <span className="evidence-pop" key={item!.id}>
          <FileSearch />
          已入卷 · {item!.name}
        </span>
      ))}
    </>
  );
}

function BeatView({
  beat,
  index,
  sceneId,
  current,
}: {
  beat: Beat;
  index: number;
  sceneId: string;
  current: boolean;
}) {
  const { ask, choose, currentProgress } = useGame();
  const asked = currentProgress.asked[index] ?? [];
  const chosen = currentProgress.choices[index];

  if (beat.type === "narration") {
    return (
      <article className="beat beat-narration" id={`beat-${sceneId}-${index}`}>
        {beat.label ? <div className="beat-label">{beat.label}</div> : null}
        <p>{beat.text}</p>
        <EvidenceNote ids={beat.grants} />
      </article>
    );
  }

  if (beat.type === "dialogue") {
    return (
      <article
        className="beat beat-dialogue"
        id={`beat-${sceneId}-${index}`}
      >
        <div className="speaker">
          <span className="avatar">{beat.speaker.slice(0, 1)}</span>
          <span className="name">{beat.speaker}</span>
          {beat.role ? <span className="role">{beat.role}</span> : null}
        </div>
        <p>{beat.text}</p>
        <EvidenceNote ids={beat.grants} />
      </article>
    );
  }

  if (beat.type === "thought") {
    return (
      <article className="beat beat-thought" id={`beat-${sceneId}-${index}`}>
        {beat.label ? (
          <div className="thought-label">
            <FileSearch size={10} />
            {beat.label}
          </div>
        ) : null}
        <p>{beat.text}</p>
      </article>
    );
  }

  if (beat.type === "quote") {
    return (
      <article className="beat beat-quote" id={`beat-${sceneId}-${index}`}>
        <p>{beat.text}</p>
        <span>{beat.source}</span>
      </article>
    );
  }

  if (beat.type === "stamp") {
    return (
      <article className="beat beat-stamp" id={`beat-${sceneId}-${index}`}>
        <Stamp sub="CASE 001 / EVIDENCE OF RECORD">{beat.text}</Stamp>
        <p>{beat.sub}</p>
      </article>
    );
  }

  if (beat.type === "questions") {
    const minimum = Math.min(3, beat.options.length);
    return (
      <section className="q-panel" id={`beat-${sceneId}-${index}`}>
        <div className="q-prompt">
          <MessageCircleQuestion />
          {beat.prompt}
        </div>
        {current && beat.hint ? <p className="q-hint">{beat.hint}</p> : null}
        {current && asked.length < minimum ? (
          <p className="q-hint">
            至少询问 {minimum} 栏后，才能结束这一栏。已询问 {asked.length} /{" "}
            {beat.options.length}。
          </p>
        ) : null}
        <div className="q-list">
          {beat.options.map((option, optionIndex) => {
            const isAsked = asked.includes(option.id);
            if (!current && !isAsked) return null;
            return (
              <div
                className={cn("q-item", isAsked && "asked")}
                key={option.id}
              >
                <button
                  type="button"
                  className="q-head"
                  onClick={() => {
                    if (!current) return;
                    ask(index, option.id, option.grants);
                  }}
                  disabled={!current || isAsked}
                  aria-expanded={isAsked}
                >
                  <span className="q-index">
                    {isAsked ? <Check size={9} /> : String(optionIndex + 1).padStart(2, "0")}
                  </span>
                  <span>{option.q}</span>
                  {isAsked ? (
                    <Check size={11} />
                  ) : current ? (
                    <ChevronRight size={11} />
                  ) : null}
                </button>
                {isAsked ? (
                  <div className="q-answer">
                    <p>{option.a}</p>
                    <EvidenceNote ids={option.grants} />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  if (beat.type === "choice") {
    const selected = beat.options.find((option) => option.id === chosen);
    if (!current && !selected) return null;
    return (
      <section className="choice-panel" id={`beat-${sceneId}-${index}`}>
        <div className="choice-head">
          <Scale />
          <div>
            <h4>{beat.prompt}</h4>
            {beat.hint ? <p>{beat.hint}</p> : null}
          </div>
        </div>
        {!current && selected ? (
          <div className="choice-reply">
            <div className="label">
              <Check size={9} />
              你的选择
            </div>
            <p>{selected.reply}</p>
            <EvidenceNote ids={selected.grants} />
          </div>
        ) : (
          <>
            <div className="choice-options" role="radiogroup" aria-label={beat.prompt}>
              {beat.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={chosen === option.id}
                  className={cn(
                    "choice-opt",
                    chosen === option.id && "selected",
                  )}
                  onClick={() => choose(index, option.id, option.reply)}
                  disabled={Boolean(chosen)}
                >
                  <span className="choice-radio" />
                  <span>
                    <b>{option.label}</b>
                    {option.detail ? <small>{option.detail}</small> : null}
                  </span>
                </button>
              ))}
            </div>
            {selected ? (
              <div className="choice-reply">
                <div className="label">
                  <Check size={9} />
                  记录
                </div>
                <p>{selected.reply}</p>
                <EvidenceNote ids={selected.grants} />
              </div>
            ) : null}
          </>
        )}
      </section>
    );
  }

  return null;
}

function SpotCard({
  spot,
  onClose,
}: {
  spot: Hotspot;
  onClose: () => void;
}) {
  const evidenceItem = spot.evidenceId
    ? allEvidence.find((item) => item.id === spot.evidenceId)
    : undefined;
  return (
    <div className="spot-sheet" role="status">
      <div className="spot-sheet-top">
        <span className="eyebrow">
          {spot.kind === "clue"
            ? "现场勘验 / EVIDENCE"
            : spot.kind === "person"
              ? "人物 / PERSON"
              : "阅注 / MARGINALIA"}
        </span>
        <button
          type="button"
          className="spot-close"
          onClick={onClose}
          aria-label="收起勘验卡"
        >
          <X size={12} />
        </button>
      </div>
      <h4>{spot.title}</h4>
      <p>{spot.description}</p>
      <div className="spot-foot">
        <span>
          {evidenceItem
            ? `${evidenceItem.no} · 已收入物证袋`
            : "已记入阅注"}
        </span>
        <span className="mono" style={{ color: "var(--red-deep)" }}>
          {evidenceItem ? <Check size={10} /> : <Lightbulb size={10} />}
        </span>
      </div>
    </div>
  );
}

export function ArchiveView({
  onNavigate,
  showToast,
}: {
  onNavigate: (view: ViewId) => void;
  showToast: (message: string) => void;
}) {
  const {
    save,
    scene,
    currentProgress,
    openScene,
    advance,
    goBack,
    inspectHotspot,
    isSceneUnlocked,
    caseReady,
    caseClosed,
    collectedEvidence,
  } = useGame();
  const [activeSpot, setActiveSpot] = useState<Hotspot | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const streamRef = useRef<HTMLDivElement>(null);
  const prevScene = useRef(scene.id);

  const activeProgress =
    save.sceneStates[scene.id] ?? currentProgress;
  const completed = Boolean(activeProgress.completed);
  const safeBeat = Math.min(activeProgress.beat, scene.beats.length - 1);
  const currentBeat = scene.beats[safeBeat];
  const foundSpots = scene.hotspots.filter((spot) =>
    save.hotspots.includes(`${scene.id}:${spot.id}`),
  );
  const visibleBeats = useMemo(() => {
    const count = completed
      ? scene.beats.length
      : Math.min(scene.beats.length, activeProgress.beat + 1);
    return scene.beats.slice(0, count);
  }, [scene.beats, activeProgress.beat, completed]);

  const askedCount =
    currentBeat?.type === "questions"
      ? (activeProgress.asked[safeBeat] ?? []).length
      : 0;
  const minimumAsked =
    currentBeat?.type === "questions"
      ? Math.min(3, currentBeat.options.length)
      : 0;
  const hasChoice =
    currentBeat?.type !== "choice" ||
    Boolean(activeProgress.choices[safeBeat]);
  const questionsDone =
    currentBeat?.type !== "questions" || askedCount >= minimumAsked;
  const blocked = !hasChoice || !questionsDone;
  const lastBeat = safeBeat >= scene.beats.length - 1;
  const progressPercent = Math.round(
    (completed ? 1 : (safeBeat + 1) / scene.beats.length) * 100,
  );
  const nextScene = scene.next ? scenesById(scene.next) : undefined;
  const canGoNext = nextScene ? isSceneUnlocked(nextScene.id) : false;

  useEffect(() => {
    setActiveSpot(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [scene.id]);

  useEffect(() => {
    if (!save.started || save.sceneStates[scene.id]) return;
    openScene(scene.id);
  }, [save.started, save.sceneStates, scene.id, openScene]);

  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.scrollTo({
        top: streamRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
    if (prevScene.current !== scene.id) {
      prevScene.current = scene.id;
      return;
    }
    const node = document.getElementById(`beat-${scene.id}-${safeBeat}`);
    if (node && window.innerWidth <= 900) {
      window.setTimeout(() => {
        node.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 90);
    }
  }, [safeBeat, scene.id]);

  const handleSpot = (spot: Hotspot) => {
    setActiveSpot(spot);
    const key = `${scene.id}:${spot.id}`;
    if (!save.hotspots.includes(key)) {
      inspectHotspot(scene.id, spot.id);
      if (spot.evidenceId) {
        const item = allEvidence.find((entry) => entry.id === spot.evidenceId);
        showToast(
          item
            ? `物证已入卷：${item.name}`
            : `阅注已记录：${spot.title}`,
        );
      } else {
        showToast(`阅注已记录：${spot.title}`);
      }
    }
  };

  const handleAdvance = () => {
    if (blocked) return;
    if (completed) return;
    advance();
    if (!lastBeat) {
      showToast(
        currentBeat?.type === "questions"
          ? "询问记录已归入卷宗"
          : "案卷翻过一页",
      );
    } else {
      showToast("本章已归入卷宗");
    }
  };

  return (
    <div className="scene-view">
      <header className="scene-head">
        <div>
          <div className="scene-chapter">
            <span className="numeral">{scene.numeral}</span>
            {scene.chapter} / {scene.date}
          </div>
          <h1 className="scene-title">{scene.title}</h1>
          <p className="scene-sub">{scene.subtitle}</p>
        </div>
        <div className="scene-file-meta">
          <span className="mono">
            <MapPin size={9} style={{ display: "inline", marginRight: 4 }} />
            {scene.location}
          </span>
          <span className="mono">
            {scene.weather} · {scene.seal}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setSelectorOpen(true)}
            aria-label="打开卷宗目录"
          >
            <FolderOpen size={12} />
            目录
          </button>
        </div>
      </header>
      <div className="scene-progress-bar" aria-hidden="true">
        <i style={{ width: `${progressPercent}%` }} />
      </div>

      <div className="scene-layout">
        <div className="scene-visual-col">
          <div>
            <div className="scene-art">
              <img
                className={cn(
                  "scene-art-img",
                  scene.id === "eight-bottles" && "school",
                )}
                src={scene.bg}
                alt={`${scene.location}，${scene.weather}`}
              />
              <div className="art-vignette" />
              <div className="art-light-sweep" />
              <div className="art-label">
                <span className="dot" />
                现场影像 {scene.numeral.padStart(2, "0")} / EXHIBIT
              </div>
              <button
                type="button"
                className="art-expand"
                onClick={() => setLightboxOpen(true)}
                aria-label="查看大图"
                title="查看大图"
              >
                <Maximize2 size={12} />
              </button>
              <div className="art-caption">
                <h4>{scene.location}</h4>
                <p>
                  <span>{scene.date}</span>
                  <span>{scene.weather}</span>
                  <span>内部资料</span>
                </p>
              </div>
              {scene.hotspots.map((spot) => {
                const found = foundSpots.some((item) => item.id === spot.id);
                return (
                  <button
                    key={spot.id}
                    type="button"
                    className={cn(
                      "hotspot",
                      found && "found",
                      activeSpot?.id === spot.id && "active",
                    )}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    onClick={() => handleSpot(spot)}
                    aria-label={`勘验 ${spot.title}`}
                    title={spot.title}
                  >
                    <span>{found ? "✓" : spot.label}</span>
                  </button>
                );
              })}
              {activeSpot ? (
                <SpotCard
                  spot={{
                    ...activeSpot,
                    id: `${scene.id}:${activeSpot.id}`,
                  }}
                  onClose={() => setActiveSpot(null)}
                />
              ) : null}
            </div>
            <div className="art-footnote">
              <span>
                <Compass
                  size={9}
                  style={{ display: "inline", marginRight: 4 }}
                />
                点击影像上的红色编号进行勘验
              </span>
              <span>
                {foundSpots.length} / {scene.hotspots.length} 已查验
              </span>
            </div>
          </div>

          <div className="scene-side">
            <div className="art-objective">
              <p>{scene.objective}</p>
              <div className="objective-progress">
                <div className="objective-dots" aria-hidden="true">
                  {scene.hotspots.map((spot) => (
                    <i
                      key={spot.id}
                      className={cn(
                        savedSpot(save.hotspots, scene.id, spot.id) && "found",
                      )}
                    />
                  ))}
                </div>
                <span>
                  勘验 {foundSpots.length}/{scene.hotspots.length}
                </span>
              </div>
            </div>
            <div className="scene-quote-side">
              {scene.quote}
              <span>卷宗摘录 · {scene.date}</span>
            </div>
          </div>
        </div>

        <div className="reader">
          <div className="reader-head">
            <div className="reader-head-title">
              <BookOpen size={12} />
              案卷阅读器 / 第 {safeBeat + 1} 段，共 {scene.beats.length} 段
            </div>
            <div className="reader-head-actions">
              <button
                type="button"
                className="reader-mini-btn"
                onClick={() => setSelectorOpen(true)}
                title="卷宗目录"
              >
                <FolderOpen size={10} />
                <span>目录</span>
              </button>
              <button
                type="button"
                className="reader-mini-btn"
                onClick={() => {
                  openScene(scene.id, { restart: true });
                  showToast("已回到本章开头，已收集的物证不受影响");
                }}
                title="从头细读本章"
              >
                <RotateCcw size={10} />
                <span>重读</span>
              </button>
            </div>
          </div>

          <div className="beat-stream" ref={streamRef}>
            {visibleBeats.map((beat, index) => (
              <BeatView
                key={`${scene.id}-${index}`}
                beat={beat}
                index={index}
                sceneId={scene.id}
                current={index === safeBeat && !completed}
              />
            ))}
            {!save.started || !activeProgress ? (
              <div className="reader-foot-empty">
                <Lock size={11} />
                档案尚未解封
              </div>
            ) : null}
          </div>

          <div className="reader-foot">
            {!completed ? (
              <>
                <div className="reader-foot-status">
                  <span>
                    <FileSearch size={10} />
                    本章物证 {foundSpots.filter((spot) => spot.evidenceId).length}{" "}
                    处
                  </span>
                  <span className={cn(blocked && "warn")}>
                    {blocked ? (
                      <>
                        <HelpCircle size={10} />
                        {!hasChoice ? "请先作出选择" : "询问栏尚不足"}
                      </>
                    ) : (
                      <>
                        <Check size={10} />
                        可继续阅读
                      </>
                    )}
                  </span>
                </div>
                <div className="reader-buttons">
                  <button
                    type="button"
                    className="btn btn-ghost back-btn"
                    onClick={goBack}
                    disabled={safeBeat === 0}
                    aria-label="回看上一段"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary grow"
                    onClick={handleAdvance}
                    disabled={blocked}
                  >
                    {lastBeat ? (
                      <>
                        归入卷宗
                        <Scale size={13} />
                      </>
                    ) : (
                      <>
                        继续阅读
                        <ChevronRight size={14} className="btn-arrow" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setSelectorOpen(true)}
                    aria-label="打开章节列表"
                  >
                    <Search size={14} />
                  </button>
                </div>
                {blocked ? (
                  <div className="continue-hint">
                    <HelpCircle size={11} />
                    {!hasChoice
                      ? "这一段需要你作出选择，卷宗才能继续。"
                      : `请至少询问 ${minimumAsked} 栏（已询问 ${askedCount} 栏）。点开问题即可记录答案。`}
                  </div>
                ) : null}
              </>
            ) : (
              <div className="completion-panel">
                <Stamp sub="SECTION FILED">阅 毕</Stamp>
                <h3>本章已归入卷宗</h3>
                <p>{scene.archive}</p>
                <div className="completion-actions">
                  {scene.id === "dusk" ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-red btn-sm"
                        onClick={() => onNavigate("verdict")}
                      >
                        <Scale size={13} />
                        进入结案推演
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onNavigate("notebook")}
                      >
                        先查看手记
                      </button>
                    </>
                  ) : scene.id === "epilogue" ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onNavigate("verdict")}
                    >
                      <ArrowRight size={13} />
                      查看最终卷宗
                    </button>
                  ) : nextScene && canGoNext ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        openScene(nextScene.id);
                        showToast(`已打开：${nextScene.title}`);
                      }}
                    >
                      <ChevronRight size={13} />
                      继续 {nextScene.numeral} · {nextScene.title}
                    </button>
                  ) : caseReady ? (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onNavigate("verdict")}
                    >
                      <Scale size={13} />
                      结案推演
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onNavigate("evidence")}
                  >
                    物证 {collectedEvidence.length}/{allEvidence.length}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      openScene(scene.id, { restart: true });
                      showToast("已回到本章开头");
                    }}
                  >
                    <RotateCcw size={12} />
                    重读
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={selectorOpen}
        onClose={() => setSelectorOpen(false)}
        labelledBy="scene-selector-title"
      >
        <div className="modal-header">
          <div className="modal-eyebrow">卷宗目录 / SECTIONS</div>
          <h2 className="modal-title" id="scene-selector-title">
            从头翻到这一页
          </h2>
          <p className="modal-subtitle">
            每一章都可以重读。你已收集的物证、推演与批注不会因为重读而丢失。
          </p>
        </div>
        <div className="modal-body" style={{ paddingTop: 8 }}>
          <div className="case-toc">
            {scenes.map((entry) => {
              const state = save.sceneStates[entry.id];
              const unlocked = isSceneUnlocked(entry.id);
              return (
                <button
                  key={entry.id}
                  type="button"
                  className={cn(
                    "case-toc-row",
                    state?.completed && "done",
                    !unlocked && "locked",
                    entry.id === scene.id && "active",
                  )}
                  disabled={!unlocked}
                  onClick={() => {
                    openScene(entry.id);
                    setSelectorOpen(false);
                    showToast(`已打开：${entry.title}`);
                  }}
                >
                  <span className="no">{entry.numeral}</span>
                  <span className="name">
                    {unlocked ? entry.title : "尚未解封"}
                  </span>
                  <span className="date">
                    {entry.id === scene.id
                      ? "审阅中"
                      : state?.completed
                        ? "已阅"
                        : entry.date.slice(0, 7)}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="timeline-note" style={{ marginTop: 15 }}>
            {caseClosed
              ? "卷一已经结案。你仍可以回头核对你签过字的每一页。"
              : caseReady
                ? "你已经读完案发经过。接下来需要在手记里完成至少三张推演卡，才能签署结案报告。"
                : "红绳只在你眼前。按自己的顺序读，不必按章节编号。"}
          </div>
        </div>
        <div className="modal-footer">
          <span className="mono">
            已收集 {collectedEvidence.length} / {allEvidence.length} 件物证
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setSelectorOpen(false)}
          >
            合上目录
          </button>
        </div>
      </Modal>

      <ImageLightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        src={scene.bg}
        title={`${scene.location} · ${scene.title}`}
        subtitle={`${scene.date} / ${scene.weather} / 内部审阅`}
      />
    </div>
  );
}

function savedSpot(
  hotspots: string[],
  sceneId: string,
  hotspotId: string,
) {
  return hotspots.includes(`${sceneId}:${hotspotId}`);
}

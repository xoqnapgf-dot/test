import { MODE_LABEL, TOUR, type NightMode, type TourStop } from "../data/tour";
import { Icon, LandmarkGlyph } from "./Glyphs";

type ModeSwitchProps = {
  mode: NightMode;
  onChange: (mode: NightMode) => void;
  compact?: boolean;
};

export function ModeSwitch({ mode, onChange, compact }: ModeSwitchProps) {
  const options: { value: NightMode; icon: typeof Icon.Sun }[] = [
    { value: "day", icon: Icon.Sun },
    { value: "dusk", icon: Icon.Dusk },
    { value: "night", icon: Icon.Moon },
  ];
  return (
    <div className={`modeswitch ${compact ? "modeswitch--compact" : ""}`} role="group" aria-label="沙盘光照">
      {options.map(({ value, icon: ModeIcon }) => (
        <button
          key={value}
          type="button"
          className={mode === value ? "is-active" : ""}
          aria-pressed={mode === value}
          onClick={() => onChange(value)}
          title={`${MODE_LABEL[value].cn} · ${MODE_LABEL[value].ru}`}
        >
          <ModeIcon className="modeswitch__icon" />
          <span className="modeswitch__label">{MODE_LABEL[value].cn}</span>
        </button>
      ))}
    </div>
  );
}

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29.5" fill="none" stroke="currentColor" strokeWidth="1" opacity=".45" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" strokeWidth=".7" opacity=".28" />
      <path
        d="M12 39c6-9 13-13 20-13s14 4 20 13M12 39h40M22 38V25l10 14M42 38V25L32 39"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M18 44h28" stroke="currentColor" strokeWidth=".8" opacity=".5" />
      <circle cx="32" cy="17" r="1.4" fill="currentColor" />
    </svg>
  );
}

export type HeaderProps = {
  mode: NightMode;
  onMode: (mode: NightMode) => void;
  clock: string;
  dateLabel: string;
  soundOn: boolean;
  onSound: () => void;
  archiveOpen: boolean;
  notesOpen: boolean;
  onHome: () => void;
  onArchive: () => void;
  onNotes: () => void;
};

export function Header(props: HeaderProps) {
  return (
    <header className="topbar">
      <button type="button" className="brand" onClick={props.onHome} aria-label="回到沙盘总览">
        <span className="brand__mark">
          <BrandMark />
        </span>
        <span className="brand__text">
          <span className="brand__ru">ВЛАДИВОСТОК</span>
          <span className="brand__sub">MINIATURE CITY · 符拉迪沃斯托克微缩沙盘</span>
        </span>
      </button>

      <nav className="topnav" aria-label="主导航">
        <button
          type="button"
          className={!props.archiveOpen && !props.notesOpen ? "is-active" : ""}
          onClick={props.onHome}
        >
          <span>沙盘导览</span>
          <em>01</em>
        </button>
        <button
          type="button"
          className={props.archiveOpen ? "is-active" : ""}
          onClick={props.onArchive}
        >
          <span>地标档案</span>
          <em>02</em>
        </button>
        <button
          type="button"
          className={props.notesOpen ? "is-active" : ""}
          onClick={props.onNotes}
        >
          <span>沙盘手记</span>
          <em>03</em>
        </button>
      </nav>

      <div className="topbar__right">
        <div className="clockbox" aria-label="符拉迪沃斯托克当地时间">
          <span className="clockbox__label">LOCAL</span>
          <span className="clockbox__time">{props.clock}</span>
          <span className="clockbox__meta">
            UTC+10 · {props.dateLabel}
          </span>
        </div>
        <ModeSwitch mode={props.mode} onChange={props.onMode} />
        <button
          type="button"
          className={`round-button ${props.soundOn ? "is-active" : ""}`}
          onClick={props.onSound}
          aria-pressed={props.soundOn}
          title={props.soundOn ? "关闭合成环境音" : "打开合成环境音（海浪与和声）"}
        >
          {props.soundOn ? <Icon.SoundOn /> : <Icon.SoundOff />}
          {props.soundOn && <span className="eq" aria-hidden="true"><i /><i /><i /></span>}
        </button>
      </div>
    </header>
  );
}

export function ChapterCard({
  stop,
  onArchive,
  active,
}: {
  stop: TourStop;
  onArchive: (id: string) => void;
  active: boolean;
}) {
  return (
    <article className={`chapter ${active ? "is-visible" : ""}`} key={stop.id}>
      <span className="chapter__watermark" aria-hidden="true">
        <LandmarkGlyph kind={stop.glyph} />
      </span>
      <div className="chapter__head">
        <span className="chapter__num">{stop.numeral}</span>
        <div className="chapter__headtext">
          <span className="eyebrow">{stop.kicker}</span>
          <span className="chapter__coord">{stop.coords}</span>
        </div>
        <span className="chapter__ord">
          {stop.numeral === "00" ? "PROLOGUE" : stop.numeral === "06" ? "EPILOGUE" : "STOP"}
        </span>
      </div>
      <h1 className="chapter__title">{stop.name}</h1>
      <div className="chapter__ru">
        <span>{stop.ru}</span>
        <i />
        <em>{stop.en}</em>
      </div>
      <p className="chapter__desc">{stop.description}</p>
      <div className="chapter__facts">
        {stop.facts.map((fact) => (
          <div className="fact" key={fact.label}>
            <span className="fact__label">{fact.label}</span>
            <strong className="fact__value">{fact.value}</strong>
            {fact.note && <span className="fact__note">{fact.note}</span>}
          </div>
        ))}
      </div>
      <div className="chapter__foot">
        <button type="button" onClick={() => onArchive(stop.id)}>
          读这一站的手记
          <Icon.Arrow />
        </button>
        <span className="chapter__bearing">{stop.bearing}</span>
      </div>
    </article>
  );
}

export function SideIndex({
  stopIndex,
  onSelect,
  stats,
  open,
}: {
  stopIndex: number;
  onSelect: (index: number) => void;
  stats: { buildings: number; trees: number };
  open: boolean;
}) {
  return (
    <aside className={`side-index ${open ? "is-open" : ""}`} aria-label="导览目录">
      <div className="side-index__head">
        <span>导览目录</span>
        <em>07 / STOPS</em>
      </div>
      <ol>
        {TOUR.map((stop, index) => (
          <li key={stop.id}>
            <button
              type="button"
              className={index === stopIndex ? "is-active" : ""}
              onClick={() => onSelect(index)}
            >
              <span className="side-index__num">{stop.numeral}</span>
              <span className="side-index__name">{stop.name}</span>
              <span className="side-index__line" />
            </button>
          </li>
        ))}
      </ol>
      <div className="side-index__plate">
        <div>
          <span>MODEL</span>
          <strong>VLK · 047</strong>
        </div>
        <div>
          <span>BLOCKS</span>
          <strong>{stats.buildings || "—"}</strong>
        </div>
        <div>
          <span>TREES</span>
          <strong>{stats.trees || "—"}</strong>
        </div>
        <div>
          <span>SCALE</span>
          <strong>1 : 2000</strong>
        </div>
      </div>
      <span className="side-index__watermark">131°E</span>
    </aside>
  );
}

export function TourBar({
  stopIndex,
  progress,
  playing,
  speed,
  labels,
  onSelect,
  onPrev,
  onNext,
  onToggle,
  onSpeed,
  onLabels,
}: {
  stopIndex: number;
  progress: number;
  playing: boolean;
  speed: number;
  labels: boolean;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggle: () => void;
  onSpeed: () => void;
  onLabels: () => void;
}) {
  const overall = ((stopIndex + progress) / TOUR.length) * 100;
  return (
    <footer className="tourbar">
      <div className="tourbar__topline">
        <span className="tourbar__label">
          <em>GUIDED WALK</em>
          <i style={{ width: `${overall}%` }} />
        </span>
      </div>
      <div className="tourbar__inner">
        <div className="transport">
          <button type="button" className="icon-button" onClick={onPrev} aria-label="上一站" title="上一站（←）">
            <Icon.Prev />
          </button>
          <button
            type="button"
            className={`play-button ${playing ? "is-playing" : ""}`}
            onClick={onToggle}
            aria-label={playing ? "暂停导览" : "继续导览"}
            title={playing ? "暂停导览（空格）" : "继续导览（空格）"}
          >
            {playing ? <Icon.Pause /> : <Icon.Play />}
            <span className="play-button__ring" aria-hidden="true" />
          </button>
          <button type="button" className="icon-button" onClick={onNext} aria-label="下一站" title="下一站（→）">
            <Icon.Next />
          </button>
          <div className="transport__status">
            <span className={`dot ${playing ? "is-live" : ""}`} />
            <span className="transport__state">{playing ? "自动导览中" : "自由观察"}</span>
            <span className="transport__sub">{playing ? "AUTO TOUR" : "PAUSED"}</span>
          </div>
        </div>

        <div className="stops" role="tablist" aria-label="导览站点">
          {TOUR.map((stop, index) => {
            const isActive = index === stopIndex;
            return (
              <button
                key={stop.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`stop-tab ${isActive ? "is-active" : ""}`}
                onClick={() => onSelect(index)}
              >
                <span className="stop-tab__rail">
                  <span
                    className="stop-tab__fill"
                    style={{ transform: `scaleX(${isActive ? Math.max(0.02, progress) : 0})` }}
                  />
                </span>
                <span className="stop-tab__meta">
                  <span className="stop-tab__num">{stop.numeral}</span>
                  <span className="stop-tab__name">{stop.name}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="tourbar__tools">
          <button type="button" className="text-button" onClick={onSpeed} title="切换导览速度">
            {speed}×
            <span>速度</span>
          </button>
          <button
            type="button"
            className={`text-button ${labels ? "is-active" : ""}`}
            onClick={onLabels}
            aria-pressed={labels}
            title="显示或隐藏地标标记（L）"
          >
            <Icon.Tags />
            <span>地标</span>
          </button>
        </div>
      </div>
    </footer>
  );
}

export function SceneTools({
  labels,
  onLabels,
  onReset,
  onFullscreen,
  onArchive,
  onNotes,
}: {
  labels: boolean;
  onLabels: () => void;
  onReset: () => void;
  onFullscreen: () => void;
  onArchive: () => void;
  onNotes: () => void;
}) {
  return (
    <div className="scene-tools" aria-label="沙盘工具">
      <button
        type="button"
        className={labels ? "is-active" : ""}
        onClick={onLabels}
        title="地标标记（L）"
        aria-pressed={labels}
      >
        <Icon.Tags />
      </button>
      <button type="button" onClick={onArchive} title="打开地标档案">
        <Icon.Archive />
      </button>
      <button type="button" onClick={onNotes} title="打开沙盘手记">
        <Icon.Note />
      </button>
      <button type="button" onClick={onReset} title="回到本站视角">
        <Icon.Reset />
      </button>
      <button type="button" onClick={onFullscreen} title="全屏观看">
        <Icon.Expand />
      </button>
    </div>
  );
}

export function IntroCurtain({
  leaving,
  onSkip,
  status,
}: {
  leaving: boolean;
  onSkip: () => void;
  status: string;
}) {
  return (
    <div
      className={`intro-curtain ${leaving ? "is-leaving" : ""}`}
      onClick={onSkip}
      role="presentation"
    >
      <div className="intro-curtain__contours" aria-hidden="true">
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g fill="none" stroke="currentColor" strokeWidth="1" opacity=".18">
            <path d="M-100 670c240-180 380-90 520-230S760 160 1060 220s420 300 500 250" />
            <path d="M-100 720c260-180 400-80 540-220S800 210 1080 260s380 280 480 230" />
            <path d="M-100 770c280-170 420-70 570-205S850 270 1110 310s340 250 450 210" />
            <path d="M-100 820c300-160 450-55 600-190S900 330 1150 360s300 220 410 195" />
            <circle cx="240" cy="690" r="150" />
            <circle cx="240" cy="690" r="210" />
            <circle cx="1180" cy="230" r="120" />
            <circle cx="1180" cy="230" r="190" />
          </g>
          <g stroke="currentColor" strokeWidth=".8" opacity=".14">
            <path d="M0 900 420 480M1440 0 860 580M720 0v900M0 450h1440" />
          </g>
        </svg>
      </div>
      <div className="intro-curtain__inner">
        <span className="intro-curtain__eyebrow">МИНИАТЮРНЫЙ ГОРОД · 城市沙盘 047</span>
        <h2 className="intro-curtain__title">
          <span>ВЛАДИВОСТОК</span>
          <em>符拉迪沃斯托克</em>
        </h2>
        <p className="intro-curtain__sub">
          一座山、两片海、三座桥。
          <br />
          沿着自动导览，走进微缩的太平洋港口。
        </p>
        <div className="intro-curtain__loading">
          <span>{status}</span>
          <i />
        </div>
        <button type="button" className="intro-curtain__enter" onClick={(event) => { event.stopPropagation(); onSkip(); }}>
          进入沙盘
          <Icon.Arrow />
        </button>
        <span className="intro-curtain__skip">或点击任意位置</span>
      </div>
      <div className="intro-curtain__stamp" aria-hidden="true">
        <BrandMark />
        <span>43°06′N</span>
        <span>131°53′E</span>
      </div>
    </div>
  );
}

export function FallbackScene() {
  return (
    <div className="fallback" role="img" aria-label="符拉迪沃斯托克微缩沙盘的静态线描示意图">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="fb-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9e0cf" />
            <stop offset=".62" stopColor="#f2e8d7" />
            <stop offset="1" stopColor="#e3d7c2" />
          </linearGradient>
          <linearGradient id="fb-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5d8d8b" />
            <stop offset="1" stopColor="#32696c" />
          </linearGradient>
          <linearGradient id="fb-land" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#b8c49a" />
            <stop offset="1" stopColor="#8fa27d" />
          </linearGradient>
          <radialGradient id="fb-sun" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#ffe7b8" stopOpacity=".9" />
            <stop offset="1" stopColor="#ffe7b8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#fb-sky)" />
        <circle cx="1080" cy="240" r="280" fill="url(#fb-sun)" />
        <g stroke="#7c8874" fill="none" opacity=".3">
          <path d="M-40 560C250 430 420 500 620 400s400-170 700-60 340 130 500 70" />
          <path d="M-40 600c280-120 430-70 640-170s420-140 690-40 300 110 480 60" />
          <path d="M-40 640c300-100 440-30 660-130s420-110 680-20 280 90 470 40" />
        </g>
        <g transform="translate(240 380)">
          <path d="M0 210 150 70l180-30 190 70 120 130-80 130-420 20-180-80Z" fill="url(#fb-land)" stroke="#7b8e70" />
          <path d="M420 230 540 150l160 30 80 110-120 120-200 30-100-90Z" fill="url(#fb-land)" stroke="#7b8e70" />
          <path d="M130 320c90-90 150-90 230-150 70-50 140-40 190 10l40 90c-120 90-260 120-420 130Z" fill="url(#fb-sea)" />
          <g stroke="#f0e6d2" strokeWidth="4" fill="none">
            <path d="M280 292c40-70 100-110 150-110s90 30 120 80" />
            <path d="M300 296V214l40 78M400 286V196l44 94" />
            <path d="M520 372c46-82 100-126 150-126s94 32 124 84" opacity=".9" />
            <path d="M540 374V286l42 84M642 362v-94l46 100" opacity=".9" />
          </g>
          <g fill="#e5d9c2" stroke="#8f7d65">
            <rect x="190" y="200" width="26" height="46" />
            <rect x="224" y="186" width="20" height="58" />
            <rect x="252" y="205" width="32" height="38" />
            <rect x="300" y="170" width="18" height="60" />
            <rect x="324" y="184" width="26" height="44" />
            <rect x="356" y="196" width="16" height="34" />
            <rect x="384" y="180" width="24" height="48" />
            <rect x="420" y="200" width="20" height="30" />
            <rect x="184" y="252" width="24" height="24" />
            <rect x="220" y="246" width="18" height="30" />
            <rect x="258" y="260" width="30" height="22" />
            <rect x="306" y="242" width="26" height="30" />
            <rect x="346" y="250" width="20" height="22" />
            <rect x="382" y="240" width="26" height="34" />
          </g>
          <g stroke="#a35a44" strokeWidth="7" fill="none" opacity=".85">
            <path d="M204 200l16-10 14 10M246 205l14-10 14 10M336 184l14-8 12 8M394 180l12-8 18 8" />
          </g>
          <g fill="none" stroke="#6f8c68" strokeWidth="5">
            <path d="M470 190c14-30 44-46 70-24 18 16 4 42-18 42-16 0-24-12-16-22" />
            <circle cx="490" cy="196" r="13" fill="#78966e" stroke="none" />
            <circle cx="462" cy="206" r="9" fill="#6e8b65" stroke="none" />
            <circle cx="514" cy="204" r="10" fill="#86a078" stroke="none" />
          </g>
          <g transform="translate(520 100)">
            <path d="M0 80V30h24v50M-8 34 12 8l20 26" fill="#efe6d3" stroke="#7e715d" strokeWidth="3" />
            <path d="M14 4v-10" stroke="#a75942" strokeWidth="4" />
            <circle cx="14" cy="-10" r="5" fill="#e9c47f" stroke="#a75942" strokeWidth="2" />
          </g>
          <path d="M120 332c-30 8-52 22-70 40" stroke="#cfc2a8" strokeWidth="8" fill="none" />
          <g fill="#eee5d3" stroke="#8b7f68" strokeWidth="2">
            <rect x="92" y="352" width="14" height="34" />
            <rect x="110" y="358" width="12" height="28" />
          </g>
          <path d="M250 376c20 6 40 8 70 6" stroke="#d9cdb2" strokeWidth="10" fill="none" opacity=".7" />
          <path d="M260 390c50 10 110 10 180-4M500 400c60 12 120 12 180-2" stroke="#e9e1cf" strokeWidth="2" fill="none" opacity=".35" />
        </g>
        <g stroke="#6f7e6d" fill="none" strokeWidth="1" opacity=".55">
          <path d="M980 700c50-50 80-50 120-12" />
          <path d="M1110 660c30-30 52-30 74-10" />
          <circle cx="1000" cy="704" r="2" fill="#6f7e6d" />
        </g>
      </svg>
      <div className="fallback__badge">
        <span>静态视图</span>
        <p>当前浏览器未启用 WebGL。导览内容与档案仍可浏览。</p>
      </div>
    </div>
  );
}

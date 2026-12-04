import { useEffect, useRef, useState } from "react";

type Note = {
  eyebrow: string;
  title: string;
  body: string;
  source?: string;
};

const navItems = [
  { id: "field", label: "现场", index: "01" },
  { id: "timeline", label: "时间", index: "02" },
  { id: "people", label: "人物", index: "03" },
  { id: "evidence", label: "证物", index: "04" },
];

const timeline = [
  {
    time: "14:23",
    title: "七号货道吐出八瓶水",
    summary: "十元纸币被吞下，八枚硬币落进退币口；弹簧却没有停。",
    body: "齐昭投入十元，按下最下排最左侧的七号矿泉水。机器先退还八枚一元硬币，随后同一根螺旋弹簧连续转动，八瓶水接连落进出货口。",
  },
  {
    time: "约 14:25",
    title: "一句“别喝”",
    summary: "傅天勤按住洪亦贤的手腕，瓶盖已经松开半圈。",
    body: "傅天勤让洪亦贤把瓶盖拧回去。她手里的那瓶水没有被打开，后来被警察装进透明塑料袋。与此同时，操场另一侧的人仍在喝水。",
  },
  {
    time: "14:36",
    title: "马骁倒下",
    summary: "篮球从三分线附近滚开，日常声响第一次中断。",
    body: "马骁运球到三分线后停住，球从手中滑落，身体随即倒地并开始抽搐。",
  },
  {
    time: "14:38",
    title: "林小溪倒在跑道边",
    summary: "她先呕吐，随后躺倒在塑胶跑道上。",
    body: "林小溪在跑道边坐下、呕吐，然后倒在地上；手中还攥着喝过的水瓶。",
  },
  {
    time: "14:41",
    title: "刘一鸣倒下",
    summary: "第三名学生倒在乒乓球台旁，操场响起呼救声。",
    body: "杨卫东老师拨打急救电话。奔跑、哭喊和尖叫取代了刚才的球声，现场从一场体育课变成了紧急救援。",
  },
  {
    time: "14:50",
    title: "第一辆救护车到场",
    summary: "学校操场被急救人员与围观者切成两半。",
    body: "第一辆救护车开进操场。洪亦贤仍握着那瓶没有打开的水，直到有人上前询问。",
  },
  {
    time: "15:05",
    title: "警戒线拉起",
    summary: "一瓶未开封的水被装入透明塑料袋。",
    body: "警察拉起警戒线，并将洪亦贤手中的水瓶作为现场物品封存。她说，有人提醒自己不要喝。",
  },
];

const people = [
  {
    name: "洪亦贤",
    role: "目击者 / 叙述者",
    marker: "H",
    short: "十三岁时握着一瓶没有打开的水；十年后，成为法医学实习生。",
    body: "2016 年的操场目击者。她没有喝下那瓶水，也没能马上解释傅天勤为什么阻止她。十年后，寄件人写着“陈小满”的包裹重新抵达。",
  },
  {
    name: "傅天勤",
    role: "转学生 / 观察者",
    marker: "F",
    short: "第一个说出“别喝”的人，也坐进了陈小满留下的空桌。",
    body: "2016 年 2 月 22 日从江北转来。周老师安排他坐在陈小满原来的座位上；五月十三日，他及时阻止洪亦贤打开手里的水瓶。",
  },
  {
    name: "齐昭",
    role: "班长 / 送水的人",
    marker: "Q",
    short: "每个星期五买一瓶矿泉水，送到实验楼保洁间。",
    body: "陈小满生前，每周五都会买一瓶最便宜的水送给母亲王阿姨。陈小满死后，齐昭继续做这件事。案发当天，他投入十元，选择了七号矿泉水。",
  },
  {
    name: "陈小满",
    role: "缺席者 / 旧案中心",
    marker: "C",
    short: "一张空桌、一位仍在学校工作的母亲，以及一次被称作意外的坠落。",
    body: "洪亦贤和傅天勤的同班同学。2015 年十二月从实验楼四楼坠落。校方当时称，他是翻出窗户捡东西时失足。母亲王阿姨在实验楼一楼保洁间工作。",
  },
];

const exhibits: Note[] = [
  {
    eyebrow: "物证索引 / 01",
    title: "七号货道",
    body: "售货机最下排最左侧的一格，价签写着二元。当天，弹簧在一次购买后连续转动，吐出八瓶澄源矿泉水。",
    source: "第一章《八瓶水》",
  },
  {
    eyebrow: "物证索引 / 02",
    title: "十元纸币与八枚硬币",
    body: "齐昭投入一张十元纸币。八枚一元硬币从退币口落下，被贺子航捞起；随后，机器又连续吐出八瓶水。",
    source: "第一章《八瓶水》",
  },
  {
    eyebrow: "物证索引 / 03",
    title: "没有打开的水瓶",
    body: "洪亦贤手里的瓶盖已经拧松半圈。她最后把瓶盖拧紧；从操场到警戒线拉起，这瓶水始终没有开启。",
    source: "第一章《八瓶水》",
  },
  {
    eyebrow: "物证索引 / 04",
    title: "白色橡皮与草帽鸭",
    body: "2026 年五月，洪亦贤收到一块白色橡皮。上面画着一只戴草帽的鸭子，帽檐纹路完整。十年前，她见过这块橡皮的两半。",
    source: "序章《橡皮》",
  },
];

const volumes = [
  {
    title: "星期五",
    range: "01-04",
    chapters: ["八瓶水", "转学生", "三千六百块", "校长室", "幕间·一"],
  },
  {
    title: "大人们",
    range: "05-09",
    chapters: ["七号货道", "那张桌子", "十四岁", "视频", "八瓶干净的水", "幕间·二"],
  },
  {
    title: "孩子们",
    range: "10-14",
    chapters: ["认罪", "火柴", "往后退的人", "时间表", "替罪的人"],
  },
  {
    title: "第八瓶水",
    range: "15-17",
    chapters: ["黄昏", "一步之遥", "六月一日", "尾声·吉苑路十七号"],
  },
];

function BookmarkIcon({ saved }: { saved: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
      <path
        d="M6.5 4.75h11v15l-5.5-3.4-5.5 3.4v-15Z"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
      {diagonal ? (
        <path d="M7 17 17 7M8 7h9v9" />
      ) : (
        <path d="M4 12h15m-6-6 6 6-6 6" />
      )}
    </svg>
  );
}

function ChevronIcon({ open = false }: { open?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`icon chevron ${open ? "is-open" : ""}`}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function BottleGlyph({ index }: { index: number }) {
  const fillId = `water-fill-${index}`;
  const rippleId = `water-ripple-${index}`;
  return (
    <svg className="bottle-glyph" viewBox="0 0 56 138" aria-hidden="true">
      <defs>
        <linearGradient id={fillId} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#c8e2d9" stopOpacity=".14" />
          <stop offset=".22" stopColor="#f4fff8" stopOpacity=".2" />
          <stop offset=".58" stopColor="#9fc1b6" stopOpacity=".04" />
          <stop offset="1" stopColor="#dfefe8" stopOpacity=".22" />
        </linearGradient>
        <filter id={rippleId} x="-5%" y="-8%" width="110%" height="116%">
          <feTurbulence type="fractalNoise" baseFrequency=".035 .16" numOctaves="1" seed={index + 5} result="liquid-grain" />
          <feDisplacementMap in="SourceGraphic" in2="liquid-grain" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <path d="M20 8h16v12H20z" fill="#bccfc6" fillOpacity=".5" stroke="#c6d7ce" strokeWidth="1" />
      <path d="M18 19h20v8c0 5 3 8 7 11 4 4 6 9 6 16v65c0 7-4 11-11 11H16c-7 0-11-4-11-11V54c0-7 2-12 7-16 4-3 6-6 6-11v-8Z" fill={`url(#${fillId})`} stroke="#c8ddd3" strokeWidth="1.4" />
      <path d="M8 82c8-4 12 3 20 0s13-3 22 1v34c0 6-4 9-10 9H16c-5 0-8-3-8-9V82Z" fill="#8bb9ae" fillOpacity=".17" filter={`url(#${rippleId})`} />
      <path d="M13 48v65m3-84h7m14 0h5" fill="none" stroke="#f1faf5" strokeOpacity=".7" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M10 67c8-2 26-2 36 0m-36 6c9-2 27-2 36 0" fill="none" stroke="#cde3da" strokeOpacity=".34" strokeWidth="1" />
      <path d="M19 37c4 3 14 3 18 0" fill="none" stroke="#d8ebe2" strokeOpacity=".6" strokeWidth="1" />
    </svg>
  );
}

function SceneMap() {
  return (
    <svg className="scene-map" viewBox="0 0 760 430" role="img" aria-labelledby="map-title map-desc">
      <title id="map-title">蕴德中学操场东北角现场示意</title>
      <desc id="map-desc">饮料机位于香樟树下。树冠遮挡了操场边摄像头的大半视野，跑道从画面下方经过。</desc>
      <defs>
        <pattern id="map-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0v28" fill="none" stroke="#9d9e8c" strokeOpacity=".19" strokeWidth=".7" />
        </pattern>
        <pattern id="track-lines" width="16" height="16" patternTransform="rotate(-12)" patternUnits="userSpaceOnUse">
          <path d="M0 0v16" stroke="#a9a797" strokeOpacity=".38" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="760" height="430" fill="#e9e4d8" />
      <rect width="760" height="430" fill="url(#map-grid)" />
      <path d="M-30 344c158-48 304-47 435-17 126 28 229 25 390-30v178H-30Z" fill="#d5d0c2" />
      <path d="M-30 344c158-48 304-47 435-17 126 28 229 25 390-30v178H-30Z" fill="url(#track-lines)" />
      <path d="M-20 327c147-46 298-44 425-16 136 30 238 26 370-17" fill="none" stroke="#8d9185" strokeOpacity=".72" strokeWidth="2" />
      <path d="M-20 385c147-45 298-44 425-16 136 30 238 26 370-17" fill="none" stroke="#8d9185" strokeOpacity=".72" strokeWidth="2" />
      <text x="57" y="389" className="map-small">塑胶跑道</text>

      <g className="map-tree">
        <path d="M478 186 449 100m29 86 50-106m-50 107 3-111m-5 113 91-67m-95 61-93-69" fill="none" stroke="#6c7968" strokeWidth="5" strokeLinecap="round" />
        <circle cx="410" cy="103" r="46" fill="#aab09c" fillOpacity=".7" stroke="#8d9784" strokeWidth="1.4" />
        <circle cx="471" cy="77" r="51" fill="#bdc2ac" fillOpacity=".79" stroke="#939a83" strokeWidth="1.4" />
        <circle cx="529" cy="105" r="45" fill="#aab59d" fillOpacity=".77" stroke="#8c9783" strokeWidth="1.4" />
        <circle cx="457" cy="130" r="42" fill="#a2ae97" fillOpacity=".7" stroke="#899482" strokeWidth="1.4" />
        <path d="M394 92c20-13 35-10 46 4m8-32c14-12 34-12 48 3m7 47c17-11 29-9 40 2m-95 20c14-10 27-9 40 2" fill="none" stroke="#e6e1d4" strokeOpacity=".55" strokeWidth="2" />
      </g>

      <g className="map-camera">
        <path d="M665 54h18v12h-18z" fill="#5b6961" />
        <path d="m683 57 15-5v16l-15-5" fill="#5b6961" />
        <path d="M674 67v16" stroke="#5b6961" strokeWidth="2" />
        <path className="camera-sight" d="M664 73 520 198" fill="none" stroke="#b15a45" strokeWidth="1.8" strokeDasharray="5 7" />
        <path d="M642 92 550 178" fill="none" stroke="#b15a45" strokeOpacity=".3" strokeWidth="1" />
        <text x="620" y="42" className="map-red">操场边摄像头</text>
      </g>

      <g className="map-machine">
        <rect x="552" y="177" width="115" height="132" rx="3" fill="#657f7c" stroke="#445752" strokeWidth="2" />
        <rect x="565" y="190" width="78" height="74" fill="#20322f" stroke="#aeb8a8" strokeWidth="3" />
        <path d="M572 203h63m-63 14h63m-63 14h63" stroke="#cbd8c7" strokeOpacity=".65" strokeWidth="3" />
        <path d="M650 198v97" stroke="#c8c6b7" strokeWidth="2" />
        <rect x="565" y="276" width="83" height="20" fill="#d8d1bf" />
        <rect x="582" y="282" width="47" height="4" fill="#6c7770" />
        <text x="576" y="325" className="map-label">饮料机</text>
        <circle cx="548" cy="242" r="15" fill="#b65f4b" />
        <text x="548" y="247" textAnchor="middle" className="map-number">07</text>
      </g>

      <path d="M406 154c30 11 69 22 116 26" fill="none" stroke="#879081" strokeWidth="1" strokeDasharray="3 5" />
      <text x="324" y="207" className="map-label">树冠遮蔽</text>
      <text x="328" y="224" className="map-small">监控视野不完整</text>
      <text x="43" y="47" className="map-label">蕴德中学 · 操场东北角</text>
      <text x="44" y="65" className="map-small">现场示意 / NOT TO SCALE</text>
      <path d="M719 110v-33m0 0-5 9m5-9 5 9" fill="none" stroke="#5e6860" strokeWidth="1.5" />
      <text x="714" y="126" className="map-small">N</text>
    </svg>
  );
}

function EmptyDesk() {
  return (
    <svg className="desk-drawing" viewBox="0 0 500 260" role="img" aria-labelledby="desk-title">
      <title id="desk-title">一张空着的课桌示意</title>
      <path d="M32 217h432" stroke="#92988b" strokeWidth="1" />
      <path d="M96 77h214l-10 21H86z" fill="#d4cec0" stroke="#69756e" strokeWidth="1.8" />
      <path d="M86 98h224v15H86z" fill="#e8e2d5" stroke="#69756e" strokeWidth="1.8" />
      <path d="m105 113-9 102m188-102 11 102m-175-74h157v42H120z" fill="none" stroke="#69756e" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M142 156v61m102-61v61m-119 0h135" fill="none" stroke="#879087" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M348 81c21 0 37 17 37 38v36m-56-74c-16 3-27 17-27 35" fill="none" stroke="#b45f4b" strokeWidth="1.4" strokeDasharray="4 5" />
      <path d="M343 184c-13 5-22 15-22 30m90 0c-4-17-15-28-33-31" fill="none" stroke="#b45f4b" strokeWidth="1.4" strokeDasharray="4 5" />
      <circle cx="360" cy="128" r="53" fill="none" stroke="#b45f4b" strokeOpacity=".4" strokeWidth="1" />
      <path d="M355 62v-15m0 0-5 7m5-7 5 7" fill="none" stroke="#b45f4b" strokeWidth="1.3" />
      <text x="366" y="54" className="desk-mark">空置</text>
      <text x="84" y="243" className="desk-caption">陈小满的座位 / 示意</text>
    </svg>
  );
}

function EraserDrawing() {
  return (
    <svg className="eraser-drawing" viewBox="0 0 380 220" role="img" aria-labelledby="eraser-title">
      <title id="eraser-title">画着草帽鸭子的白色橡皮</title>
      <defs>
        <linearGradient id="eraser-top" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f5f1e7" />
          <stop offset="1" stopColor="#d6d2c7" />
        </linearGradient>
        <filter id="eraser-shadow" x="-20%" y="-30%" width="150%" height="180%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="5" />
          <feOffset dy="8" />
          <feComponentTransfer>
            <feFuncA type="linear" slope=".24" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g transform="rotate(-4 190 110)" filter="url(#eraser-shadow)">
        <path d="m45 69 36-31 245 13-37 32z" fill="#f7f4ec" stroke="#babbb0" strokeWidth="1.4" />
        <path d="m45 69 244 14v88L45 153z" fill="url(#eraser-top)" stroke="#afb2a8" strokeWidth="1.5" />
        <path d="m289 83 37-32v83l-37 37z" fill="#c9c7bd" stroke="#afb2a8" strokeWidth="1.5" />
        <path d="M71 83c37 10 70 12 108 13" fill="none" stroke="#fffdf6" strokeOpacity=".9" strokeWidth="2" />
        <g fill="none" stroke="#5d8291" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M150 117c7-12 19-19 34-17 11 1 19 8 22 17 3 10-1 21-9 27-11 8-31 6-42-3-9-8-11-16-5-24Z" />
          <path d="M198 108c7-8 14-9 20-8l12 4-11 7c-5 2-11 1-18-3Z" fill="#5d8291" strokeWidth="1.2" />
          <path d="M190 103c1 5 1 12-1 18m-22 19-6 8m34-7 5 7" />
          <path d="M155 105c8-19 23-29 44-27 13 1 24 7 31 17l-11 1c-7-6-15-8-23-8-14 0-25 7-31 19z" fill="#d4b46e" stroke="#5d8291" strokeWidth="2" />
          <path d="M152 104c18-8 40-8 73-3m-66-9 7 13m11-19 4 18m12-17 2 18m12-13v12" strokeWidth="1" />
          <circle cx="192" cy="111" r="1.8" fill="#5d8291" stroke="none" />
        </g>
      </g>
    </svg>
  );
}

function readSavedState() {
  try {
    return window.localStorage.getItem("eighth-water-saved") === "true";
  } catch {
    return false;
  }
}

export default function App() {
  const [saved, setSaved] = useState(readSavedState);
  const [activeSection, setActiveSection] = useState("field");
  const [showIndex, setShowIndex] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [activeVolume, setActiveVolume] = useState(0);
  const sheetRef = useRef<HTMLElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-section]"));
    const indexedSections = new Set(navItems.map((item) => item.id));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const id = (visible?.target as HTMLElement | undefined)?.id;
        if (id && indexedSections.has(id)) setActiveSection(id);
      },
      { rootMargin: "-30% 0px -52% 0px", threshold: [0.08, 0.2, 0.4, 0.65] },
    );
    sections.forEach((section) => observer.observe(section));

    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const revealObserver = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("is-visible")),
      { threshold: 0.08 },
    );
    revealNodes.forEach((node) => revealObserver.observe(node));

    const cover = document.getElementById("cover");
    const onScroll = () => setShowIndex(window.scrollY > (cover?.offsetHeight ?? window.innerHeight) - 70);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      revealObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("eighth-water-saved", String(saved));
    } catch {
      // Browsing without storage should not interrupt the dossier.
    }
  }, [saved]);

  useEffect(() => {
    if (!selectedNote) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const opener = openerRef.current;
    const focusable = sheetRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])");
    const firstFocusable = focusable?.[0];
    const lastFocusable = focusable?.[focusable.length - 1];
    firstFocusable?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedNote(null);
        return;
      }
      if (event.key !== "Tab" || !firstFocusable || !lastFocusable) return;
      if (event.shiftKey && document.activeElement === firstFocusable) {
        event.preventDefault();
        lastFocusable.focus();
      } else if (!event.shiftKey && document.activeElement === lastFocusable) {
        event.preventDefault();
        firstFocusable.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      opener?.focus();
    };
  }, [selectedNote]);

  const goToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const showNote = (note: Note) => {
    if (!selectedNote) openerRef.current = document.activeElement as HTMLElement;
    setSelectedNote(note);
  };

  return (
    <>
      <svg className="filter-definitions" aria-hidden="true">
        <filter id="paper-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" seed="17" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </svg>
      <div className="grain-layer" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <rect width="100" height="100" filter="url(#paper-grain)" />
        </svg>
      </div>

      <section className="hero" id="cover" aria-labelledby="hero-title">
        <img
          className="hero-image"
          src="./images/yangde-schoolyard.jpg"
          alt="香樟树下的旧式校园饮料机，跑道边散落着几瓶未开启的矿泉水。"
          fetchPriority="high"
        />
        <div className="hero-shade" aria-hidden="true" />
        <header className="hero-header">
          <a href="#cover" className="wordmark" aria-label="罪恶世界，回到封面">
            <span className="wordmark-seal">罪</span>
            <span className="wordmark-copy">
              <strong>罪恶世界</strong>
              <small>FICTIONAL CASE ARCHIVE · VOL. 01</small>
            </span>
          </a>
          <div className="hero-header-tools">
            <a className="contents-link" href="#structure">
              <span>卷内目录</span>
              <ArrowIcon diagonal />
            </a>
            <button
              className={`save-button ${saved ? "is-saved" : ""}`}
              type="button"
              aria-pressed={saved}
              onClick={() => setSaved((value) => !value)}
            >
              <BookmarkIcon saved={saved} />
              <span>{saved ? "已存卷" : "存卷"}</span>
            </button>
          </div>
        </header>

        <div className="hero-content">
          <p className="hero-kicker"><span>第一卷</span><i />长篇悬疑推理小说</p>
          <h1 id="hero-title">
            <span className="hero-series">罪恶世界</span>
            <span className="hero-book">第八瓶水</span>
          </h1>
          <p className="hero-motto">天使与恶魔之间，只有一步之遥。</p>
          <button className="hero-open" type="button" onClick={() => goToSection("case")}>打开卷宗 <ArrowIcon /></button>
        </div>
      </section>

      <main>
        <section className="opening-section paper-section" id="case" data-section data-reveal aria-labelledby="opening-title">
          <div className="page-wrap">
            <div className="section-overline">
              <span><b className="red-dot" />卷宗摘录</span>
              <span className="overline-english">FIRST IMPRESSION <i>·</i> 2016</span>
            </div>
            <div className="opening-grid">
              <div className="opening-heading">
                <h2 id="opening-title">先吐出来的<br /><em>不是答案。</em></h2>
                <span className="opening-rule" aria-hidden="true" />
              </div>
              <div className="opening-copy">
                <p className="opening-lead">2016 年 5 月 13 日，蕴德中学操场东北角。一台自动售货机多吐出了七瓶水。</p>
                <p>十八分钟里，三名学生相继倒下。十三天后，洪亦贤才知道，那个下午的答案不在机器里，而在一桩更早被写成“意外”的旧事里。</p>
                <div className="metadata-line">
                  <span>现场时间</span><b>2016.05.13 / 星期五</b>
                </div>
                <div className="metadata-line">
                  <span>现场地点</span><b>蕴德中学 · 操场东北角</b>
                </div>
                <div className="metadata-line">
                  <span>卷内标记</span><b>七号货道 / 八瓶水 / 一张空桌</b>
                </div>
              </div>
            </div>

            <div className="opening-observation">
              <span className="observation-index">A-01</span>
              <p>“你给它什么，它就还你什么。”<br /><small>十三岁的时候，洪亦贤觉得这几乎就是公平。</small></p>
              <span className="observation-mark">现场笔记 / 01</span>
            </div>
          </div>
        </section>

        <section className="field-section paper-section" id="field" data-section data-reveal aria-labelledby="field-title">
          <div className="page-wrap">
            <div className="section-overline">
              <span><b className="red-dot" />现场复原</span>
              <span className="overline-english">LOCATION STUDY <i>·</i> 14:23</span>
            </div>
            <div className="section-heading-row">
              <h2 id="field-title">树冠遮住的<br />不只是阳光。</h2>
              <p>操场东北角，售货机、香樟树与一台看不完整现场的摄像头。</p>
            </div>

            <div className="field-layout">
              <figure className="map-figure">
                <SceneMap />
                <figcaption><span>现场示意</span><span>NOT TO SCALE / BASED ON TEXT</span></figcaption>
              </figure>
              <div className="field-notes">
                <div className="field-note">
                  <span className="note-index">01</span>
                  <div><h3>两棵老香樟</h3><p>花落在机器顶上。树冠挡住了操场边摄像头的大半视野。</p></div>
                </div>
                <div className="field-note">
                  <span className="note-index">02</span>
                  <div><h3>七号 · 澄源矿泉水</h3><p>最下排最左侧的一格，价签写着二元。</p></div>
                </div>
                <div className="field-note">
                  <span className="note-index">03</span>
                  <div><h3>“收费站”</h3><p>几名学生坐在机器旁的铁栏杆上，买水的人习惯留下找零或多买一瓶。</p></div>
                </div>
              </div>
            </div>

            <div className="record-method">
              <span className="method-stamp">记录原则</span>
              <span>看见</span><i />
              <span>以为看见</span><i />
              <span>没有看见</span>
              <p>先后写下这三件事，才算把现场留下。</p>
            </div>
          </div>
        </section>

        <section className="timeline-section" id="timeline" data-section data-reveal aria-labelledby="timeline-title">
          <div className="page-wrap timeline-wrap">
            <div className="section-overline section-overline-light">
              <span><b className="red-dot" />时间线</span>
              <span className="overline-english">THE AFTERNOON OF MAY 13</span>
            </div>
            <div className="timeline-intro">
              <div>
                <h2 id="timeline-title">五分钟。<br /><em>三个人倒下。</em></h2>
              </div>
              <p>从马骁倒地开始，日常声响依次停下。点选时间，展开当时留下的现场记录。</p>
            </div>

            <div className="timeline-list">
              {timeline.map((item, index) => (
                <button
                  type="button"
                  className="time-row"
                  key={item.time}
                  onClick={() => showNote({ eyebrow: `现场时序 / ${String(index + 1).padStart(2, "0")} · ${item.time}`, title: item.title, body: item.body, source: "第一章《八瓶水》" })}
                  aria-label={`${item.time}，${item.title}。展开现场记录`}
                >
                  <span className="time-stamp">{item.time}<i>{index === 0 ? "入场" : index === 6 ? "封控" : "现场"}</i></span>
                  <span className="time-node" aria-hidden="true"><b /></span>
                  <span className="time-copy"><strong>{item.title}</strong><small>{item.summary}</small></span>
                  <span className="time-arrow"><ArrowIcon diagonal /></span>
                </button>
              ))}
            </div>
            <p className="timeline-footnote">记录时刻依据正文所述；“约”表示叙述中的近似时间。</p>
          </div>
        </section>

        <section className="people-section paper-section" id="people" data-section data-reveal aria-labelledby="people-title">
          <div className="page-wrap">
            <div className="section-overline">
              <span><b className="red-dot" />人物索引</span>
              <span className="overline-english">A SEAT LEFT EMPTY</span>
            </div>
            <div className="people-intro">
              <div>
                <h2 id="people-title">全班都绕过<br />那张桌子。</h2>
                <p>陈小满死后，靠窗第三排的座位一直空着。傅天勤转来时，周老师把他安排在那里。</p>
              </div>
              <figure className="desk-figure">
                <EmptyDesk />
                <figcaption>座位示意 / 非教室平面图</figcaption>
              </figure>
            </div>

            <div className="people-ledger" aria-label="主要人物索引">
              {people.map((person, index) => (
                <button
                  type="button"
                  className="person-row"
                  key={person.name}
                  onClick={() => showNote({ eyebrow: `人物档案 / ${String(index + 1).padStart(2, "0")} · ${person.role}`, title: person.name, body: person.body, source: "根据序章与第一章整理" })}
                >
                  <span className="person-number">0{index + 1}</span>
                  <span className="person-seal" aria-hidden="true">{person.marker}</span>
                  <span className="person-main"><strong>{person.name}</strong><small>{person.role}</small></span>
                  <span className="person-description">{person.short}</span>
                  <span className="person-arrow"><ArrowIcon diagonal /></span>
                </button>
              ))}
            </div>

            <p className="people-note"><span>另有</span>贺子航、马骁、刘一鸣、孙浩、林小溪、张帆等人出现在操场事件中。人物信息仅陈列原文已明确的关系。</p>
          </div>
        </section>

        <section className="evidence-section" id="evidence" data-section data-reveal aria-labelledby="evidence-title">
          <div className="page-wrap evidence-wrap">
            <div className="section-overline section-overline-light">
              <span><b className="red-dot" />证物登记</span>
              <span className="overline-english">OBJECTS THAT REMAIN</span>
            </div>
            <div className="evidence-intro">
              <div>
                <h2 id="evidence-title">八瓶水。<br /><em>一只没有开启的瓶子。</em></h2>
                <p>先落下的是找零，随后是水。那瓶没有被喝下去的水，陪着洪亦贤走到了警戒线外。</p>
              </div>
              <div className="water-stamp" aria-hidden="true"><span>07</span><small>货道</small></div>
            </div>

            <div className="bottle-array" role="img" aria-label="八瓶澄源矿泉水的视觉示意">
              {Array.from({ length: 8 }, (_, index) => (
                <div className={`bottle-unit bottle-unit-${index + 1}`} key={index}>
                  <BottleGlyph index={index + 1} />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
              ))}
            </div>
            <div className="bottle-caption"><span>同一次购买</span><i /> <span>七号货道</span><i /> <span>8 × 澄源矿泉水</span></div>

            <div className="evidence-grid">
              <div className="exhibit-ledger" aria-label="物证索引">
                <p className="ledger-heading">打开一项物证记录 <span>CLICK TO INSPECT</span></p>
                {exhibits.map((item, index) => (
                  <button className="exhibit-row" type="button" key={item.title} onClick={() => showNote(item)}>
                    <span className="exhibit-no">0{index + 1}</span>
                    <span className="exhibit-name">{item.title}</span>
                    <span className="exhibit-arrow"><ArrowIcon diagonal /></span>
                  </button>
                ))}
              </div>
              <figure className="eraser-figure">
                <EraserDrawing />
                <figcaption><span>2026.05.13</span><span>鸭子的草帽是完整的。</span></figcaption>
              </figure>
            </div>
            <p className="evidence-bottom-note">物证为叙事索引，不构成现实案件鉴定结论。</p>
          </div>
        </section>

        <section className="structure-section paper-section" id="structure" data-section data-reveal aria-labelledby="structure-title">
          <div className="page-wrap">
            <div className="section-overline">
              <span><b className="red-dot" />卷内目录</span>
              <span className="overline-english">FOUR MOVEMENTS</span>
            </div>
            <div className="structure-intro">
              <h2 id="structure-title">从星期五，<br />走到第八瓶水。</h2>
              <p>四部、十七章与一则尾声。故事一次次转动镜头：先是孩子看到的现场，再是成人与孩子各自留下的证词。</p>
            </div>
            <div className="volume-list">
              {volumes.map((volume, index) => (
                <div className={`volume-item ${activeVolume === index ? "is-open" : ""}`} key={volume.title}>
                  <button
                    type="button"
                    className="volume-trigger"
                    aria-expanded={activeVolume === index}
                    onClick={() => setActiveVolume((current) => current === index ? -1 : index)}
                  >
                    <span className="volume-number">0{index + 1}</span>
                    <span className="volume-name">{volume.title}</span>
                    <span className="volume-range">CH. {volume.range}</span>
                    <ChevronIcon open={activeVolume === index} />
                  </button>
                  <div className="volume-chapters" hidden={activeVolume !== index}>
                    {volume.chapters.map((chapter, chapterIndex) => {
                      const marker = chapter.startsWith("幕间")
                        ? "间"
                        : chapter.startsWith("尾声")
                          ? "尾"
                          : String([1, 5, 10, 15][index] + chapterIndex).padStart(2, "0");
                      return (
                        <span className="chapter-title" key={chapter}>
                          <small>{marker}</small>
                          {chapter}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="closing-section" aria-labelledby="closing-title">
          <div className="closing-rule" aria-hidden="true"><span /><i /><span /></div>
          <p className="closing-kicker">序章 / 2026 年 5 月 13 日</p>
          <h2 id="closing-title">时间从来没有摆平过任何东西。<br /><em>它只是把东西埋起来。</em></h2>
          <p className="closing-caption">十年后，一块画着草帽鸭子的橡皮重新寄到洪亦贤手里。</p>
          <button className="back-to-cover" type="button" onClick={() => goToSection("cover")}>回到卷宗封面 <ArrowIcon diagonal /></button>
        </section>
      </main>

      <footer className="archive-footer">
        <div className="page-wrap footer-wrap">
          <div className="footer-wordmark"><span>罪恶世界</span><small>第一卷 / 第八瓶水</small></div>
          <p>本页为卷宗式内容展陈，侧重现场、人物、物证与结构索引，不收录全文。</p>
          <a
            className="source-link"
            href="https://github.com/zhishixuebao2026/testonly/blob/main/opus5.5%E7%BD%AA%E6%81%B6%E4%B8%96%E7%95%8C_%E7%AC%AC%E4%B8%80%E5%8D%B7_%E7%AC%AC%E5%85%AB%E7%93%B6%E6%B0%B4_%E5%85%A8%E6%9C%AC.docx"
            target="_blank"
            rel="noreferrer"
          >
            原始 DOCX 来源 <ArrowIcon diagonal />
          </a>
          <small className="footer-credit">封面场景为本项目生成的本地素材 · 图像文件位于 ./images/yangde-schoolyard.jpg</small>
        </div>
      </footer>

      <nav className={`floating-index ${showIndex ? "is-visible" : ""}`} aria-label="卷内快速索引">
        <span className="index-caption">卷内索引</span>
        {navItems.map((item) => (
          <button
            type="button"
            key={item.id}
            className={activeSection === item.id ? "is-active" : ""}
            aria-current={activeSection === item.id ? "location" : undefined}
            onClick={() => goToSection(item.id)}
          >
            <small>{item.index}</small><span>{item.label}</span>
          </button>
        ))}
      </nav>

      {selectedNote && (
        <div className="sheet-backdrop" role="presentation" onClick={(event) => event.target === event.currentTarget && setSelectedNote(null)}>
          <section ref={sheetRef} className="detail-sheet" role="dialog" aria-modal="true" aria-labelledby="detail-title" tabIndex={-1}>
            <div className="sheet-handle" aria-hidden="true" />
            <div className="sheet-topline">
              <span>{selectedNote.eyebrow}</span>
              <button className="sheet-close" type="button" aria-label="关闭档案注释" onClick={() => setSelectedNote(null)}>×</button>
            </div>
            <h2 id="detail-title">{selectedNote.title}</h2>
            <p>{selectedNote.body}</p>
            {selectedNote.source && <small className="sheet-source">来源定位：{selectedNote.source}</small>}
          </section>
        </div>
      )}
    </>
  );
}
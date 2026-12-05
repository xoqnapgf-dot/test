import React, { useState, useEffect, useMemo } from 'react';
import {
  ALL_CHAPTERS,
  CHARACTER_PROFILES,
  NOVEL_FILENAME,
  NOVEL_SUBTITLE,
  NOVEL_TITLE,
  SELF_CHECK_LIST,
  getFullNovelTxt,
} from './data/novelData';
import { SnowMountainCanvas } from './components/SnowMountainCanvas';
import { InteractiveRouteMap } from './components/InteractiveRouteMap';
import { soundscape, AudioTelemetry } from './utils/soundscape';
import { INLINED_IMAGES } from './data/inlinedImages';
import {
  BookOpen,
  Download,
  Copy,
  Check,
  Compass,
  Users,
  ShieldCheck,
  FileText,
  Volume2,
  VolumeX,
  Search,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ScrollText,
  Sun,
  Moon,
  Feather,
} from 'lucide-react';

type ViewTab = 'chapter' | 'fullScroll' | 'rawTxt' | 'map' | 'dossier';
type PaperTheme = 'parchment' | 'night' | 'bamboo';

export function App() {
  const [activeTab, setActiveTab] = useState<ViewTab>('chapter');
  const [activeChapterId, setActiveChapterId] = useState<string>('ch1');
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('parchment');
  const [fontSize, setFontSize] = useState<number>(19);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedTxt, setCopiedTxt] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<AudioTelemetry>({
    isPlaying: false,
    rmsDb: -60,
    peakDb: -60,
    isClipping: false,
    sceneLabel: '静音待机',
  });

  const activeChapterIndex = useMemo(
    () => Math.max(0, ALL_CHAPTERS.findIndex((c) => c.id === activeChapterId)),
    [activeChapterId]
  );
  const activeChapter = ALL_CHAPTERS[activeChapterIndex] || ALL_CHAPTERS[0];

  const fullTxtString = useMemo(() => getFullNovelTxt(), []);

  const totalParagraphs = useMemo(
    () => ALL_CHAPTERS.reduce((acc, ch) => acc + ch.paragraphs.length, 0),
    []
  );
  const totalBodyChars = useMemo(
    () =>
      ALL_CHAPTERS.reduce(
        (acc, ch) => acc + ch.paragraphs.reduce((s, p) => s + p.length, 0),
        0
      ),
    []
  );

  // Sync procedural audio mood with chapter changes
  useEffect(() => {
    if (audioEnabled) {
      soundscape.setChapterMood(activeChapterId);
    }
  }, [activeChapterId, audioEnabled]);

  // Poll audio telemetry when active
  useEffect(() => {
    if (!audioEnabled) {
      setTelemetry(soundscape.getTelemetry());
      return;
    }
    const timer = window.setInterval(() => {
      setTelemetry(soundscape.getTelemetry());
    }, 250);
    return () => clearInterval(timer);
  }, [audioEnabled]);

  const toggleAudio = () => {
    if (audioEnabled) {
      soundscape.stop();
      setAudioEnabled(false);
    } else {
      soundscape.start(activeChapterId);
      setAudioEnabled(true);
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([fullTxtString], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = NOVEL_FILENAME;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyTxt = async () => {
    try {
      await navigator.clipboard.writeText(fullTxtString);
      setCopiedTxt(true);
      setTimeout(() => setCopiedTxt(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = fullTxtString;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedTxt(true);
      setTimeout(() => setCopiedTxt(false), 2500);
    }
  };

  // Search results across all chapters
  const searchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    const results: Array<{
      chapterId: string;
      chapterTitle: string;
      paraIndex: number;
      snippet: string;
    }> = [];
    for (const ch of ALL_CHAPTERS) {
      ch.paragraphs.forEach((p, idx) => {
        if (p.includes(q)) {
          results.push({
            chapterId: ch.id,
            chapterTitle: `${ch.number} ${ch.title}`,
            paraIndex: idx,
            snippet: p,
          });
        }
      });
    }
    return results;
  }, [searchQuery]);

  // Paper theme classes
  const themeStyles: Record<
    PaperTheme,
    {
      pageBg: string;
      cardBg: string;
      textPrimary: string;
      textSecondary: string;
      border: string;
      accentBg: string;
    }
  > = {
    parchment: {
      pageBg: 'bg-[#f4efe4] text-[#231f1a]',
      cardBg: 'bg-[#fbf8f1] border-[#dcd2be]',
      textPrimary: 'text-[#1f1b16]',
      textSecondary: 'text-[#615646]',
      border: 'border-[#dcd2be]',
      accentBg: 'bg-[#eee6d5]',
    },
    night: {
      pageBg: 'bg-[#0e1217] text-[#e2ded7]',
      cardBg: 'bg-[#161c23] border-[#2a3340]',
      textPrimary: 'text-[#e5e0d8]',
      textSecondary: 'text-[#9ca6b5]',
      border: 'border-[#2a3340]',
      accentBg: 'bg-[#1e2630]',
    },
    bamboo: {
      pageBg: 'bg-[#e8ede6] text-[#1d261f]',
      cardBg: 'bg-[#f3f6f1] border-[#c8d4c5]',
      textPrimary: 'text-[#1b241d]',
      textSecondary: 'text-[#526356]',
      border: 'border-[#c8d4c5]',
      accentBg: 'bg-[#dde5da]',
    },
  };

  const currentStyle = themeStyles[paperTheme];

  const highlightText = (text: string, query: string) => {
    const q = query.trim();
    if (!q || !text.includes(q)) return text;
    const parts = text.split(q);
    return parts.map((part, idx) => (
      <React.Fragment key={idx}>
        {part}
        {idx < parts.length - 1 && (
          <mark className="bg-amber-400/80 text-stone-950 px-1 rounded font-semibold">
            {q}
          </mark>
        )}
      </React.Fragment>
    ));
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 paper-grain ${currentStyle.pageBg}`}>
      {/* Top Cinematic Shader & Particle Stage */}
      <header className="relative h-[340px] sm:h-[380px] w-full overflow-hidden border-b border-amber-900/40 bg-[#0d131a] text-stone-100">
        <div className="absolute inset-0">
          <SnowMountainCanvas
            activeChapterId={activeChapterId}
            themeMode={paperTheme === 'bamboo' ? 'ink' : paperTheme}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f14] via-[#0b0f14]/45 to-transparent" />

        <div className="relative z-10 max-w-6xl mx-auto h-full px-4 sm:px-6 py-6 flex flex-col justify-between">
          {/* Top Bar: Telemetry & Quick Links */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-amber-500/30 text-amber-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>原创中文完本小说 · 六章及尾声完整收束 · 正文 {totalBodyChars.toLocaleString()} 字</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleAudio}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs transition backdrop-blur-md ${
                  audioEnabled
                    ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                    : 'bg-black/50 border-stone-600/70 text-stone-300 hover:text-white'
                }`}
                title="开启/关闭实时合成环境声场（附音量峰值与防削波遥测）"
              >
                {audioEnabled ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                    <span>
                      声场：{telemetry.sceneLabel} | Peak {telemetry.peakDb}dB |{' '}
                      {telemetry.isClipping ? '削波告警' : '无削波'}
                    </span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-stone-400" />
                    <span>开启川黔风雪炭火声场（实时合成）</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Center Title & Literary Epigraph */}
          <div className="my-auto py-2">
            <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-amber-300/90 font-medium mb-2">
              {NOVEL_SUBTITLE}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-wider font-serif-cn text-stone-50 drop-shadow-md">
              {NOVEL_TITLE}
            </h1>
            <p className="mt-3 max-w-3xl text-xs sm:text-sm text-stone-300/95 leading-relaxed font-serif-cn">
              “书里写的是死墨，山沟里流的是热血。死在青杠坡石坎下的人，每个人咽气前疼的是自己胸口那颗铅子，不是替哪本兵书疼的……世间本无终局之方，唯活人自己迈出的每一步算数。”
            </p>
          </div>

          {/* Bottom Action Bar: Download TXT & Reading Stats */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-lg transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                下载完整成稿 {NOVEL_FILENAME}
              </button>

              <a
                href="./雪落鸡鸣三省.txt"
                download={NOVEL_FILENAME}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-stone-800/85 hover:bg-stone-700 text-amber-200 border border-amber-500/30 transition"
              >
                <FileText className="w-4 h-4" />
                直链下载 TXT（相对路径）
              </a>

              <button
                type="button"
                onClick={handleCopyTxt}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium bg-stone-900/80 hover:bg-stone-800 text-stone-200 border border-stone-700 transition cursor-pointer"
              >
                {copiedTxt ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300">已复制全文（37,130字）</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>复制完整 TXT 全文</span>
                  </>
                )}
              </button>
            </div>

            <div className="text-xs text-stone-300 flex items-center gap-3">
              <span>当前意境：{activeChapter.number} · {activeChapter.title}</span>
              <span className="hidden sm:inline text-stone-500">|</span>
              <span className="hidden sm:inline">共 {totalParagraphs} 自然段</span>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Navigation & Typography Toolbar */}
      <nav
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          paperTheme === 'night'
            ? 'bg-[#12171d]/95 border-[#2a3340]'
            : paperTheme === 'bamboo'
            ? 'bg-[#e2e8df]/95 border-[#c8d4c5]'
            : 'bg-[#efe8d8]/95 border-[#d5c8b0]'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Primary View Mode Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('chapter')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                activeTab === 'chapter'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'hover:bg-black/5 text-current opacity-80'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              分章精读
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('fullScroll')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                activeTab === 'fullScroll'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'hover:bg-black/5 text-current opacity-80'
              }`}
            >
              <ScrollText className="w-4 h-4" />
              全文一卷通读（3.5万字连排）
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('rawTxt')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                activeTab === 'rawTxt'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'hover:bg-black/5 text-current opacity-80'
              }`}
            >
              <FileText className="w-4 h-4" />
              TXT 正式成稿核阅
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('map')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                activeTab === 'map'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'hover:bg-black/5 text-current opacity-80'
              }`}
            >
              <Compass className="w-4 h-4" />
              长征行军与分歧沙盘
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('dossier')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition cursor-pointer ${
                activeTab === 'dossier'
                  ? 'bg-amber-700 text-white shadow-sm'
                  : 'hover:bg-black/5 text-current opacity-80'
              }`}
            >
              <Users className="w-4 h-4" />
              人物谱系与定稿自检
            </button>
          </div>

          {/* Search & Typography Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="检索正文关键词（如：娄山关、巴盐）"
                className={`pl-8 pr-3 py-1 rounded-lg text-xs border outline-none w-48 sm:w-56 transition ${
                  paperTheme === 'night'
                    ? 'bg-[#1c242e] border-[#333f4f] text-stone-100 placeholder:text-stone-500'
                    : 'bg-white/80 border-stone-300 text-stone-800 placeholder:text-stone-400'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] opacity-60 hover:opacity-100"
                >
                  清除
                </button>
              )}
            </div>

            {/* Theme Switcher */}
            <div className="inline-flex items-center rounded-lg border border-current/15 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPaperTheme('parchment')}
                className={`px-2 py-1 rounded-md inline-flex items-center gap-1 transition cursor-pointer ${
                  paperTheme === 'parchment' ? 'bg-amber-700 text-white' : 'opacity-70'
                }`}
                title="宣纸墨韵"
              >
                <Sun className="w-3 h-3" />
                宣纸
              </button>
              <button
                type="button"
                onClick={() => setPaperTheme('bamboo')}
                className={`px-2 py-1 rounded-md inline-flex items-center gap-1 transition cursor-pointer ${
                  paperTheme === 'bamboo' ? 'bg-emerald-800 text-white' : 'opacity-70'
                }`}
                title="竹青古卷"
              >
                <Feather className="w-3 h-3" />
                竹青
              </button>
              <button
                type="button"
                onClick={() => setPaperTheme('night')}
                className={`px-2 py-1 rounded-md inline-flex items-center gap-1 transition cursor-pointer ${
                  paperTheme === 'night' ? 'bg-slate-700 text-white' : 'opacity-70'
                }`}
                title="寒夜松烟"
              >
                <Moon className="w-3 h-3" />
                寒夜
              </button>
            </div>

            {/* Font Size Controls */}
            <div className="inline-flex items-center rounded-lg border border-current/15 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(15, s - 2))}
                className="px-2 py-1 hover:bg-black/10 rounded cursor-pointer"
                title="缩小字号"
              >
                A-
              </button>
              <span className="px-1.5 opacity-75">{fontSize}px</span>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(25, s + 2))}
                className="px-2 py-1 hover:bg-black/10 rounded cursor-pointer"
                title="放大字号"
              >
                A+
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Search Results Drawer if Query Present */}
      {searchQuery.trim() !== '' && (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
          <div className={`p-4 rounded-xl border ${currentStyle.cardBg} shadow-md`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold">
                全文检索“{searchQuery}”：共找到 {searchResults.length} 处匹配段落
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-amber-700 hover:underline"
              >
                关闭检索结果
              </button>
            </div>
            {searchResults.length === 0 ? (
              <p className="text-xs opacity-70">未找到包含该关键词的段落。</p>
            ) : (
              <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                {searchResults.slice(0, 30).map((res, idx) => (
                  <div
                    key={`${res.chapterId}-${res.paraIndex}-${idx}`}
                    onClick={() => {
                      setActiveChapterId(res.chapterId);
                      setActiveTab('chapter');
                    }}
                    className={`p-2.5 rounded-lg border ${currentStyle.border} hover:border-amber-600/60 cursor-pointer transition text-xs`}
                  >
                    <div className="font-semibold text-amber-700 dark:text-amber-400 mb-0.5">
                      {res.chapterTitle}（第 {res.paraIndex + 1} 段）
                    </div>
                    <p className="line-clamp-2 leading-relaxed">
                      {highlightText(res.snippet, searchQuery)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* TAB 1: CHAPTER-BY-CHAPTER IMMERSIVE READER */}
        {activeTab === 'chapter' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Sidebar: Chapter Directory & Quick Route Context */}
            <aside className="lg:col-span-3 space-y-5">
              <div className={`p-4 rounded-xl border ${currentStyle.cardBg} shadow-sm`}>
                <h2 className="text-xs font-bold uppercase tracking-wider opacity-70 mb-3">
                  全书目录（共六章及尾声）
                </h2>
                <div className="space-y-1.5">
                  {ALL_CHAPTERS.map((ch) => {
                    const isCurrent = ch.id === activeChapter.id;
                    const charCount = ch.paragraphs.reduce((s, p) => s + p.length, 0);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setActiveChapterId(ch.id);
                          window.scrollTo({ top: 320, behavior: 'smooth' });
                        }}
                        className={`w-full text-left p-2.5 rounded-lg transition cursor-pointer border ${
                          isCurrent
                            ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
                            : `border-transparent hover:${currentStyle.accentBg}`
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] opacity-85">
                          <span className="font-semibold">{ch.number}</span>
                          <span>{charCount.toLocaleString()} 字</span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold font-serif-cn mt-0.5">
                          {ch.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Historical & Setting Context Box */}
              <div className={`p-4 rounded-xl border ${currentStyle.cardBg} shadow-sm space-y-3`}>
                <h3 className="text-xs font-bold uppercase tracking-wider opacity-70">
                  本章时空坐标与提要
                </h3>
                <div className="text-xs leading-relaxed space-y-2">
                  <p className="font-semibold text-amber-800 dark:text-amber-400">
                    {activeChapter.dateLocation}
                  </p>
                  <p className={currentStyle.textSecondary}>{activeChapter.summary}</p>
                </div>
                <div className="pt-2 border-t border-current/10 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('map')}
                    className="w-full py-2 px-3 rounded-lg text-xs font-medium bg-amber-600/15 hover:bg-amber-600/25 text-amber-800 dark:text-amber-300 border border-amber-600/30 transition cursor-pointer text-center"
                  >
                    在长征战术沙盘中查看本章位置 →
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('fullScroll')}
                    className="w-full py-1.5 px-3 rounded-lg text-xs opacity-75 hover:opacity-100 border border-current/15 transition cursor-pointer text-center"
                  >
                    切换为全书一卷连读模式
                  </button>
                </div>
              </div>
            </aside>

            {/* Right Main Column: Literary Chapter Text */}
            <article
              className={`lg:col-span-9 rounded-2xl border ${currentStyle.cardBg} shadow-md p-6 sm:p-10 md:p-12`}
            >
              {/* Chapter Header */}
              <div className={`pb-6 mb-8 border-b ${currentStyle.border}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs opacity-70 mb-2">
                  <span>{activeChapter.dateLocation}</span>
                  <span>
                    本章共 {activeChapter.paragraphs.length} 段 ·{' '}
                    {activeChapter.paragraphs
                      .reduce((s, p) => s + p.length, 0)
                      .toLocaleString()}{' '}
                    字
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold font-serif-cn tracking-wide">
                  {activeChapter.number}　{activeChapter.title}
                </h2>
                <p className={`mt-2 text-sm font-serif-cn italic ${currentStyle.textSecondary}`}>
                  —— {activeChapter.subtitle}
                </p>
              </div>

              {/* Chapter Illustration if present */}
              {activeChapter.illustration && (
                <figure className="mb-8 rounded-xl overflow-hidden border border-amber-900/25 shadow-lg bg-stone-950">
                  <img
                    src={activeChapter.illustration}
                    alt={activeChapter.illustrationCaption || activeChapter.title}
                    className="w-full max-h-[420px] object-cover block"
                    loading="eager"
                    onError={(e) => {
                      const fb = activeChapter.illustration
                        ? INLINED_IMAGES[activeChapter.illustration]
                        : undefined;
                      if (fb && e.currentTarget.src !== fb) {
                        e.currentTarget.src = fb;
                      }
                    }}
                  />
                  {activeChapter.illustrationCaption && (
                    <figcaption className="px-4 py-2.5 text-xs text-stone-300 bg-stone-900/95 font-serif-cn text-center border-t border-stone-800">
                      ▲ {activeChapter.illustrationCaption}
                    </figcaption>
                  )}
                </figure>
              )}

              {/* Chapter Paragraphs */}
              <div
                className={`space-y-5 font-serif-cn leading-[1.95] tracking-[0.02em] ${currentStyle.textPrimary}`}
                style={{ fontSize: `${fontSize}px` }}
              >
                {activeChapter.paragraphs.map((para, index) => (
                  <p key={index} className="indent-8 text-justify">
                    {highlightText(para, searchQuery)}
                  </p>
                ))}
              </div>

              {/* Bottom Chapter Navigation */}
              <div
                className={`mt-12 pt-6 border-t ${currentStyle.border} flex flex-wrap items-center justify-between gap-4`}
              >
                {activeChapterIndex > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChapterId(ALL_CHAPTERS[activeChapterIndex - 1].id);
                      window.scrollTo({ top: 320, behavior: 'smooth' });
                    }}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border ${currentStyle.border} hover:${currentStyle.accentBg} text-xs sm:text-sm font-medium transition cursor-pointer`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>
                      上一章：{ALL_CHAPTERS[activeChapterIndex - 1].number}{' '}
                      {ALL_CHAPTERS[activeChapterIndex - 1].title}
                    </span>
                  </button>
                ) : (
                  <div />
                )}

                {activeChapterIndex < ALL_CHAPTERS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChapterId(ALL_CHAPTERS[activeChapterIndex + 1].id);
                      window.scrollTo({ top: 320, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-600 text-white text-xs sm:text-sm font-semibold shadow transition cursor-pointer"
                  >
                    <span>
                      下一章：{ALL_CHAPTERS[activeChapterIndex + 1].number}{' '}
                      {ALL_CHAPTERS[activeChapterIndex + 1].title}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800/15 text-emerald-800 dark:text-emerald-300 border border-emerald-700/30 text-xs sm:text-sm font-semibold">
                    <Check className="w-4 h-4" />
                    全书已完结 · 可点击上方按钮下载完整 TXT 成稿
                  </div>
                )}
              </div>
            </article>
          </div>
        )}

        {/* TAB 2: UNABRIDGED FULL-TEXT CONTINUOUS SCROLL VIEW */}
        {activeTab === 'fullScroll' && (
          <div className={`rounded-2xl border ${currentStyle.cardBg} shadow-md p-6 sm:p-10 md:p-14`}>
            <div className={`pb-6 mb-10 border-b ${currentStyle.border} flex flex-wrap items-center justify-between gap-4`}>
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold font-serif-cn">
                  {NOVEL_TITLE} · 全文一卷通读版
                </h2>
                <p className={`text-xs sm:text-sm mt-1 ${currentStyle.textSecondary}`}>
                  本视图无分页连续呈现全书六章及尾声完整定稿（纯正文 {totalBodyChars.toLocaleString()} 字，TXT成稿 37,130 字）
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  下载 {NOVEL_FILENAME}
                </button>
              </div>
            </div>

            <div className="space-y-14">
              {ALL_CHAPTERS.map((ch) => (
                <section key={ch.id} id={`full-${ch.id}`} className="space-y-5">
                  <div className={`pb-4 border-b ${currentStyle.border}`}>
                    <div className="text-xs opacity-65 mb-1">{ch.dateLocation}</div>
                    <h3 className="text-xl sm:text-2xl font-bold font-serif-cn">
                      {ch.number}　{ch.title}
                    </h3>
                    <p className={`text-xs sm:text-sm italic mt-1 ${currentStyle.textSecondary}`}>
                      —— {ch.subtitle}
                    </p>
                  </div>

                  {ch.illustration && (
                    <figure className="my-6 rounded-xl overflow-hidden border border-amber-900/25 bg-stone-950">
                      <img
                        src={ch.illustration}
                        alt={ch.illustrationCaption || ch.title}
                        className="w-full max-h-[380px] object-cover block"
                        loading="lazy"
                        onError={(e) => {
                          const fb = ch.illustration
                            ? INLINED_IMAGES[ch.illustration]
                            : undefined;
                          if (fb && e.currentTarget.src !== fb) {
                            e.currentTarget.src = fb;
                          }
                        }}
                      />
                      {ch.illustrationCaption && (
                        <figcaption className="px-4 py-2 text-xs text-stone-300 bg-stone-900 text-center font-serif-cn">
                          ▲ {ch.illustrationCaption}
                        </figcaption>
                      )}
                    </figure>
                  )}

                  <div
                    className={`space-y-4 font-serif-cn leading-[1.95] ${currentStyle.textPrimary}`}
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {ch.paragraphs.map((p, idx) => (
                      <p key={idx} className="indent-8 text-justify">
                        {highlightText(p, searchQuery)}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: RAW TXT MANUSCRIPT VIEW & DOWNLOAD */}
        {activeTab === 'rawTxt' && (
          <div className={`rounded-2xl border ${currentStyle.cardBg} shadow-md p-6 sm:p-8 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-current/10">
              <div>
                <h2 className="text-xl font-bold font-serif-cn">
                  正式交付成稿：{NOVEL_FILENAME}
                </h2>
                <p className={`text-xs mt-1 ${currentStyle.textSecondary}`}>
                  已整合校读完毕的纯文本（UTF-8）完整定稿，包含标准全角段首缩进与章节分隔线。
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadTxt}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  一键保存 {NOVEL_FILENAME}
                </button>
                <a
                  href="./雪落鸡鸣三省.txt"
                  download={NOVEL_FILENAME}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-current/25 hover:bg-black/5 transition"
                >
                  <FileText className="w-4 h-4" />
                  打开静态 TXT 文件（./雪落鸡鸣三省.txt）
                </a>
                <button
                  type="button"
                  onClick={handleCopyTxt}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-current/25 hover:bg-black/5 transition cursor-pointer"
                >
                  {copiedTxt ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  {copiedTxt ? '已复制全部文本' : '复制全文'}
                </button>
              </div>
            </div>

            <pre
              className={`w-full max-h-[75vh] overflow-y-auto p-5 rounded-xl border ${currentStyle.border} font-serif-cn whitespace-pre-wrap leading-relaxed text-sm select-all`}
            >
              {fullTxtString}
            </pre>
          </div>
        )}

        {/* TAB 4: INTERACTIVE LONG MARCH ROUTE & DIVERGENCE SANDBOX */}
        {activeTab === 'map' && (
          <div className="space-y-6">
            <InteractiveRouteMap
              activeChapterId={activeChapterId}
              onSelectChapter={(chId) => {
                setActiveChapterId(chId);
                setActiveTab('chapter');
                window.scrollTo({ top: 320, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {/* TAB 5: CHARACTER DOSSIERS & 11-POINT SELF-CHECK REPORT */}
        {activeTab === 'dossier' && (
          <div className="space-y-10">
            {/* Character Profiles Section */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-700 dark:text-amber-400" />
                <h2 className="text-xl font-bold font-serif-cn">
                  《雪落鸡鸣三省》主要人物谱系与命运归宿
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {CHARACTER_PROFILES.map((char) => (
                  <div
                    key={char.id}
                    className={`p-5 rounded-xl border ${currentStyle.cardBg} shadow-sm flex flex-col justify-between space-y-3`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-bold font-serif-cn">{char.name}</h3>
                          <p className="text-xs text-amber-800 dark:text-amber-400 font-medium">
                            {char.identity} · {char.age}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {char.keywords.map((kw) => (
                          <span
                            key={kw}
                            className={`px-2 py-0.5 rounded text-[11px] font-medium ${currentStyle.accentBg}`}
                          >
                            {kw}
                          </span>
                        ))}
                      </div>

                      <blockquote className="p-2.5 rounded-lg bg-amber-500/10 border-l-2 border-amber-600 text-xs font-serif-cn italic">
                        {char.quote}
                      </blockquote>

                      <p className="text-xs leading-relaxed">{char.description}</p>
                    </div>

                    <div className={`pt-2.5 border-t ${currentStyle.border} text-xs`}>
                      <span className="font-semibold text-amber-800 dark:text-amber-400">
                        【命运收束】
                      </span>
                      <span className={currentStyle.textSecondary}>{char.arcResolution}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 11-Point Verification Table */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                <h2 className="text-xl font-bold font-serif-cn">
                  定稿前十一项核心要求逐条核验清单
                </h2>
              </div>

              <div className={`rounded-xl border ${currentStyle.cardBg} overflow-hidden shadow-sm`}>
                <div className="divide-y divide-current/10">
                  {SELF_CHECK_LIST.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 max-w-3xl">
                        <div className="font-bold text-sm">
                          {item.id}. {item.criterion}
                        </div>
                        <p className={`leading-relaxed ${currentStyle.textSecondary}`}>
                          {item.verificationDetail}
                        </p>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-600/30">
                        <Check className="w-3.5 h-3.5" />
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={`mt-12 border-t ${currentStyle.border} py-6 text-xs ${currentStyle.textSecondary}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-bold font-serif-cn">{NOVEL_TITLE}</span> —— 原创中文完本小说（全书六章及尾声 · 34,867字正文 / 37,130字TXT成稿）
          </div>
          <div className="flex items-center gap-4">
            <a
              href="./雪落鸡鸣三省.txt"
              download={NOVEL_FILENAME}
              className="hover:underline text-amber-800 dark:text-amber-400 font-medium"
            >
              下载 {NOVEL_FILENAME}
            </a>
            <span>所有图片、脚本与文本资源均采用本地相对路径封装</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
export default App;

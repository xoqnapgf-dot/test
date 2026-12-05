import { useEffect, useMemo, useRef, useState } from 'react';
import { FitBox } from '../components/FitBox';
import { SiteChrome, type Doc, type TreeRow } from '../components/SiteChrome';
import {
  OFFICIAL_STILLS,
  CHARACTERS,
  DUAL_PERSPECTIVE,
  FEATURED_RELATIONS,
  LIBRARY,
  MANA_CHARACTER,
  MYGO_EPS,
  SAMPLE_SCRIPT_EP01,
  SCENE_GALLERY,
  SITE,
  type Character,
} from '../data/site';

const F_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const F_SERIF = '"Noto Serif SC", "Songti SC", serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

const EP_SYN: Record<number, string> = {
  1: '很偶然地入学羽丘女子学园的爱音，发现校内人人都在组乐队，于是急着找人凑乐队。她向「羽丘的不可思议女孩」高松灯开口，却被拒绝。',
  2: '邀灯组乐队被拒的爱音，为找团员去了 Live House「RiNG」，在那里迎来一场最糟糕的重逢。',
  3: '融不进周围、笨拙的灯。初三那年春天，被白云木的花牵引着，她遇见的是——',
  4: '从素世口中听说 CRYCHIC 解散始末的爱音，把灯、素世、立希叫到了「RiNG」。',
  5: '五人以「首场 Live 之前不解散」为约定组了团，爱音却不认真练习。对这样的爱音，立希说——',
  6: '突然出现的乐奈把所有人耍得团团转。为 Live 做的练习迟迟不顺，立希的火气越积越多。',
  7: '手忙脚乱之中，首场 Live 的日子终于到来。灯双腿发抖地站上舞台。',
  8: '被擅自演奏的《春日影》和祥子的眼泪击垮的素世，断了联系。那时祥子正把初华叫了出来……',
  9: '从小就照着别人期待的样子活的素世。对这样的素世来说，CRYCHIC 比什么都重要……',
  10: '散成一盘沙的团员们。心绪理不清的灯走进天文馆，在那里遇见了初华。',
  11: '被灯的诗打动的爱音、乐奈、素世、立希。本以为就此收场，却得知下一场 Live 的日程已经定了。',
  12: '五人终于以「迷子的乐队」重新聚齐。曲子和服装总算赶了出来，还是一路手忙脚乱地迎来了 Live。',
  13: 'Live 平安结束，MyGO!!!!! 的成员们在 RiNG 开庆功宴。而舞台帷幕之后，丰川祥子的假面剧团正式启动。',
};

function buildTree(): TreeRow[] {
  const rows: TreeRow[] = [];
  rows.push({ label: '00_剧情区', depth: 0, kind: 'dir', count: 31, locked: true });
  rows.push({ label: '01_MyGO动画', depth: 1, kind: 'dir', count: 13, locked: true });
  for (const ep of MYGO_EPS.slice(0, 6)) {
    rows.push({ label: ep.file, depth: 2, kind: 'file' });
  }
  rows.push({ label: '02_AveMujica动画', depth: 1, kind: 'dir', count: 3, locked: true });
  rows.push({ label: 'AveMujica_剧情总纲_整合版.md', depth: 2, kind: 'file' });
  rows.push({ label: '故事情节（祥子视角）.txt', depth: 2, kind: 'file' });
  rows.push({ label: '故事情节（睦视角）.txt', depth: 2, kind: 'file' });
  rows.push({ label: '03_剧场版', depth: 1, kind: 'dir', count: 2, updating: true });
  rows.push({ label: 'AveMujica剧场版_prima_aurora资料汇总.md', depth: 2, kind: 'file' });
  rows.push({ label: '04_漫画游戏', depth: 1, kind: 'dir', count: 6, updating: true });
  rows.push({ label: '05_官方访谈与设定', depth: 1, kind: 'dir', count: 2, locked: true });
  rows.push({ label: '06_社区解析_推测', depth: 1, kind: 'dir', count: 3, locked: true });
  rows.push({ label: '07_CP线梳理', depth: 1, kind: 'dir', count: 2, updating: true });
  for (const d of LIBRARY.slice(1)) {
    rows.push({
      label: d.name,
      depth: 0,
      kind: 'dir',
      count: d.count,
      color: d.color,
    });
  }
  rows.push({ label: 'README_资料库说明.md', depth: 0, kind: 'file' });
  return rows;
}

function buildAllFiles() {
  const out: { path: string; name: string }[] = [];
  for (const ep of MYGO_EPS) {
    out.push({ path: `00_剧情区/01_MyGO动画/${ep.file}`, name: ep.file });
  }
  out.push(
    { path: '00_剧情区/02_AveMujica动画/AveMujica_剧情总纲_整合版.md', name: 'AveMujica_剧情总纲_整合版.md' },
    { path: '00_剧情区/02_AveMujica动画/故事情节（睦视角）.txt', name: '故事情节（睦视角）.txt' },
    { path: '00_剧情区/02_AveMujica动画/故事情节（祥子视角）.txt', name: '故事情节（祥子视角）.txt' },
    { path: '00_剧情区/03_剧场版/AveMujica剧场版_prima_aurora资料汇总.md', name: 'AveMujica剧场版_prima_aurora资料汇总.md' },
    { path: '00_剧情区/03_剧场版/MyGO剧场版_资料汇总.md', name: 'MyGO剧场版_资料汇总.md' },
    { path: '00_剧情区/04_漫画游戏/MyGO剧情对白_英文版.md', name: 'MyGO剧情对白_英文版.md' },
    { path: '00_剧情区/04_漫画游戏/少女乐团派对_MyGO相关活动剧情对白_中文版.md', name: '少女乐团派对_MyGO相关活动剧情对白_中文版.md' },
    { path: '00_剧情区/05_官方访谈与设定/MyGO_确证内容汇总.md', name: 'MyGO_确证内容汇总.md' },
    { path: '00_剧情区/05_官方访谈与设定/AveMujica_确证内容汇总.md', name: 'AveMujica_确证内容汇总.md' },
    { path: '00_剧情区/06_社区解析_推测/MyGO_分析推测汇总.md', name: 'MyGO_分析推测汇总.md' },
    { path: '00_剧情区/07_CP线梳理/MyGO_CP线梳理.md', name: 'MyGO_CP线梳理.md' },
    { path: '07_若叶睦/睦x墨缇丝.md', name: '睦x墨缇丝.md' },
    { path: 'README_资料库说明.md', name: 'README_资料库说明.md' },
    { path: '项目文件大纲.txt', name: '项目文件大纲.txt' },
  );
  for (const c of [...CHARACTERS, MANA_CHARACTER]) {
    out.push({
      path: `${c.dir}/人设汇总_${c.name}.md`,
      name: `人设汇总_${c.name}.md`,
    });
    for (const other of CHARACTERS) {
      if (other.id === c.id) continue;
      out.push({ path: `${c.dir}/${c.name}x${other.name}.md`, name: `${c.name}x${other.name}.md` });
    }
  }
  return out;
}

const ALL_FILES = buildAllFiles();

function buildDoc(path: string): Doc {
  const parts = path.split('/');
  const name = parts[parts.length - 1];
  const base = parts.slice(0, -1).join('/');

  if (name.includes('祥子视角')) {
    return {
      crumb: ['资料库', '00_剧情区', '02_AveMujica动画', name],
      title: DUAL_PERSPECTIVE.sakiko.title,
      titleJa: 'Oblivionis · 丰川祥子单人时间线整理',
      tags: ['双视角长文', '🔒 已定稿', '跨作核验'],
      updated: '2026-11-01 18:25',
      recentCommit: '结合官方字幕核对丰川家变故与武道馆揭面段落，互见 故事情节（睦视角）.txt',
      body: [
        { t: 'p', v: `${DUAL_PERSPECTIVE.sakiko.summary} 与 故事情节（睦视角）.txt 及 祥子x睦.md 互为对照。` },
        ...DUAL_PERSPECTIVE.sakiko.scenes.flatMap((s) => [
          { t: 'h' as const, v: s.ep },
          { t: 'p' as const, v: s.text },
        ]),
        { t: 'note', v: '站内交叉引用：点击 灯x祥子.md 、 睦x墨缇丝.md 或 01_羽丘的不可思议女孩.txt 可直接切换阅读。' },
      ],
      toc: DUAL_PERSPECTIVE.sakiko.scenes.map((s) => s.ep),
    };
  }

  if (name.includes('睦视角') || name.includes('睦x墨缇丝')) {
    return {
      crumb: ['资料库', '00_剧情区', '02_AveMujica动画', name],
      title: name.includes('墨缇丝') ? '睦 × 墨缇丝（Mortis）专题梳理' : DUAL_PERSPECTIVE.mutsumi.title,
      titleJa: 'Mortis / 墨缇丝 · 若叶睦双生视角',
      tags: ['译名规范：墨缇丝', '🔒 已定稿'],
      updated: '2026-11-01 18:25',
      recentCommit: '统一 Mortis 中文译名为「墨缇丝」，补充与 故事情节（祥子视角）.txt 的互见链接',
      body: [
        { t: 'p', v: `${DUAL_PERSPECTIVE.mutsumi.summary} 相关人物关系详见 睦x墨缇丝.md 与 祥子x睦.md 。` },
        ...DUAL_PERSPECTIVE.mutsumi.scenes.flatMap((s) => [
          { t: 'h' as const, v: s.ep },
          { t: 'p' as const, v: s.text },
        ]),
        { t: 'note', v: '社区边界原则：编辑正文不将角色表现写成临床医学诊断，原作可观察事实与社区解读分区呈现。' },
      ],
      toc: DUAL_PERSPECTIVE.mutsumi.scenes.map((s) => s.ep),
    };
  }

  const epEntry = MYGO_EPS.find((e) => e.file === name);
  if (epEntry) {
    return {
      crumb: ['资料库', ...(base ? base.split('/') : ['00_剧情区', '01_MyGO动画']), name],
      title: `第 ${epEntry.ep} 集 · ${epEntry.zh}`,
      titleJa: `${epEntry.ja} · 动画台词底稿`,
      tags: ['说话人分栏排版', '🔒 已定稿'],
      updated: '2026-11-01 18:25',
      recentCommit: '按逐帧字幕时间码核对场面截图与代表台词',
      body: [
        { t: 'p', v: `${EP_SYN[epEntry.ep]} 关联档案： 灯x祥子.md · 故事情节（祥子视角）.txt 。` },
        { t: 'quote', v: epEntry.quote },
        { t: 'h', v: '剧本对白分栏预览' },
        { t: 'script', lines: SAMPLE_SCRIPT_EP01 },
      ],
      toc: ['本集梗概', '代表台词', '剧本对白分栏', '场面核验图'],
    };
  }

  const relMatch = FEATURED_RELATIONS.find((r) => r.file.endsWith(name));
  if (relMatch) {
    return {
      crumb: ['资料库', ...relMatch.file.split('/')],
      title: name.replace('.md', ''),
      titleJa: relMatch.tag,
      tags: ['角色关系梳理', '跨作核验'],
      updated: '2026-11-01 18:25',
      recentCommit: '核对两部动画 26 话共同基线中的同场互动与台词呼应',
      body: [
        { t: 'quote', v: relMatch.quote },
        { t: 'p', v: relMatch.summary },
        { t: 'h', v: '互见档案' },
        { t: 'p', v: '可点击跳转： 01_羽丘的不可思议女孩.txt · 故事情节（祥子视角）.txt · 故事情节（睦视角）.txt · 睦x墨缇丝.md' },
      ],
      toc: ['核心定性', '跨话数时间线', '互见档案'],
    };
  }

  const charEntry = [...CHARACTERS, MANA_CHARACTER].find((c) => name.includes(c.name));
  if (charEntry) {
    return {
      crumb: ['资料库', charEntry.dir, `人设汇总_${charEntry.name}.md`],
      title: `人设汇总 · ${charEntry.name}`,
      titleJa: `${charEntry.kana} (${charEntry.romaji}) · CV: ${charEntry.cv}`,
      tags: [charEntry.band, charEntry.role, charEntry.color],
      updated: '2026-11-01 18:25',
      recentCommit: '核对官方设定、生日、学校与代表色卡',
      body: [
        { t: 'quote', v: charEntry.line },
        { t: 'p', v: charEntry.archiveSummary },
        {
          t: 'table',
          head: ['项目', '官方设定核验内容'],
          rows: [
            ['所属乐队 / 担当', `${charEntry.band} · ${charEntry.role}`],
            ['角色代表色', charEntry.color],
            ['代号 / 花语', charEntry.code ? `${charEntry.code}（${charEntry.lunarMeaning}） · ${charEntry.flower}` : 'MyGO!!!!! 核心成员'],
            ['关联关系档案', charEntry.keyLinks.join(' 、 ')],
          ],
        },
      ],
      toc: ['角色概览', '官方设定表', '关联关系档案'],
    };
  }

  return {
    crumb: ['资料库', name],
    title: 'MyGO!!!!! × Ave Mujica 资料库说明',
    titleJa: 'README_资料库说明.md · 144 个文件 / 19 个目录',
    tags: ['非官方同人整理', '纯静态无依赖'],
    updated: '2026-11-01 18:25',
    recentCommit: 'python3 tools/build_manifest.py 自动生成目录清单与离线数据包',
    body: [
      {
        t: 'p',
        v: "本资料库围绕《BanG Dream! It's MyGO!!!!!》与《BanG Dream! Ave Mujica》整理，收录动画剧情、角色资料、官方访谈与设定、漫画与游戏内容、剧场版资料、社区解析及角色关系梳理。",
      },
      {
        t: 'table',
        head: ['目录分区', '收录范围与核验标准'],
        rows: [
          ['00_剧情区 (31)', 'MyGO 13 话台词底稿 + Ave Mujica 总纲与 睦/祥子双视角 + 剧场版 + 133 章英中手游对白'],
          ['01–10 角色区 (110)', '10 位主角每人 1 份官方人设汇总 + 9 份跨角色关系梳理（含 睦x墨缇丝.md ）'],
          ['11_次要角色 (1)', 'sumimi 主唱纯田真奈人设汇总'],
        ],
      },
      { t: 'note', v: '点击上方任意文件名（如 01_羽丘的不可思议女孩.txt 、 故事情节（祥子视角）.txt 、 灯x祥子.md ）即可体验跳转。' },
    ],
    toc: ['资料库定位', '目录结构', '译名与社区边界'],
  };
}

export function Explore({
  onReplay,
  onJumpToTime,
}: {
  onReplay: () => void;
  onJumpToTime?: (sec: number) => void;
}) {
  const [tab, setTab] = useState<'wiki' | 'cast' | 'art'>('wiki');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('00_剧情区/01_MyGO动画/01_羽丘的不可思议女孩.txt');
  const [history, setHistory] = useState<string[]>([]);
  const [showToc] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState(false);

  // 角色星图状态
  const [selectedChar, setSelectedChar] = useState<Character>(CHARACTERS[0]);
  const [showMasked, setShowMasked] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const tree = useMemo(() => buildTree(), []);

  const navigateTo = (target: string) => {
    const found = ALL_FILES.find((f) => f.name === target || f.path === target || f.path.endsWith(target));
    const nextPath = found ? found.path : target;
    setHistory((h) => [...h, current]);
    setCurrent(nextPath);
    setOpen(false);
    setMobileDrawer(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) && !(e.target as HTMLElement)?.closest('input')) {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      } else if (e.key === 'Escape') {
        setOpen(false);
        setMobileDrawer(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_FILES.slice(0, 8);
    return ALL_FILES.filter((f) => f.name.toLowerCase().includes(q) || f.path.toLowerCase().includes(q)).slice(0, 10);
  }, [query]);

  const doc = useMemo(() => buildDoc(current), [current]);

  return (
    <div className="fixed inset-0 flex flex-col bg-[#070a10] text-white">
      {/* 顶部全局导航条 */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0c1018]/90 px-3 py-2.5 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-2.5">
          <img src="brand/mygo-logo.svg" alt="MyGO" className="h-5 w-auto" />
          <span className="text-white/40">×</span>
          <img src="brand/mujica-logo.svg" alt="Ave Mujica" className="h-4 w-auto" />
          <span className="hidden text-[13px] font-medium tracking-[0.12em] text-white/90 lg:inline" style={{ fontFamily: F_SERIF }}>
            资料库交互预览中心
          </span>
        </div>

        {/* 三个模式切换标签 */}
        <div className="flex items-center gap-1 rounded-full border border-white/12 bg-black/50 p-1">
          {[
            { id: 'wiki' as const, label: '📂 资料库实机' },
            { id: 'cast' as const, label: '🎭 角色与关系网' },
            { id: 'art' as const, label: '🖼️ 10 幕场景美术' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-3 py-1 text-[11.5px] tracking-[0.08em] transition sm:px-4 sm:text-[12.5px] ${
                tab === t.id ? 'bg-white font-semibold text-black shadow' : 'text-white/70 hover:text-white'
              }`}
              style={{ fontFamily: F_SANS }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 右侧动作 */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplay}
            className="rounded-full border border-[#79aede]/45 bg-[#79aede]/15 px-3 py-1.5 text-[11.5px] tracking-[0.1em] text-[#b8daf8] transition hover:bg-[#79aede]/25"
            style={{ fontFamily: F_SANS }}
          >
            ▶ 返回宣传片
          </button>
          <a
            href={SITE.url}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-gradient-to-r from-[#4a7fb5] to-[#8a5a8f] px-3.5 py-1.5 text-[11.5px] font-medium tracking-[0.1em] text-white transition hover:brightness-110"
            style={{ fontFamily: F_SANS }}
          >
            打开线上原站 ↗
          </a>
        </div>
      </header>

      {/* ==================== TAB 1: 资料库实机模拟 ==================== */}
      {tab === 'wiki' ? (
        <div className="relative flex-1 overflow-hidden">
          {/* 快捷体验栏 */}
          <div className="flex items-center gap-2 overflow-x-auto border-b border-white/8 bg-[#10141d] px-3 py-1.5 text-[11.5px] no-bar sm:px-6">
            <span className="shrink-0 text-white/45">热门档案直达：</span>
            {[
              { label: '第1话剧本分栏', path: '00_剧情区/01_MyGO动画/01_羽丘的不可思议女孩.txt' },
              { label: '祥子单人视角', path: '00_剧情区/02_AveMujica动画/故事情节（祥子视角）.txt' },
              { label: '睦/墨缇丝视角', path: '00_剧情区/02_AveMujica动画/故事情节（睦视角）.txt' },
              { label: '灯×祥子考据', path: '01_高松灯/灯x祥子.md' },
              { label: '睦×墨缇丝梳理', path: '07_若叶睦/睦x墨缇丝.md' },
              { label: '资料库总说明', path: 'README_资料库说明.md' },
            ].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => navigateTo(item.path)}
                className={`shrink-0 rounded-full border px-2.5 py-0.5 transition ${
                  current.endsWith(item.path.split('/').pop()!)
                    ? 'border-[#79aede] bg-[#79aede]/20 text-white'
                    : 'border-white/12 bg-white/5 text-white/70 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-white/75 hover:bg-white/10"
              >
                🔍 搜索 (/)
              </button>
              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-white/75 hover:bg-white/10"
              >
                {theme === 'dark' ? '☀️ 浅色' : '🌙 深色'}
              </button>
            </div>
          </div>

          {/* 桌面端（>=768px）：完整三栏还原 */}
          <div className="hidden h-[calc(100%-38px)] items-center justify-center p-3 md:flex">
            <FitBox designW={1240} designH={700} maxScale={1.04} className="mx-auto w-full">
              <div style={{ width: 1240, height: 700 }} className="overflow-hidden rounded-xl border border-white/15 shadow-2xl">
                <SiteChrome
                  tree={tree}
                  activePath={current.split('/').pop()}
                  doc={doc}
                  theme={theme}
                  onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                  showToc={showToc}
                  searchText={query}
                  onOpenSearch={() => setOpen(true)}
                  onPick={navigateTo}
                />
              </div>
            </FitBox>
          </div>

          {/* 手机端（<768px）：原生窄屏抽屉式阅读器（还原原站窄屏交互） */}
          <div
            className={`flex h-[calc(100%-38px)] flex-col md:hidden ${
              theme === 'light' ? 'bg-white text-[#1b1f24]' : 'bg-[#15181d] text-[#e4e8ed]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
              <button
                type="button"
                onClick={() => setMobileDrawer(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-current/15 px-2.5 py-1 text-[12px]"
              >
                ☰ 目录树 (144)
              </button>
              <span className="truncate px-2 text-[12px] opacity-70">{current.split('/').pop()}</span>
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded-lg border border-current/15 px-2.5 py-1 text-[12px]"
              >
                🔍 搜索
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3">
              <div className="text-[11px] opacity-55">{doc.crumb.join(' / ')}</div>
              <h1 className="mt-1 text-[20px] font-bold" style={{ fontFamily: F_SERIF }}>
                {doc.title}
              </h1>
              {doc.titleJa ? <div className="text-[12px] opacity-60">{doc.titleJa}</div> : null}
              <div className="mt-2 flex flex-wrap gap-1.5 border-b border-current/10 pb-2.5 text-[11px] opacity-75">
                {doc.tags?.map((tg) => (
                  <span key={tg} className="rounded bg-[#4a7fb5]/20 px-2 py-0.5 text-[#79aede]">
                    {tg}
                  </span>
                ))}
                {doc.updated ? <span>更新于 {doc.updated}</span> : null}
              </div>

              <div className="mt-3 space-y-3 text-[13.5px] leading-[1.75]">
                {doc.body.map((b, i) => {
                  if (b.t === 'p') return <p key={i}>{b.v}</p>;
                  if (b.t === 'h')
                    return (
                      <h2 key={i} className="pt-2 text-[15px] font-semibold">
                        {b.v}
                      </h2>
                    );
                  if (b.t === 'quote')
                    return (
                      <blockquote key={i} className="rounded-r border-l-3 border-[#79aede] bg-[#79aede]/10 px-3 py-2">
                        {b.v}
                      </blockquote>
                    );
                  if (b.t === 'note')
                    return (
                      <div key={i} className="rounded border border-dashed border-current/20 p-2.5 text-[12px] opacity-75">
                        {b.v}
                      </div>
                    );
                  if (b.t === 'script')
                    return (
                      <div key={i} className="space-y-2">
                        {b.lines.map((ln, li) =>
                          ln.kind === 'dialogue' ? (
                            <div key={li} className="rounded-lg border border-current/10 bg-black/20 p-2.5">
                              <div className="flex items-center justify-between text-[12px] font-semibold">
                                <span style={{ color: ln.color }}>{ln.speaker}</span>
                                <span className="opacity-50">{ln.timecode}</span>
                              </div>
                              <div className="mt-1 text-[13px]">{ln.text}</div>
                            </div>
                          ) : (
                            <div key={li} className="text-[12px] italic opacity-65">
                              {ln.text}
                            </div>
                          ),
                        )}
                      </div>
                    );
                  return null;
                })}
              </div>
            </div>

            {/* 窄屏右下角按需返回按钮（还原原站 fabStack） */}
            {history.length > 0 ? (
              <div className="fixed bottom-4 right-4 z-30 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const prev = history[history.length - 1];
                    setHistory((h) => h.slice(0, -1));
                    setCurrent(prev);
                  }}
                  className="rounded-full bg-[#4a7fb5] px-3.5 py-2 text-[12px] font-medium text-white shadow-lg"
                >
                  ← 上一页
                </button>
              </div>
            ) : null}

            {/* 手机侧栏抽屉 */}
            {mobileDrawer ? (
              <div className="fixed inset-0 z-40 flex bg-black/65" onClick={() => setMobileDrawer(false)}>
                <div
                  className="h-full w-[78vw] max-w-[300px] overflow-y-auto bg-[#1b1f26] p-3 text-white"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2 text-[12px] text-white/60">
                    <span>资料库目录 (144)</span>
                    <button type="button" onClick={() => setMobileDrawer(false)}>
                      ✕
                    </button>
                  </div>
                  {tree.map((r, idx) => (
                    <div
                      key={idx}
                      onClick={() => navigateTo(r.label)}
                      className="flex items-center gap-2 rounded px-2 py-1.5 text-[13px] text-white/80 hover:bg-white/10"
                      style={{ paddingLeft: 8 + r.depth * 12 }}
                    >
                      {r.color ? <span className="h-2 w-2 rounded-full" style={{ background: r.color }} /> : null}
                      <span className="truncate">{r.label}</span>
                      {r.locked ? <span className="text-[10px]">🔒</span> : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* 全库搜索弹窗 */}
          {open ? (
            <div className="absolute inset-0 z-50 flex justify-center bg-black/65 backdrop-blur-xs" onClick={() => setOpen(false)}>
              <div
                className="mt-[8vh] h-max w-[min(620px,90%)] overflow-hidden rounded-[14px] border border-white/15 bg-[#15181d] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
                  <span className="text-white/50">🔍</span>
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="输入角色名、话数或文件名（如：祥子、墨缇丝、春日影）…"
                    className="flex-1 bg-transparent text-[14px] text-white outline-none placeholder:text-white/35"
                  />
                  <button type="button" onClick={() => setOpen(false)} className="text-[12px] text-white/45">
                    ESC
                  </button>
                </div>
                <div className="max-h-[54vh] overflow-y-auto">
                  {results.map((r, i) => (
                    <button
                      key={r.path}
                      type="button"
                      onClick={() => navigateTo(r.path)}
                      className={`flex w-full items-center justify-between gap-3 border-b border-white/5 px-4 py-2.5 text-left transition hover:bg-white/10 ${
                        i === 0 ? 'bg-white/[0.06]' : ''
                      }`}
                    >
                      <span className="truncate text-[13px] font-medium text-white/90">{r.name}</span>
                      <span className="shrink-0 truncate text-[11px] text-white/40" style={{ fontFamily: F_NUM }}>
                        {r.path}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ==================== TAB 2: 角色与关系星图 ==================== */}
      {tab === 'cast' ? (
        <div className="flex-1 overflow-y-auto px-3.5 py-4 sm:px-8 sm:py-6">
          <div className="mx-auto max-w-[1200px]">
            {/* 角色选择栏（10位主角 + 纯田真奈） */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[...CHARACTERS, MANA_CHARACTER].map((c) => {
                  const active = selectedChar.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedChar(c)}
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] transition ${
                        active ? 'bg-white font-semibold text-black' : 'border-white/12 bg-white/5 text-white/75 hover:bg-white/10'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>

              {selectedChar.maskImg ? (
                <button
                  type="button"
                  onClick={() => setShowMasked((m) => !m)}
                  className="rounded-full border border-[#c9a227]/50 bg-[#c9a227]/15 px-3.5 py-1 text-[12px] text-[#f0d068] transition hover:bg-[#c9a227]/25"
                >
                  🎭 {showMasked ? '切换为素颜立绘' : '切换为武道馆假面立绘'}
                </button>
              ) : null}
            </div>

            {/* 选中角色详情卡 */}
            <div className="mt-4 grid grid-cols-1 gap-5 rounded-2xl border border-white/12 bg-[#101520]/90 p-4 sm:p-6 lg:grid-cols-12">
              <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl border border-white/8 bg-black/45 p-4 lg:col-span-4">
                <div
                  className="pointer-events-none absolute inset-0 opacity-35"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${selectedChar.color}, transparent 70%)`,
                  }}
                />
                <img
                  src={showMasked && selectedChar.maskImg ? selectedChar.maskImg : selectedChar.img}
                  alt={selectedChar.name}
                  className="relative z-10 max-h-[300px] w-auto object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.65)]"
                />
              </div>

              <div className="flex flex-col justify-between lg:col-span-8">
                <div>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h2 className="text-[clamp(22px,3vw,34px)] font-bold text-white" style={{ fontFamily: F_SERIF }}>
                      {selectedChar.name}
                    </h2>
                    <span className="text-[14px] text-white/55">{selectedChar.kana}</span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-black"
                      style={{ background: selectedChar.color, fontFamily: F_NUM }}
                    >
                      {selectedChar.color}
                    </span>
                    <span className="text-[12.5px] text-white/65">
                      {selectedChar.band} · {selectedChar.role} · CV: {selectedChar.cv}
                    </span>
                  </div>

                  {selectedChar.code ? (
                    <div className="mt-2 flex flex-wrap gap-2 text-[12px]">
                      <span className="rounded border border-[#c9a227]/40 bg-[#c9a227]/10 px-2.5 py-0.5 text-[#ebd07a]">
                        代号：{selectedChar.code}（{selectedChar.lunarMeaning}）
                      </span>
                      <span className="rounded border border-white/15 bg-white/5 px-2.5 py-0.5 text-white/80">
                        代表花卉：{selectedChar.flower}（花语：{selectedChar.flowerMeaning}）
                      </span>
                    </div>
                  ) : null}

                  <blockquote
                    className="mt-3 rounded-r-lg border-l-3 bg-white/[0.04] px-4 py-2.5 text-[14px] text-white/90"
                    style={{ borderColor: selectedChar.color, fontFamily: F_SERIF }}
                  >
                    {selectedChar.line}
                  </blockquote>

                  <p className="mt-3 text-[13.5px] leading-[1.8] text-white/75">{selectedChar.archiveSummary}</p>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3">
                  <div className="text-[11.5px] text-white/50">
                    所属目录：<code className="text-white/80">资料库/{selectedChar.dir}/</code>（共 {selectedChar.filesCount} 个文件）· 点击下方关系文件可在实机阅读器中打开：
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTab('wiki');
                        navigateTo(`人设汇总_${selectedChar.name}.md`);
                      }}
                      className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-[12px] font-medium text-white hover:bg-white/20"
                    >
                      📄 人设汇总_{selectedChar.name}.md
                    </button>
                    {selectedChar.keyLinks.map((lk) => (
                      <button
                        key={lk}
                        type="button"
                        onClick={() => {
                          setTab('wiki');
                          navigateTo(lk);
                        }}
                        className="rounded-lg border border-[#79aede]/35 bg-[#79aede]/10 px-3 py-1 text-[12px] text-[#9ec9f0] hover:bg-[#79aede]/20"
                      >
                        🔗 {lk}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 核心跨角色关系梳理卡片网格 */}
            <h3 className="mt-6 mb-3 text-[16px] font-semibold tracking-[0.08em] text-white/90" style={{ fontFamily: F_SERIF }}>
              重点跨角色关系考据（点击即可在阅读器内检阅）
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURED_RELATIONS.map((r) => (
                <div
                  key={r.file}
                  onClick={() => {
                    setTab('wiki');
                    navigateTo(r.file);
                  }}
                  className="cursor-pointer rounded-xl border border-white/10 bg-white/[0.035] p-3.5 transition hover:border-[#79aede]/50 hover:bg-white/[0.06]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[#79aede]" style={{ fontFamily: F_NUM }}>
                      {r.file.split('/').pop()}
                    </span>
                    <span className="rounded bg-white/8 px-2 py-0.5 text-[10.5px] text-white/65">{r.tag}</span>
                  </div>
                  <div className="mt-2 text-[12px] italic text-white/85" style={{ fontFamily: F_SERIF }}>
                    {r.quote}
                  </div>
                  <p className="mt-1.5 line-clamp-3 text-[11.5px] leading-[1.65] text-white/55">{r.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* ==================== TAB 3: 10 幕定制视觉美术设定集 ==================== */}
      {tab === 'art' ? (
        <div className="flex-1 overflow-y-auto px-3.5 py-4 sm:px-8 sm:py-6">
          <div className="mx-auto max-w-[1220px]">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="text-[11px] uppercase tracking-[0.3em] text-[#c9a227]" style={{ fontFamily: F_NUM }}>
                  BESPOKE VISUAL ARTWORK · 10 SCENES IN PUBLIC/IMAGES/
                </div>
                <h2 className="mt-0.5 text-[clamp(20px,2.6vw,30px)] font-semibold text-white" style={{ fontFamily: F_SERIF }}>
                  宣传片十幕定制场景美术设定集
                </h2>
              </div>
              <p className="text-[12px] text-white/55">
                全部 10 张插画均以相对路径存放在 <code className="text-white/80">public/images/</code> 下，点击卡片可跳回宣传片对应时间点
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SCENE_GALLERY.map((art) => (
                <div
                  key={art.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-white/12 bg-[#101520] transition hover:border-white/30"
                >
                  <div className="relative aspect-16/10 w-full overflow-hidden bg-black">
                    <img
                      src={art.src}
                      alt={art.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 py-2">
                      <span className="rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-[10.5px] text-white/85">
                        {art.band}
                      </span>
                      <div className="flex items-center gap-1">
                        {art.palette.map((hex) => (
                          <span
                            key={hex}
                            className="h-3 w-3 rounded-full border border-white/40"
                            style={{ background: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <div className="text-[11px] text-[#79aede]" style={{ fontFamily: F_NUM }}>
                        {art.subtitle}
                      </div>
                      <h3 className="mt-0.5 text-[15px] font-semibold text-white" style={{ fontFamily: F_SERIF }}>
                        {art.title}
                      </h3>
                      <p className="mt-1 text-[12px] leading-[1.65] text-white/65">{art.note}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2.5 text-[11.5px]">
                      <code className="text-[10.5px] text-white/40">{art.src}</code>
                      {onJumpToTime ? (
                        <button
                          type="button"
                          onClick={() => onJumpToTime(art.chapterTime)}
                          className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white transition hover:bg-white hover:text-black"
                        >
                          ▶ 跳转至此幕
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 官方截图与海报档案：全部为素材库中的官方画面，位于 public/media/official/ */}
            <div className="mt-10">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.3em] text-[#79aede]" style={{ fontFamily: F_NUM }}>
                    OFFICIAL STILLS &amp; KEY VISUALS · public/media/official/
                  </div>
                  <h2 className="mt-0.5 text-[clamp(18px,2.2vw,26px)] font-semibold text-white" style={{ fontFamily: F_SERIF }}>
                    官方截图与主视觉档案
                  </h2>
                </div>
                <p className="text-[12px] text-white/50">来自官方动画画面、KV 与海报，点击可放大查看</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {OFFICIAL_STILLS.map((s) => (
                  <a
                    key={s.src}
                    href={s.src}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative block overflow-hidden rounded-lg border border-white/10 bg-black"
                  >
                    <img
                      src={s.src}
                      alt={s.title}
                      loading="lazy"
                      className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-2.5 pb-2 pt-6">
                      <div className="truncate text-[12px] font-medium text-white">{s.title}</div>
                      <div className="truncate text-[10px] text-white/55">{s.note}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

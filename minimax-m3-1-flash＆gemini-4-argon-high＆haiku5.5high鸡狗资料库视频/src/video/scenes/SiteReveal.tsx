import { useCallback, useRef } from 'react';
import { Caption, Scene } from '../Stage';
import { useTick } from '../../components/Reveal';
import { FitBox } from '../../components/FitBox';
import { SiteChrome, type AnimState, type Doc, type TreeRow } from '../../components/SiteChrome';
import { SAMPLE_SCRIPT_EP01 } from '../../data/site';
import { clamp, easeInOutCubic, easeOutCubic } from '../../lib/ease';

const F_SERIF = '"Noto Serif SC", "Songti SC", serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

const TREE: TreeRow[] = [
  { label: '00_剧情区', depth: 0, kind: 'dir', count: 31, locked: true },
  { label: '01_MyGO动画', depth: 1, kind: 'dir', count: 13, locked: true },
  { label: '01_羽丘的不可思议女孩.txt', depth: 2, kind: 'file' },
  { label: '02_不会再邀请你了.txt', depth: 2, kind: 'file' },
  { label: '03_CRYCHIC.txt', depth: 2, kind: 'file' },
  { label: '07_就算今天的演唱会结束.txt', depth: 2, kind: 'file' },
  { label: '10_一直迷失着.txt', depth: 2, kind: 'file' },
  { label: '13_唯一能相信的只有自己.txt', depth: 2, kind: 'file' },
  { label: '02_AveMujica动画', depth: 1, kind: 'dir', count: 3, locked: true },
  { label: 'AveMujica_剧情总纲_整合版.md', depth: 2, kind: 'file' },
  { label: '故事情节（睦视角）.txt', depth: 2, kind: 'file' },
  { label: '故事情节（祥子视角）.txt', depth: 2, kind: 'file' },
  { label: '03_剧场版', depth: 1, kind: 'dir', count: 2, updating: true },
  { label: '04_漫画游戏', depth: 1, kind: 'dir', count: 6, updating: true },
  { label: '05_官方访谈与设定', depth: 1, kind: 'dir', count: 2, locked: true },
  { label: '06_社区解析_推测', depth: 1, kind: 'dir', count: 3, locked: true },
  { label: '01_高松灯', depth: 0, kind: 'dir', count: 10, color: '#77BBDD' },
  { label: '07_若叶睦', depth: 0, kind: 'dir', count: 12, color: '#779977' },
  { label: '10_丰川祥子', depth: 0, kind: 'dir', count: 11, color: '#7799CC' },
];

const DOC: Doc = {
  crumb: ['资料库', '00_剧情区', '01_MyGO动画', '01_羽丘的不可思议女孩.txt'],
  title: '第 1 集 · 羽丘の不思議ちゃん',
  titleJa: '羽丘の不思議ちゃん · 台词底稿与场面核验',
  tags: ['说话人分栏', '🔒 已定稿', '逐帧时间码核对'],
  updated: '2026-11-01 18:25',
  recentCommit: '校对第 1 话雨夜退队分镜时间码与 灯x祥子.md 互见链接',
  body: [
    {
      t: 'p',
      v: '很偶然地入学羽丘女子学园的爱音，发现校内人人都在组乐队，于是急着找人凑乐队。她向「羽丘的不可思议女孩」高松灯开口，却被拒绝。相关背景参见 灯x祥子.md 与 03_CRYCHIC.txt 。',
    },
    {
      t: 'script',
      lines: SAMPLE_SCRIPT_EP01,
    },
  ],
  toc: ['本集梗概', '第一幕 · 雨中的练习室', '第二幕 · 羽丘教室', '第三幕 · RiNG 重逢', '跨文件互见索引'],
};

const RESULTS = [
  { path: '01_高松灯/灯x祥子.md', name: '灯x祥子.md' },
  { path: '07_若叶睦/睦x祥子.md', name: '睦x祥子.md' },
  { path: '07_若叶睦/睦x墨缇丝.md', name: '睦x墨缇丝.md' },
  { path: '10_丰川祥子/人设汇总_丰川祥子.md', name: '人设汇总_丰川祥子.md' },
  { path: '00_剧情区/02_AveMujica动画/故事情节（祥子视角）.txt', name: '故事情节（祥子视角）.txt' },
];

const QUERY = '祥子';

export function SiteReveal() {
  const camRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLSpanElement | null>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  const computeAnim = useCallback((t: number): AnimState => {
    const L = t - 24;
    const typeP = clamp((L - 9.2) / 1.4);
    const chars = Math.min(QUERY.length, Math.floor(typeP * (QUERY.length + 1)));
    const palText = QUERY.slice(0, chars);
    if (searchRef.current) searchRef.current.textContent = palText || '搜索 144 个文件…';
    return {
      top: easeOutCubic(clamp((L - 0.15) / 0.75)),
      side: easeInOutCubic(clamp((L - 0.5) / 0.95)),
      rows: easeOutCubic(clamp((L - 0.85) / 2.0)),
      doc: easeOutCubic(clamp((L - 1.6) / 2.1)),
      toc: easeInOutCubic(clamp((L - 3.4) / 0.95)),
      pal: easeOutCubic(clamp((L - 9.0) / 0.55)) * (1 - easeInOutCubic(clamp((L - 14.8) / 0.7))),
      palText,
      palRows: easeOutCubic(clamp((L - 9.8) / 1.3)),
    };
  }, []);

  useTick((t) => {
    const L = t - 24;
    if (camRef.current) {
      const inP = easeOutCubic(clamp(L / 1.6));
      const settle = easeInOutCubic(clamp((L - 0.3) / 2.5));
      const zoomSearch = easeInOutCubic(clamp((L - 9.0) / 1.6)) * (1 - easeInOutCubic(clamp((L - 14.8) / 1.4)));
      const rx = (1 - settle) * 10;
      const ry = (1 - settle) * -8;
      const s = 0.93 + inP * 0.07 + zoomSearch * 0.03;
      const y = (1 - inP) * 24 - zoomSearch * 6;
      camRef.current.style.opacity = String(clamp(L / 0.7) * clamp((17 - L) / 0.85));
      camRef.current.style.transform = `perspective(1400px) translate3d(0, ${y}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    }
    if (frameRef.current) {
      const glow = 0.5 + 0.5 * Math.sin(L * 0.8);
      frameRef.current.style.boxShadow = `0 38px 110px rgba(0,0,0,0.68), 0 0 ${36 + glow * 28}px rgba(120,180,225,0.16)`;
    }
    if (badgeRef.current) {
      badgeRef.current.style.opacity = String(clamp((L - 0.3) / 0.7) * clamp((16.5 - L) / 0.8));
    }
  }, []);

  return (
    <Scene start={24} end={41}>
      <div className="absolute inset-0 flex items-center justify-center px-2.5 sm:px-8">
        <div ref={camRef} className="w-full max-w-[1260px]" style={{ opacity: 0 }}>
          <div
            ref={frameRef}
            className="mx-auto w-fit overflow-hidden rounded-[14px] border border-white/15 bg-[#15181d]"
            style={{ boxShadow: '0 40px 120px rgba(0,0,0,0.6)' }}
          >
            <FitBox
              designW={1240}
              designH={700}
              maxScale={1.0}
              widthOf={() => Math.min(window.innerWidth - 40, 1240)}
            >
              <div style={{ width: 1240, height: 700 }}>
                <SiteChrome
                  tree={TREE}
                  activePath="01_羽丘的不可思议女孩.txt"
                  doc={DOC}
                  theme="dark"
                  getAnim={computeAnim}
                  paletteOpen
                  paletteResults={RESULTS}
                  searchText={''}
                  searchSpanRef={searchRef}
                />
              </div>
            </FitBox>
          </div>
        </div>
      </div>

      <div
        ref={badgeRef}
        className="pointer-events-none absolute left-1/2 top-[clamp(44px,6.8vh,74px)] z-40 -translate-x-1/2 text-center"
        style={{ opacity: 0 }}
      >
        <div
          className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/65 px-4 py-1 text-[clamp(10px,1.1vw,12.5px)] tracking-[0.2em] text-white/85 backdrop-blur-md"
          style={{ fontFamily: F_SERIF }}
        >
          <span className="text-[#79aede]" style={{ fontFamily: F_NUM }}>
            ARCHIVE UI
          </span>
          <span>·</span>
          <span>左边文件树，点开就能读</span>
        </div>
      </div>

      <Caption start={25} end={40}>
        文件夹树导航 · 剧本说话人分栏排版 · 自动交叉引用 · 按 / 唤起全库搜索
      </Caption>
    </Scene>
  );
}

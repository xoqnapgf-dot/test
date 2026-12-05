import { bar, seg, easeOutExpo, easeInCubic, easeOutCubic } from '../timeline';
import { Wipe, SlideUp, Type, LockIcon, FolderIcon } from '../ui';
import { STORY_DIRS, CHAR_DIRS, CHAR_DIR_COUNTS, CHARACTERS } from '../content';

const colorOf = (dir: string) => CHARACTERS.find((c) => dir.includes(c.name))?.color ?? '#9aa6b4';

export function SceneTree({ t }: { t: number }) {
  const s = t - bar(11); // 0 – 7.5
  const rootP = seg(s, 0.15, 0.7);
  const out = easeInCubic(seg(s, 6.7, bar(4)));
  const wipeOut = `inset(0 ${out * 100}% 0 0)`;
  const level1 = ['00_剧情区', ...CHAR_DIRS, '11_次要角色_纯田真奈'];
  const rowT = (i: number) => 0.7 + i * 0.13;
  const subT = (i: number) => 2.3 + i * 0.17;
  const trunk = easeOutCubic(seg(s, 0.6, 0.6 + 12 * 0.13));
  const subTrunk = easeOutCubic(seg(s, 2.2, 2.2 + 7 * 0.17));
  return (
    <div className="scene scene-tree" style={{ clipPath: wipeOut, WebkitClipPath: wipeOut }}>
      <div className="tree-grid">
        {/* 第一层 */}
        <div className="tree-col">
          <div className="tree-root">
            <FolderIcon size="1.1em" color="#79aede" />
            <Type text="资料库/" p={rootP} blinkT={s} cursor={rootP < 1} />
          </div>
          <div className="tree-list">
            <span className="trunk" style={{ transform: `scaleY(${trunk})` }} />
            {level1.map((name, i) => {
              const p = seg(s, rowT(i), rowT(i) + 0.45);
              const isStory = i === 0;
              const isChar = i >= 1 && i <= 10;
              const col = isChar ? colorOf(name) : isStory ? '#79aede' : '#D6A84B';
              return (
                <Wipe key={name} p={p} dir="left" shift={6} className={'trow' + (isStory ? ' trow-story' : '')}>
                  <span className="tick" />
                  <FolderIcon size="1em" color={col} />
                  <span className="tlabel" style={isChar ? { color: '#e9eef7' } : undefined}>{name}</span>
                  {isChar && <span className="tdot" style={{ background: col, boxShadow: `0 0 10px ${col}` }} />}
                  {isChar && <span className="tcount">{CHAR_DIR_COUNTS[i - 1]}</span>}
                  {isStory && <span className="tcount">7 个子目录</span>}
                  {i === 11 && <span className="tcount">sumimi</span>}
                </Wipe>
              );
            })}
          </div>
        </div>

        {/* 剧情区子目录 */}
        <div className="tree-col tree-col-sub">
          <SlideUp p={seg(s, 2.0, 2.5)} className="tree-subhead"><span>00_剧情区 <i>/</i></span></SlideUp>
          <div className="tree-list">
            <span className="trunk" style={{ transform: `scaleY(${subTrunk})` }} />
            {STORY_DIRS.map((d, i) => {
              const p = seg(s, subT(i), subT(i) + 0.5);
              return (
                <Wipe key={d.name} p={p} dir="left" shift={6} className="trow">
                  <span className="tick" />
                  <FolderIcon size="1em" color="#79aede" />
                  <span className="tlabel">{d.name}</span>
                  {d.status === 'final' ? <LockIcon size="1em" /> : <span className="tag-updating">更新中</span>}
                  <span className="tnote">{d.note}</span>
                </Wipe>
              );
            })}
          </div>
        </div>

        {/* 图例 */}
        <div className="tree-col tree-col-legend">
          <Wipe p={seg(s, 4.4, 5.1)} dir="up" shift={8} className="legend">
            <div className="legend-title">目录状态</div>
            <div className="legend-row"><LockIcon size="1.1em" /><div><b>金色锁 · 已定稿</b><span>剧情、配图与资料已逐项核对，内容固定</span></div></div>
            <div className="legend-row"><span className="tag-updating">更新中</span><div><b>持续补充</b><span>随新资料继续更新（剧场版 / 漫画游戏 / CP 线）</span></div></div>
          </Wipe>
          <Wipe p={seg(s, 5.2, 5.9)} dir="up" shift={8} className="legend legend-2">
            <div className="legend-title">每位角色</div>
            <div className="legend-big"><b>1</b><span>份人设汇总</span><em>+</em><b>9</b><span>份关系梳理</span></div>
            <div className="legend-foot" style={{ transform: `scaleX(${easeOutExpo(seg(s, 5.7, 6.3))})` }} />
            <SlideUp p={seg(s, 5.8, 6.3)}><span className="legend-sub">10 位主角 · 91 份关系梳理 · 另有补充资料</span></SlideUp>
          </Wipe>
        </div>
      </div>
    </div>
  );
}

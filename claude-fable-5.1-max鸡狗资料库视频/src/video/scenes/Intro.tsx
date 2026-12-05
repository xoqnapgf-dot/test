import { bar, seg, easeOutExpo, easeOutBack, easeInCubic, easeOutCubic, easeInOutCubic, easeOutQuart, beatPulse, clamp01 } from '../timeline';
import { u, Type, Wipe, SlideUp, Odometer, LockIcon } from '../ui';
import { STATS } from '../content';

/* ===================== 开场：终端里打开资料库 ===================== */
export function SceneOpen({ t }: { t: number }) {
  const s = t; // 0 – 5.625
  const l1 = seg(s, 0.55, 2.1);
  const l2 = seg(s, 2.45, 3.5);
  const l3 = seg(s, 3.75, 4.55);
  const push = easeInCubic(seg(s, 4.85, bar(3)));
  const scale = 1 + push * 7;
  return (
    <div className="scene scene-open" style={{ opacity: 1 - seg(s, 5.3, bar(3)) }}>
      <div className="term" style={{ transform: `scale(${scale})`, filter: `blur(${push * 14}px)` }}>
        <div className="term-line">
          <span className="term-prompt">$</span>
          <Type text="open 资料库/" p={l1} blinkT={s} />
        </div>
        {s > 2.45 && (
          <div className="term-line term-dim">
            <span className="term-prompt">→</span>
            <Type text="144 个文件 · 19 个目录 · 2.8 MB 文本" p={l2} cursor={l2 < 1} blinkT={s} />
          </div>
        )}
        {s > 3.75 && (
          <div className="term-line">
            <span className="term-prompt">→</span>
            <Type text="MyGO!!!!! × Ave Mujica" p={l3} cursor blinkT={s} />
          </div>
        )}
      </div>
      <div className="open-hint" style={{ opacity: seg(s, 0.2, 1) * (1 - seg(s, 4.4, 4.9)) }}>
        <span className="open-hint-line" style={{ transform: `scaleX(${easeOutCubic(seg(s, 0.2, 1.4))})` }} />
        <span>同人整理 · 纯静态 · 零依赖</span>
      </div>
    </div>
  );
}

/* ===================== 标题 ===================== */
export function SceneTitle({ t }: { t: number }) {
  const s = t - bar(3); // 0 – 5.625
  const pMy = seg(s, 0, 0.7), pAve = seg(s, 0.12, 0.85), pX = easeOutBack(seg(s, 0.45, 1.0), 2);
  const pStamp = seg(s, 1.8, 2.35);
  const stampE = easeOutBack(pStamp, 1.8);
  const ring = seg(s, 1.95, 3.0);
  const pRule = easeOutExpo(seg(s, 2.85, 3.5));
  const pSub = seg(s, 3.15, 3.8);
  const pSub2 = seg(s, 4.3, 4.9);
  const out = easeInCubic(seg(s, 5.0, bar(3)));
  const pulse = beatPulse(t, 7);
  return (
    <div className="scene scene-title" style={{ transform: `translateY(${-out * 12}%) scaleY(${1 - out})`, transformOrigin: '50% 40%' }}>
      <div className="title-lockup">
        <Wipe p={pMy} dir="left" shift={10} className="wm wm-mygo" style={{ textShadow: `0 0 ${u(1.2 + pulse * 1.2)} rgba(119,187,221,${0.5 + pulse * 0.4})` }}>
          <span>MyGO</span><span className="bangs">!!!!!</span>
        </Wipe>
        <span className="wm-x" style={{ transform: `rotate(${(pX - 1) * 120}deg) scale(${Math.max(0.001, pX)})`, opacity: s > 0.45 ? 1 : 0 }}>×</span>
        <Wipe p={pAve} dir="right" shift={10} className="wm wm-mujica">Ave Mujica</Wipe>
      </div>
      <div className="title-main" style={{ opacity: s > 1.8 ? 1 : 0, transform: `scale(${1.7 - 0.7 * stampE})`, filter: `blur(${(1 - pStamp) * 10}px)` }}>
        <span>资料库</span>
        <span className="title-ring" style={{ transform: `translate(-50%,-50%) scale(${0.6 + ring * 2.2})`, opacity: (1 - ring) * 0.8 }} />
      </div>
      <div className="title-sub">
        <span className="rule" style={{ transform: `scaleX(${pRule})` }} />
        <Wipe p={pSub} dir="center" className="sub1">两支乐队 · 一座可以在网页上翻阅的资料馆</Wipe>
        <SlideUp p={pSub2} className="sub2"><span>左边文件树 · 点开就能读 · 在线与离线皆可</span></SlideUp>
      </div>
    </div>
  );
}

/* ===================== 规模：数字滚动 + 26 话进度条 ===================== */
export function SceneNumbers({ t }: { t: number }) {
  const s = t - bar(6); // 0 – 9.375
  const line = easeOutExpo(seg(s, 0, 0.6));
  const out = seg(s, 8.5, bar(5));
  const clipTop = easeInCubic(out) * 100;
  const stripStart = 3.9;
  const chipStart = 6.4;
  // 进度条出现前，数字组先居中；进度条进入时整体上移“让位”
  const room = 1 - easeInOutCubic(seg(s, stripStart - 0.6, stripStart + 0.4));
  return (
    <div className="scene scene-numbers" style={{ clipPath: `inset(${clipTop}% 0 0 0)`, WebkitClipPath: `inset(${clipTop}% 0 0 0)` }}>
      <div className="num-rule" style={{ transform: `scaleX(${line})` }} />
      <div className="stats" style={{ transform: `translateY(calc(var(--u) * ${room * 9}))` }}>
        {STATS.map((st, i) => {
          const p = seg(s, 0.55 + i * 0.47, 0.55 + i * 0.47 + 1.6);
          const pl = seg(s, 0.9 + i * 0.47, 1.4 + i * 0.47);
          return (
            <div className="stat" key={st.label} style={{ opacity: s > 0.5 + i * 0.47 ? 1 : 0 }}>
              <div className="stat-top" style={{ transform: `scaleX(${easeOutExpo(seg(s, 0.5 + i * 0.47, 0.9 + i * 0.47))})` }} />
              <div className="stat-num">
                <Odometer value={st.value} p={p} decimals={st.decimals ?? 0} suffix={st.suffix} />
              </div>
              <SlideUp p={pl} className="stat-label"><span>{st.label}</span></SlideUp>
              <SlideUp p={seg(s, 1.1 + i * 0.47, 1.6 + i * 0.47)} className="stat-desc"><span>{st.desc}</span></SlideUp>
            </div>
          );
        })}
      </div>

      <div className="ep-wrap" style={{ opacity: s > stripStart ? 1 : 0 }}>
        <div className="ep-head">
          <SlideUp p={seg(s, stripStart, stripStart + 0.5)}><span><b>It's MyGO!!!!!</b> 13 话</span></SlideUp>
          <SlideUp p={seg(s, stripStart + 0.3, stripStart + 0.8)}><span className="ep-mid">两部动画 · 逐话核对 · 跨作回忆 / 话数边界 / 字幕原句</span></SlideUp>
          <SlideUp p={seg(s, stripStart + 1.4, stripStart + 1.9)}><span><b className="ave">Ave Mujica</b> 13 话</span></SlideUp>
        </div>
        <div className="ep-strip">
          {Array.from({ length: 26 }, (_, i) => {
            const p = seg(s, stripStart + 0.25 + i * 0.085, stripStart + 0.55 + i * 0.085);
            const e = easeOutQuart(p);
            const my = i < 13;
            return (
              <span key={i} className={'ep ' + (my ? 'ep-my' : 'ep-ave')} style={{ transform: `scaleY(${Math.max(0.02, e)})`, opacity: p > 0 ? 1 : 0 }}>
                <i style={{ opacity: clamp01((p - 0.6) * 3) }}>{(i % 13) + 1}</i>
              </span>
            );
          })}
        </div>
        <div className="ep-chips">
          {[
            { k: '41 章', v: '英文乐队故事' },
            { k: '92 章', v: '国服主线对白' },
            { k: '12 期', v: '活动剧情归档' },
            { k: '4 个目录', v: '已定稿', lock: true },
          ].map((c, i) => (
            <Wipe key={c.v} p={seg(s, chipStart + i * 0.22, chipStart + i * 0.22 + 0.55)} dir="right" shift={30} className="chip">
              {c.lock && <LockIcon size="1em" />}<b>{c.k}</b><span>{c.v}</span>
            </Wipe>
          ))}
        </div>
      </div>
    </div>
  );
}

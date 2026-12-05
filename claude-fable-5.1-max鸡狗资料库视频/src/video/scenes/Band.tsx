import { bar, seg, easeOutExpo, easeOutCubic, easeInCubic, easeOutQuart, beatPulse } from '../timeline';
import { Wipe, SlideUp } from '../ui';
import { asset } from '../../assets.gen';
import { MYGO, MUJICA, TAGLINE_MYGO, type Band } from '../content';
import { useIsPortrait } from '../hooks';

export function SceneBand({ t, band }: { t: number; band: Band }) {
  const portrait = useIsPortrait();
  const my = band === 'mygo';
  const start = my ? bar(15) : bar(19);
  const s = t - start; // 0 – 7.5
  const chars = my ? MYGO : MUJICA;
  const pulse = beatPulse(t, 6);
  const outMy = my ? seg(s, 6.3, 7.5) : 0;
  const outMu = !my ? easeInCubic(seg(s, 6.7, bar(4))) : 0;
  const sweep = seg(s, 3.0, 4.4);
  // 竖屏：镜头横移跟随依次亮起的卡片
  const truck = portrait ? easeOutCubic(seg(s, 1.3, 5.6)) : 0;
  const rowStyle = portrait
    ? { transform: `translateX(calc(var(--u) * ${(-truck * 76).toFixed(3)}))` }
    : undefined;
  return (
    <div className={'scene scene-band ' + (my ? 'band-mygo' : 'band-mujica')} style={!my ? { transform: `translateX(${-outMu * 35}%) scale(${1 - outMu * 0.7})`, transformOrigin: '0% 50%' } : undefined}>
      <div className="band-head">
        <Wipe p={seg(s, 0.05, 0.7)} dir="left" shift={6} className="band-wm">
          {my ? <span className="wm wm-mygo"><span>MyGO</span><span className="bangs">!!!!!</span></span> : <span className="wm wm-mujica">Ave Mujica</span>}
        </Wipe>
        <SlideUp p={seg(s, 0.4, 0.95)} className="band-tag">
          <span>{my ? TAGLINE_MYGO : 'Oblivionis · Doloris · Mortis · Timoris · Amoris'}</span>
        </SlideUp>
        <Wipe p={seg(s, 0.7, 1.2)} dir="right" shift={10} className="band-path">
          <span>{my ? '01_高松灯 → 05_椎名立希' : '06_三角初华 → 10_丰川祥子'}</span>
        </Wipe>
      </div>

      <div className="cards" style={rowStyle}>
        {chars.map((c, i) => {
          const c0 = 0.35 + i * 0.47;
          const beam = seg(s, c0 - 0.3, c0 + 0.05);
          const beamOut = seg(s, c0 + 0.35, c0 + 0.8);
          const barP = easeOutExpo(seg(s, c0, c0 + 0.4));
          const img = seg(s, c0 + 0.05, c0 + 0.85);
          const imgE = easeOutQuart(img);
          const txt = seg(s, c0 + 0.55, c0 + 1.05);
          const float = Math.sin(t * 1.3 + i * 1.7) * 0.5;
          const tilt = (i - 2) * 2.2;
          const gray = outMy;
          return (
            <div className="card-slot" key={c.id} style={{ '--c': c.color } as React.CSSProperties}>
              <span className="beam" style={{ transform: `scaleY(${beam * (1 - beamOut)})`, transformOrigin: beamOut > 0 ? '50% 100%' : '50% 0%', opacity: beam > 0 && beamOut < 1 ? 1 : 0 }} />
              {/* MyGO：灯带先亮，卡片自上而下揭开；Ave Mujica：像面具从中央向上下打开 */}
              <div className="card" style={{ transform: `translateY(calc(${(1 - imgE) * 6 + float}%)) perspective(900px) rotateY(${tilt}deg)`, filter: gray ? `grayscale(${gray}) brightness(${1 - gray * 0.55})` : undefined, clipPath: my ? `inset(0 0 ${(1 - imgE) * 100}% 0)` : `inset(${(1 - imgE) * 50}% 0)`, WebkitClipPath: my ? `inset(0 0 ${(1 - imgE) * 100}% 0)` : `inset(${(1 - imgE) * 50}% 0)` }}>
                {my
                  ? <span className="character-accent" style={{ transform: `scaleX(${barP})` }} />
                  : <span className="character-accent mujica-accent" style={{ transform: `scaleX(${barP})` }} />}
                <span className="card-num">{String(i + 1).padStart(2, '0')}</span>
                <div className="cimg-wrap">
                  <img src={c.img} alt={c.name} draggable={false} style={{ transform: `scale(${1.12 - imgE * 0.12})` }} />
                  <span className="cglow" style={{ opacity: 0.35 + pulse * 0.25 }} />
                </div>
                <div className="ctext">
                  {c.stage && <SlideUp p={txt} className="cstage"><span style={{ letterSpacing: `${0.5 - 0.3 * easeOutCubic(txt)}em` }}>{c.stage}</span></SlideUp>}
                  <SlideUp p={txt} className="cname"><span>{c.name}</span></SlideUp>
                  <SlideUp p={seg(s, c0 + 0.65, c0 + 1.15)} className="cjp"><span>{c.jp}</span></SlideUp>
                  <SlideUp p={seg(s, c0 + 0.75, c0 + 1.25)} className="crole"><span><i style={{ background: c.color }} />{my ? 'MyGO!!!!!' : 'Ave Mujica'} · {c.role}</span></SlideUp>
                </div>
              </div>
            </div>
          );
        })}
        <span className="sweep" style={{ transform: `translateX(${-120 + sweep * 340}%) skewX(-18deg)`, opacity: sweep > 0 && sweep < 1 ? 1 : 0 }} />
      </div>

      <div className="band-foot">
        <Wipe p={seg(s, 3.3, 3.9)} dir="left" shift={4} className="band-cap">
          {my ? <><b>每人 1 份人设汇总 + 9 份关系梳理</b><span>人设配官方立绘 · CP 单篇配双方立绘 · 已核验桥段用真实场景截图</span></>
            : <><b>总纲已逐话按场景重写</b><span>一人一段、标明说话人、尽量用字幕原句 · 旧视角稿明确标注废弃</span></>}
        </Wipe>
        <Wipe p={seg(s, 4.6, 5.2)} dir="left" shift={4} className="band-cap band-cap-2">
          {my ? <span>13 集台词底稿拆成「说话人 | 台词」两栏 · 每集附官方场面图、日文原标题、梗概与制作名单</span>
            : <span>短信与消息逐条打出 · 剧中剧与歌词完整收录 · 感想、推测、CP 评论与剧情事实分开处理</span>}
        </Wipe>
      </div>
    </div>
  );
}

/* MyGO → Ave Mujica 的幕布过场（全局时间驱动） */
export function Curtain({ t }: { t: number }) {
  const a = bar(18.5), b = bar(19), c = bar(19.55);
  if (t < a || t > c) return null;
  const inP = easeInCubic(seg(t, a, b));
  const outP = easeOutCubic(seg(t, b, c));
  const clip = t < b ? `inset(0 0 0 ${(1 - inP) * 100}%)` : `inset(0 ${outP * 100}% 0 0)`;
  return (
    <div className="curtain" style={{ clipPath: clip, WebkitClipPath: clip }}>
      <div className="curtain-folds">
        {/* 幕布上的织纹：官方 MV 视觉，仅作材质，不代替标题 */}
        <img className="curtain-art" src={asset('images/video/mujica-black-birthday.jpg')} alt="" draggable={false} />
      </div>
      <div className="curtain-mask" style={{ opacity: t < b ? inP : 1 - outP }}>
        <span className="wm wm-mujica">Ave Mujica</span>
      </div>
    </div>
  );
}

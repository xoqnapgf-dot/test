import { bar, seg, easeOutExpo, easeOutBack, easeOutCubic, beatPulse, DURATION } from '../timeline';
import { Wipe, SlideUp, Type } from '../ui';
import { SITE_URL, SITE_HOST, REPO_URL } from '../content';
import { clock } from '../clock';

export function SceneEnd({ t }: { t: number }) {
  const s = t - bar(36); // 0 – 10.5, including the music's final reverb tail
  const lock = seg(s, 0, 0.8);
  const main = easeOutBack(seg(s, 0.45, 1.1), 1.4);
  const url = seg(s, 1.9, 3.3);
  const cta = seg(s, 3.3, 3.9);
  const pulse = beatPulse(t, 6);
  const fin = seg(s, bar(4) - bar(0), bar(4) - bar(0) + 0.6); // bar 40 的终击
  const ended = clock.ended || t >= DURATION - 0.01;
  return (
    <div className="scene scene-end">
      <Wipe p={seg(s, .1, .6)} dir="center" className="end-kicker">THE STORIES REMAIN · 故事在这里继续</Wipe>
      <div className="end-lockup" style={{ transform: `scale(${1.25 - 0.25 * easeOutExpo(lock)})`, filter: `blur(${(1 - lock) * 10}px)` }}>
        <Wipe p={lock} dir="center" className="end-names">
          <span className="wm wm-mygo"><span>MyGO</span><span className="bangs">!!!!!</span></span>
          <span className="wm-x small">×</span>
          <span className="wm wm-mujica">Ave Mujica</span>
        </Wipe>
      </div>
      <div className="end-main" style={{ transform: `scale(${0.6 + 0.4 * main})`, opacity: s > 0.45 ? 1 : 0, textShadow: `0 0 ${18 + pulse * 22}px rgba(255,230,180,${0.25 + pulse * 0.3})` }}>资料库</div>
      <SlideUp p={seg(s, 1.15, 1.75)} className="end-promise"><span>从第一句台词，到最后一个未解开的心结。</span></SlideUp>
      <div className="end-url">
        <span className="end-url-pre" style={{ opacity: s > 1.9 ? 1 : 0 }}>https://</span>
        <Type text={SITE_HOST} p={url} blinkT={s} cursor={url < 1 || s < 3.3} />
      </div>
      <div className="end-cta-row">
        <Wipe p={cta} dir="up" shift={30} className="end-cta-wrap">
          <a className="end-cta" href={SITE_URL} target="_blank" rel="noopener noreferrer"><span>打开资料库</span><i>→</i></a>
        </Wipe>
        <Wipe p={seg(s, 3.55, 4.15)} dir="up" shift={30} className="end-cta-wrap">
          <a className="end-cta ghost" href={REPO_URL} target="_blank" rel="noopener noreferrer"><span>GitHub 仓库</span></a>
        </Wipe>
      </div>
      <div className="end-divider" style={{ transform: `scaleX(${easeOutCubic(seg(s, 4.1, 5))})` }} />
      <SlideUp p={seg(s, 4.65, 5.25)} className="end-facts"><span>144 个文件 <i>·</i> 26 话剧情 <i>·</i> 91 份关系梳理</span></SlideUp>
      <SlideUp p={seg(s, 5.35, 5.95)} className="end-invite"><span>打开它，继续读下去。</span></SlideUp>

      <div className="end-foot">
        <SlideUp p={seg(s, 6, 6.6)}><span>资料库为同人整理 · 作品角色与官方剧照版权归 BanG Dream! 项目及 Bushiroad 所有</span></SlideUp>
        <SlideUp p={seg(s, 6.25, 6.85)}><span className="dim">本片配乐为原创合成曲，未使用官方音源</span></SlideUp>
      </div>

      <div className="end-replay" style={{ opacity: ended ? 1 : 0, pointerEvents: ended ? 'auto' : 'none', transform: `translateY(${ended ? 0 : 20}px)` }}>
        <button type="button" onClick={() => { clock.seek(0); clock.play(); }}>
          <svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
          <span>重播</span>
        </button>
      </div>
      <div className="end-flash" style={{ opacity: fin > 0 ? (1 - fin) * 0.6 : 0 }} />
    </div>
  );
}

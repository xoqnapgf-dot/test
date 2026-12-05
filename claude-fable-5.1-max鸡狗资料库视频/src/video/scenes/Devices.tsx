import { bar, seg, easeOutExpo, easeOutCubic, easeInCubic, easeOutBack, easeInOutCubic } from '../timeline';
import { Wipe, SlideUp, Type, SunIcon, MoonIcon, FileIcon, FolderIcon } from '../ui';
import { asset } from '../../assets.gen';

/* 设备屏幕直接使用从目标站点保存的真实截图，避免用假界面示意。 */
function MiniSite({ dark, phone, drawer = 0 }: { dark?: boolean; phone?: boolean; drawer?: number }) {
  const image = asset(phone ? 'images/site/actual-mobile.jpg' : dark ? 'images/site/actual-dark-home.jpg' : 'images/site/actual-home.jpg');
  return (
    <div className={'mini' + (phone ? ' mini-phone' : '')}>
      <img src={image} alt="" draggable={false} />
      {phone && <img className="mini-drawer-shot" src={asset('images/site/actual-mobile-drawer.jpg')} alt="" draggable={false} style={{ clipPath: `inset(0 ${(1 - drawer) * 100}% 0 0)` }} />}
    </div>
  );
}

export function SceneDevices({ t }: { t: number }) {
  const s = t - bar(33); // 0 – 5.625
  const out = easeInCubic(seg(s, 4.85, bar(3)));
  const panelIn = (i: number) => easeOutExpo(seg(s, 0.2 + i * 0.45, 0.95 + i * 0.45));
  const divider = easeInOutCubic(seg(s, 1.0, 1.9));
  const drawer = s < 3.4 ? easeOutCubic(seg(s, 1.5, 2.0)) : 1 - easeOutCubic(seg(s, 3.4, 3.8));
  const iconDrop = easeOutBack(seg(s, 2.5, 3.1), 1.6);
  const click = seg(s, 2.9, 3.1);
  const popup = easeOutBack(seg(s, 3.05, 3.55), 1.5);
  const dirs: [number, number, number] = [-1, 0, 1];
  return (
    <div className="scene scene-devices" style={{ transform: `translateY(${out * 22}%)`, clipPath: `inset(0 0 ${out * 100}% 0)`, WebkitClipPath: `inset(0 0 ${out * 100}% 0)` }}>
      <div className="dev-head">
        <Wipe p={seg(s, 0.05, 0.6)} dir="left" shift={6} className="dev-title"><span>随处可读</span></Wipe>
        <SlideUp p={seg(s, 0.35, 0.85)} className="dev-sub"><span>深浅色 · 响应式 · 离线</span></SlideUp>
      </div>
      <div className="panels">
        {/* 1 深浅色 */}
        <div className="panel" style={{ transform: `translate(${(1 - panelIn(0)) * dirs[0] * 40}%, ${(1 - panelIn(0)) * 30}%)`, clipPath: `inset(0 0 ${(1 - panelIn(0)) * 100}% 0)` }}>
          <div className="laptop">
            <div className="laptop-screen">
              <MiniSite />
              <div className="laptop-dark" style={{ clipPath: `inset(0 0 0 ${(1 - divider) * 100}%)` }}><MiniSite dark /></div>
              <span className="laptop-divider" style={{ left: `${(1 - divider) * 100}%`, opacity: divider > 0 && divider < 1 ? 1 : 0 }} />
              <span className="laptop-toggle" style={{ transform: `scale(${1 + (divider > 0 && divider < 1 ? 0.25 : 0)})` }}>{divider < 0.5 ? <SunIcon size="1em" /> : <MoonIcon size="1em" />}</span>
            </div>
            <div className="laptop-base" />
          </div>
          <SlideUp p={seg(s, 0.7, 1.2)} className="panel-title"><span>深浅色主题</span></SlideUp>
          <SlideUp p={seg(s, 0.85, 1.35)} className="panel-desc"><span>跟随系统，也可手动切换</span></SlideUp>
        </div>
        {/* 2 手机 */}
        <div className="panel" style={{ transform: `translate(0, ${(1 - panelIn(1)) * 30}%)`, clipPath: `inset(0 0 ${(1 - panelIn(1)) * 100}% 0)` }}>
          <div className="phone-wrap">
            <div className="phone">
              <span className="phone-notch" />
              <MiniSite phone drawer={drawer} />
            </div>
            <div className="home-icon" style={{ transform: `translateY(${(1 - iconDrop) * -120}%) scale(${0.6 + 0.4 * iconDrop})`, opacity: s > 2.5 ? 1 : 0 }}>
              <span className="home-glyph"><b>M</b><i>A</i></span>
              <span className="home-label">资料库</span>
            </div>
          </div>
          <SlideUp p={seg(s, 1.15, 1.65)} className="panel-title"><span>手机上侧栏变抽屉</span></SlideUp>
          <SlideUp p={seg(s, 1.3, 1.8)} className="panel-desc"><span>Safari 可「添加到主屏幕」作为 App 打开</span></SlideUp>
        </div>
        {/* 3 离线 */}
        <div className="panel" style={{ transform: `translate(${(1 - panelIn(2)) * dirs[2] * 40}%, ${(1 - panelIn(2)) * 30}%)`, clipPath: `inset(0 0 ${(1 - panelIn(2)) * 100}% 0)` }}>
          <div className="folder-card">
            <div className="folder-title"><FolderIcon size="1em" color="#79aede" /><Type text="bangdream/" p={seg(s, 1.4, 1.9)} cursor={false} /></div>
            {[
              { n: 'index.html', f: true, hot: true },
              { n: 'assets/', f: false },
              { n: '资料库/', f: false },
              { n: 'tools/build_manifest.py', f: true },
            ].map((r, i) => {
              const p = easeOutCubic(seg(s, 1.7 + i * 0.12, 2.1 + i * 0.12));
              const hot = r.hot && click > 0;
              return (
                <div key={r.n} className={'folder-row' + (hot ? ' hot' : '')} style={{ clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, transform: `translateX(${(1 - p) * -4}%)` }}>
                  {r.f ? <FileIcon size="1em" /> : <FolderIcon size="1em" color="#79aede" />}<span>{r.n}</span>
                  {r.hot && <em className="dbl" style={{ opacity: click > 0 && click < 1 ? 1 : 0, transform: `scale(${1 + click})` }} />}
                </div>
              );
            })}
            <div className="folder-pop" style={{ transform: `scale(${Math.max(0.001, popup)})`, opacity: s > 3.05 ? 1 : 0 }}>
              <MiniSite />
            </div>
          </div>
          <SlideUp p={seg(s, 1.6, 2.1)} className="panel-title"><span>离线阅读 · 零依赖</span></SlideUp>
          <SlideUp p={seg(s, 1.75, 2.25)} className="panel-desc"><span>下载完整仓库，双击 index.html 即可</span></SlideUp>
        </div>
      </div>
      <div className="dev-foot">
        <Wipe p={seg(s, 3.7, 4.3)} dir="left" shift={4} className="band-cap"><b>阅读位置恢复 · 按需返回按钮</b><span>后退 / 前进回到离开前的位置 · 窄屏跳转后右下角才浮出「返回 / 上一页 / 目录」</span></Wipe>
      </div>
    </div>
  );
}

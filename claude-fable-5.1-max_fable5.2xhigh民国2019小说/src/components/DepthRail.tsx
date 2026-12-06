import { BOTTOM_SEG, fmtDepth, jumpTo, stops, useDepth } from "../lib/depth";

const R = 20; // 井底弯道的半径
const W = R * 2; // 两口井之间的距离

/** 深度 → 标尺上的纵坐标（井底的弯道另占 R 像素） */
const y = (d: number) => `calc((100% - ${R}px) * ${d / 50})`;

function label(id: string, title: string) {
  if (id === "cover") return "入口";
  if (id === "facts") return "出口";
  if (id === "part2") return "下卷";
  return title;
}

/**
 * 桌面端右侧的 U 形标尺：左边一口井下行（一—五章），右边一口井上行（六—九章），井底相通。
 * 朱红的小方块是电话亭，跟着阅读位置走。
 */
export function DepthRail() {
  const { depth, currentId, seg, t, up } = useDepth();
  let cx = 0;
  let yOff = 0;
  if (seg > BOTTOM_SEG) cx = W;
  else if (seg === BOTTOM_SEG) {
    const th = Math.PI * t;
    cx = R - R * Math.cos(th);
    yOff = R * Math.sin(th);
  }
  return (
    <nav className="urail hidden lg:block" aria-label="深度标尺 · 章节导航">
      <div className="urail-box">
        <div className="urail-ground" aria-hidden="true" />
        <div className="urail-u" aria-hidden="true" />
        {[10, 20, 30, 40].map((d) => (
          <span className="urail-num" style={{ top: y(d) }} key={d} aria-hidden="true">
            {d}
          </span>
        ))}
        <span className="urail-num end" style={{ top: y(50) }} aria-hidden="true">
          50
        </span>
        {stops.map((s) => {
          const edge = s.depth === 0 ? "top" : "";
          return (
            <button
              type="button"
              key={s.id}
              className={`urail-stop ${s.up ? "r" : "l"} ${edge} ${currentId === s.id ? "current" : ""}`}
              style={{ top: y(s.depth), left: s.up ? W : 0 }}
              onClick={() => jumpTo(s.id)}
              aria-label={`跳到 ${s.id.startsWith("ch") ? `第${s.num}章 ${s.title}` : s.title}`}
              aria-current={currentId === s.id ? "true" : undefined}
            >
              <span className="lab" aria-hidden="true">
                {label(s.id, s.title)}
              </span>
            </button>
          );
        })}
        <div
          className="urail-cab"
          style={{ left: cx, top: `calc((100% - ${R}px) * ${Math.min(50, depth) / 50} + ${yOff.toFixed(1)}px)` }}
          aria-hidden="true"
        />
      </div>
      <div className="urail-read" aria-hidden="true">
        {fmtDepth(depth, up)}
      </div>
    </nav>
  );
}

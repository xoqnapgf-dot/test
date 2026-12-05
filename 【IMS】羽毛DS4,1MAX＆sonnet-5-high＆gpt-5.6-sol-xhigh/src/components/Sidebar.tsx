import { BrandGlyph } from "./Icons";
import { Dot } from "./Primitives";
import { meta, navItems } from "@/data/dossier";
import { formatLux, type LightReadout } from "@/lib/light";
import { cn } from "@/utils/cn";

export function Sidebar({
  active,
  open,
  onClose,
  onNav,
  light,
  onOpenConsole,
}: {
  active: string;
  open: boolean;
  onClose: () => void;
  onNav: (id: string) => void;
  light: LightReadout;
  onOpenConsole: () => void;
}) {
  const groups = ["卷宗正文", "证据与人员", "附录"];
  const pct = light.pct;
  return (
    <aside className={cn("rail", open && "open")} aria-label="档案目录与收容状态">
      <button type="button" className="rail-close" onClick={onClose} aria-label="关闭目录">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="m5 5 14 14M19 5 5 19" />
        </svg>
      </button>
      <div className="rail-scroll">
        <div className="rail-brand">
          <div className="brand-mark" aria-hidden="true">
            <BrandGlyph />
          </div>
          <div className="rail-brand-txt">
            <b>{meta.orgZh}</b>
            <span>
              {meta.orgAbbr} · {meta.orgEn}
            </span>
          </div>
        </div>

        <div className="rail-dossier">
          <div className="rail-dossier-top">
            <span>{meta.dossier}</span>
            <span>{meta.revisionEn}</span>
          </div>
          <b>
            昼羽 <em>{meta.codename}</em>
          </b>
          <small>
            <Dot tone={light.tone} />
            {light.status} · {formatLux(light.lux)} lx
          </small>
          <div
            className="mono"
            style={{
              marginTop: 7,
              fontSize: 6.5,
              letterSpacing: ".1em",
              color: "var(--subtle)",
              display: "flex",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <span>JCOA-044</span>
            <span>{meta.archived}</span>
          </div>
        </div>

        <nav aria-label="章节导航">
          {groups.map((group) => (
            <div className="rail-group" key={group}>
              <div className="rail-group-label">
                {group === "卷宗正文" ? "THE DOSSIER" : group === "证据与人员" ? "EVIDENCE" : "APPENDIX"}
              </div>
              {navItems
                .filter((item) => item.group === group)
                .map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="rail-link"
                    aria-current={active === item.id ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onNav(item.id);
                      onClose();
                    }}
                  >
                    <span className="n">{item.num}</span>
                    <span className="t">{item.label}</span>
                    <span className="e">{item.en}</span>
                  </a>
                ))}
            </div>
          ))}
        </nav>

        <div className="lux-card" role="status" aria-live="polite">
          <div className="lux-card-top">
            <span>中心照度 / 实时</span>
            <Dot tone={light.tone} />
          </div>
          <div className="lux-value">
            {formatLux(light.lux)}
            <small>lx</small>
          </div>
          <div className="lux-track" aria-hidden="true">
            <i style={{ width: `${pct}%`, background: light.tone === "bad" ? "var(--signal)" : undefined }} />
            <span />
          </div>
          <div className="lux-foot">
            <span>10 lx</span>
            <span>80k 目标</span>
          </div>
          <div
            className="mono"
            style={{
              marginTop: 7,
              fontSize: 7,
              letterSpacing: ".06em",
              color: light.tone === "ok" ? "var(--safe)" : "var(--signal)",
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <span
              style={{
                width: 4,
                height: 4,
                borderRadius: 2,
                background: "currentColor",
                display: "inline-block",
              }}
            />
            {light.statusEn}
            {light.tone === "bad" ? ` · 半径 ${light.radius} m` : " · 无激活"}
          </div>
          <button className="lux-open" onClick={onOpenConsole} type="button">
            打开光照控制台 →
          </button>
        </div>

        <div className="rail-quote">
          <p>“{meta.epigraph}”</p>
          <span>SL-9 现场守则 · 第 2 版</span>
        </div>
      </div>

      <div className="rail-low">
        <div className="rail-low-row">
          <span>档案状态</span>
          <b style={{ color: "var(--signal)" }}>{meta.clearanceEn}</b>
        </div>
        <div className="rail-low-row">
          <span>副本 / 序列</span>
          <b>OFFLINE · 044-14</b>
        </div>
      </div>
    </aside>
  );
}

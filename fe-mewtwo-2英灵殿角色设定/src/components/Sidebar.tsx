import { navItems } from "../data/character";
import { Icon, Sigil } from "./Icon";

export function Sidebar({
  active,
  visited,
  mobileOpen,
  onClose,
  onNavigate,
  onSettings,
  onExport,
}: {
  active: string;
  visited: string[];
  mobileOpen: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onSettings: () => void;
  onExport: () => void;
}) {
  return (
    <>
      <div
        className={`sidebar-scrim ${mobileOpen ? "visible" : ""}`}
        onClick={onClose}
      />
      <aside
        className={`sidebar ${mobileOpen ? "open" : ""}`}
        aria-label="档案目录"
      >
        <a
          className="brand"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("top");
          }}
        >
          <Sigil size={39} />
          <div>
            <strong>归墟</strong>
            <span>THE UNBOUND ARCHIVE</span>
          </div>
        </a>
        <button
          className="mobile-close icon-button"
          onClick={onClose}
          aria-label="关闭目录"
        >
          <Icon name="x" />
        </button>
        <div className="sidebar-label">
          CHARACTER ARCHIVE <span>01</span>
        </div>
        <nav>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${active === item.id ? "active" : ""}`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              <small>{item.number}</small>
            </button>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="archive-note">
          <span className="tiny-gold-dot" />
          原创角色 · 独立世界观
          <p>
            不属于任何既定的阵营，
            <br />
            也不以任何既定的命运为终点。
          </p>
        </div>
        <div className="sidebar-bottom">
          <div className="archive-progress">
            <div>
              <span>档案探索进度</span>
              <strong>
                {Math.round((visited.length / 7) * 100)}
                <small>%</small>
              </strong>
            </div>
            <div className="progress-track">
              <i style={{ width: `${(visited.length / 7) * 100}%` }} />
            </div>
            <p>
              <Icon name="check" size={13} /> {visited.length} / 7 章节已探索
            </p>
          </div>
          <div className="sidebar-tools">
            <button onClick={onExport}>
              <Icon name="download" size={16} />
              导出设定
            </button>
            <button onClick={onSettings} aria-label="打开设置">
              <Icon name="settings" size={17} />
            </button>
          </div>
          <div className="sidebar-footer">
            <span>归墟世界 · 第壹卷</span>
            <span>v1.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}

import { useEffect, useRef } from "react";
import { EXTRA_LANDMARKS, SOURCES, TOUR, type NightMode } from "../data/tour";
import { LandmarkGlyph, Icon } from "./Glyphs";
import { BrandMark } from "./Chrome";

function useDialogFocus(open: boolean, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const timer = window.setTimeout(() => {
      const first = ref.current?.querySelector<HTMLElement>(
        "button, a, [tabindex='0']"
      );
      first?.focus();
    }, 80);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        ref.current?.dispatchEvent(new CustomEvent("dialog:close"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open, ref]);
}

export type ArchiveProps = {
  open: boolean;
  focusId: string | null;
  stopIndex: number;
  onClose: () => void;
  onSelect: (index: number) => void;
  stats: { buildings: number; trees: number };
};

export function ArchiveDrawer({
  open,
  focusId,
  stopIndex,
  onClose,
  onSelect,
  stats,
}: ArchiveProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  useDialogFocus(open, panelRef);

  useEffect(() => {
    if (!open) return;
    const onCloseEvent = () => onClose();
    panelRef.current?.addEventListener("dialog:close", onCloseEvent);
    return () => panelRef.current?.removeEventListener("dialog:close", onCloseEvent);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !focusId) return;
    const el = document.getElementById(`archive-${focusId}`);
    if (el) {
      window.setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 180);
    }
  }, [open, focusId]);

  return (
    <div className={`drawer-wrap ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <button type="button" className="drawer-backdrop" aria-label="关闭地标档案" onClick={onClose} tabIndex={open ? 0 : -1} />
      <aside
        ref={panelRef}
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label="地标档案"
      >
        <header className="drawer__head">
          <div>
            <span className="eyebrow">ПУТЕВОДИТЕЛЬ · ARCHIVE</span>
            <h2>地标档案</h2>
          </div>
          <button type="button" className="round-button" onClick={onClose} aria-label="关闭档案">
            <Icon.Close />
          </button>
        </header>
        <p className="drawer__intro">
          七处切片，串起一座港口城市的两百年。点击任一站点，沙盘会自动飞往对应视角。
          档案中的年代与数字来自公开资料，模型体量经过叙事性压缩。
        </p>
        <div className="drawer__stats">
          <span><em>{String(TOUR.length).padStart(2, "0")}</em> 导览站点</span>
          <span><em>{stats.buildings || "—"}</em> 程序化建筑</span>
          <span><em>{stats.trees || "—"}</em> 树木</span>
          <span><em>1:2000</em> 沙盘比例</span>
        </div>

        <div className="archive-list">
          {TOUR.map((stop, index) => (
            <article
              key={stop.id}
              id={`archive-${stop.id}`}
              className={`archive-card ${index === stopIndex ? "is-current" : ""}`}
            >
              <div className="archive-card__glyph">
                <LandmarkGlyph kind={stop.glyph} />
                <span>{stop.numeral}</span>
              </div>
              <div className="archive-card__body">
                <div className="archive-card__title">
                  <h3>{stop.name}</h3>
                  {index === stopIndex && <span className="archive-badge">当前所在</span>}
                </div>
                <div className="archive-card__ru">{stop.ru} · {stop.en}</div>
                <p>{stop.tagline}</p>
                <div className="archive-card__facts">
                  {stop.facts.map((fact) => (
                    <span key={fact.label}>
                      <em>{fact.label}</em>
                      {fact.value}
                    </span>
                  ))}
                </div>
                <div className="archive-card__foot">
                  <span>{stop.coords}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelect(index);
                      onClose();
                    }}
                  >
                    飞往这一站
                    <Icon.Arrow />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <section className="archive-extras">
          <span className="eyebrow">OTHER MARKS · 沙盘中的其他细节</span>
          <div className="archive-extras__grid">
            {EXTRA_LANDMARKS.map((extra) => (
              <div key={extra.id} className="extra-card">
                <span className="extra-card__pin" />
                <div>
                  <strong>{extra.name}</strong>
                  <em>{extra.ru}</em>
                  <p>{extra.note}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer className="drawer__foot">
          <BrandMark />
          <span>模型为艺术性压缩，不作测绘或导航依据。资料口径见“沙盘手记”。</span>
        </footer>
      </aside>
    </div>
  );
}

export type NotesProps = {
  open: boolean;
  onClose: () => void;
  onPlay: () => void;
  mode: NightMode;
  stats: { buildings: number; trees: number };
};

export function NotesModal({ open, onClose, onPlay, stats }: NotesProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(open, panelRef);

  return (
    <div className={`modal-wrap ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <button type="button" className="modal-backdrop" aria-label="关闭沙盘手记" onClick={onClose} tabIndex={open ? 0 : -1} />
      <div
        ref={panelRef}
        className="notes"
        role="dialog"
        aria-modal="true"
        aria-label="沙盘手记"
      >
        <header className="notes__head">
          <span className="eyebrow">FIELD NOTES · 制作手记</span>
          <button type="button" className="round-button" onClick={onClose} aria-label="关闭手记">
            <Icon.Close />
          </button>
        </header>

        <div className="notes__masthead">
          <span className="notes__no">NO. 047</span>
          <div>
            <h2>把一座港口<br />折进沙盘</h2>
            <p>关于符拉迪沃斯托克微缩沙盘的取景、尺度与资料口径。</p>
          </div>
          <div className="notes__stamp">
            <BrandMark />
            <span>VLK</span>
          </div>
        </div>

        <div className="notes__body">
          <div className="notes__col">
            <section>
              <span className="notes__index">01 / 视角</span>
              <h3>为什么是微缩沙盘</h3>
              <p>
                符拉迪沃斯托克很难被一眼看完：城市趴在山坡上，海湾切进中心，岛屿与灯塔又漂在更远的水面。
                做成立体的桌面沙盘，能让海、桥、车站和缆车同时出现在一个可被理解的空间里。
                相机不按页面翻动，而是沿着真实地理关系慢慢推进；你随时可以停下来，拖动视角，或用指尖放大某一片屋顶。
              </p>
              <p>
                整个模型由代码实时绘制：地形、房屋、列车、船只、缆车、灯塔与斜拉索都是几何体与程序化纹理，
                没有使用在线贴图、外部模型或在线字体。树木、道路与人群使用固定种子生成，因此每次打开，
                这一座小城都落在同一个位置。
              </p>
            </section>

            <section>
              <span className="notes__index">02 / 尺度</span>
              <h3>哪些是真的，哪些被压缩</h3>
              <p>
                真实金角湾宽约一公里，俄罗斯岛大桥的主跨超过一千米；在沙盘里，海面被压窄、山体被抬高，
                以便桥塔和缆车都能在同一个画面里被看清。灯塔沙嘴、火车站与鹰巢山的相对方位遵循地图关系，
                但并非测绘级精度。页面里的“{stats.buildings || "—"} 栋建筑”与“{stats.trees || "—"} 棵树”
                是本模型的程序化几何数量，不是城市统计。
              </p>
              <ul className="notes__rules">
                <li><span>遵循</span>海湾、桥梁、车站、灯塔、岛屿的相对方位与地标特征。</li>
                <li><span>压缩</span>山体高程、海湾宽度与城市密度，让模型在桌面上可读。</li>
                <li><span>省略</span>真实街巷、建筑立面与车队细节，只保留可辨认的城市表情。</li>
              </ul>
            </section>

            <section>
              <span className="notes__index">03 / 操作</span>
              <h3>如何观看</h3>
              <div className="notes__keys">
                <div><span>自动导览</span><kbd>空格</kbd> 暂停 / 继续</div>
                <div><span>站点切换</span><kbd>←</kbd><kbd>→</kbd></div>
                <div><span>自由环视</span><span className="notes__plain">拖动鼠标 / 单指拖动</span></div>
                <div><span>缩放</span><span className="notes__plain">滚轮 / 双指捏合</span></div>
                <div><span>归位</span><span className="notes__plain">双击沙盘 / 右侧归位按钮</span></div>
                <div><span>光照</span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd></div>
              </div>
            </section>
          </div>

          <aside className="notes__side">
            <div className="notes__card">
              <span className="eyebrow">DATA NOTE</span>
              <h4>资料口径</h4>
              <p>
                页面中的桥梁跨度、桥塔高度、缆车与灯塔数据按正文标注的年份引用，并在下方列出参考来源。
                桥梁“世界纪录”的状态会随时间变化，文中对 2025 年的纪录更替做了注明。
                人口数字采用 2024 年市区登记口径，与其他统计口径可能存在差异。
              </p>
            </div>
            <div className="notes__card">
              <span className="eyebrow">SOUND</span>
              <h4>关于环境音</h4>
              <p>
                本站没有旁白，也没有使用外部音频文件。点击右上角的扬声器，会实时合成一层极轻的海浪噪声与低音和声，
                只作为观看提示，不是现场录音。默认关闭，不会自动播放。
              </p>
            </div>
            <div className="notes__card">
              <span className="eyebrow">TECH</span>
              <h4>画面</h4>
              <p>
                WebGL · three.js · React。实时阴影、程序化窗灯与水面着色器；无后处理链，以换取更稳的帧率和更少的加载闪烁。
                所有字体、纹理与场景资源均随页面打包。
              </p>
              <div className="notes__chips">
                <span>实时 3D</span><span>固定种子</span><span>75 秒导览</span>
              </div>
            </div>
          </aside>
        </div>

        <section className="notes__sources">
          <div className="notes__sources-head">
            <span className="eyebrow">REFERENCES · 参考资料</span>
            <p>资料经多来源交叉核对；如遇统计口径差异，以正文注明为准。</p>
          </div>
          <ol>
            {SOURCES.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer noopener">
                  {source.label}
                  <Icon.Arrow />
                </a>
              </li>
            ))}
          </ol>
        </section>

        <footer className="notes__foot">
          <span>MODEL VLK-047 · 沙盘方位为叙事性布局</span>
          <button
            type="button"
            onClick={() => {
              onPlay();
              onClose();
            }}
          >
            继续观看
            <Icon.Play />
          </button>
        </footer>
      </div>
    </div>
  );
}

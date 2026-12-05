import { Reveal, Stamp } from "../components/ui";
import { META } from "../data/archive";
import { luxStore, useLux } from "../store/lux";

export default function Footer() {
  const s = useLux();
  return (
    <footer className="relative mx-auto max-w-[1180px] px-6 md:px-14 pt-10 pb-40 md:pb-28">
      <Reveal className="border-t hairline pt-12">
        <div className="grid md:grid-cols-[1fr_auto] gap-10 items-start">
          <div>
            <div className="eyebrow">End of File</div>
            <h2 className="doc-title text-3xl md:text-4xl mt-2 text-white">档案结束</h2>
            <p className="mt-5 max-w-xl text-[14px] leading-[1.9] text-ink-dim">
              依据处理等级“{META.handling}”，本文件在阅读完毕后必须销毁。销毁方式：关闭收容单元照明，让项目自行处理所有记录——包括你刚刚读过的这些。
            </p>
            <button
              type="button"
              disabled={s.locked}
              onClick={() => luxStore.activate()}
              className="group mt-8 inline-flex items-center gap-4 border border-seal px-6 py-3.5 text-seal hover:bg-seal hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="mono text-[12px] tracking-[.3em]">阅后即焚 · 关闭照明</span>
              <span className="block w-6 h-px bg-current transition-all group-hover:w-10" />
            </button>
          </div>
          <div className="flex flex-col items-start md:items-end gap-3">
            <Stamp big>Top Secret</Stamp>
            <span className="mono text-[11px] tracking-[.22em] text-ink-dim">{META.id}</span>
            <span className="mono text-[11px] tracking-[.22em] text-ink-dim">
              收容失效记录 · 本次会话 {String(s.breaches).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="mt-16 pt-6 border-t hairline grid md:grid-cols-3 gap-6 mono text-[10px] leading-[1.9] tracking-[.12em] text-ink-faint">
          <p>本页为虚构叙事作品。所述机构行为、事件、人物与实验均为虚构，与任何真实机构无关。</p>
          <p>字体：Noto Sans / Serif SC（SIL OFL 1.1，按本页用字子集化）、IBM Plex Mono（SIL OFL 1.1）。图像与声音均为本项目生成，离线可用。</p>
          <p>实时渲染：WebGL2 片元着色器（fbm 噪声 · 五次插值）· Canvas 2D · Web Audio 合成。无外部请求。</p>
        </div>
      </Reveal>
    </footer>
  );
}

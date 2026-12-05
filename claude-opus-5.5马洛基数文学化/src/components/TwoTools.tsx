import { useState } from "react";
import { CityGlyph } from "../ui";

type Mode = "city" | "peak";

const JU = [
  "你把比城小的若干件东西堆在一起——件数也比城少。堆起来的，仍在墙下。",
  "你又架了一架梯子，梯级比城少，每一级都踩在城下的某处。梯顶仍在墙下。",
  "你把此前造出的一切合成一堆。它比任何单独一件都大，却仍在墙下。",
];
const FAN = [
  "你取城下的一样东西，把它的成员所有可能的结伴方式都列了出来。列出来的，仍在墙下。",
  "你对上一步得到的东西再“繁”一次。结伴之结伴，仍在墙下。",
  "你把“繁”接连做了长街那么多次，再合起来。仍在墙下。",
];

export default function TwoTools() {
  const [mode, setMode] = useState<Mode>("city");
  const [layers, setLayers] = useState<number[]>([]); // 每一次使用后的高度（0~1）
  const [log, setLog] = useState<string[]>(["墙下是城外的一切较小之物。试试看，能不能把它们堆到墙头。"]);
  const [reached, setReached] = useState(false);

  const h = layers.length ? layers[layers.length - 1] : 0;

  const push = (kind: "ju" | "fan" | "many") => {
    if (mode === "peak") return;
    const k = kind === "ju" ? 0.16 : kind === "fan" ? 0.27 : 0.86;
    const next = h + (1 - h) * k;
    setLayers((l) => [...l, next]);
    const pool = kind === "ju" ? JU : FAN;
    const msg = kind === "many" ? "你把两样工具交替用了一万次，再用一万次。墙头离你，和一开始一样不可及——只是你自己堆得更高了。" : pool[layers.length % pool.length];
    setLog((g) => [msg, ...g].slice(0, 4));
  };

  const ladder = () => {
    setReached(true);
    setLog(["你架起一根短梯：只有长街那么多级。第一级踩第一层，第二级踩第二层……梯子走完，你已站在峰顶。这座峰，是“可攀”的。"]);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setLayers([]);
    setReached(false);
    setLog(m === "city" ? ["墙下是城外的一切较小之物。试试看，能不能把它们堆到墙头。"] : ["这是卷三那座峰：看起来比下面每一层都高。用一根短梯试试。"]);
  };

  // 画布：0 在底，1 在墙
  const W = 300, H = 340, top = 62, bottom = 318;
  const yOf = (v: number) => bottom - v * (bottom - top);
  const peakH = reached ? 1 : 0;

  return (
    <div className="grid md:grid-cols-[minmax(0,19rem)_1fr] gap-6 md:gap-10 items-start">
      <div className="mx-auto w-full max-w-[19rem]">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label={mode === "city" ? "城墙与墙下堆起的东西，堆得再高也不过墙" : "一座峰与一根短梯"}>
          {/* 墙 */}
          {mode === "city" ? (
            <g>
              <path d={`M10 ${top} H${W - 10}`} stroke="var(--acc)" strokeWidth="2.2" />
              {Array.from({ length: 14 }).map((_, i) => (
                <rect key={i} x={14 + i * 20.3} y={top - 11} width="11" height="11" fill="var(--acc)" opacity="0.9" />
              ))}
              <rect x="10" y={top} width={W - 20} height="5" fill="var(--acc)" opacity="0.18" />
            </g>
          ) : (
            <g>
              <path d={`M40 ${bottom} L${W / 2} ${top - 20} L${W - 40} ${bottom}`} fill="none" stroke="var(--mute)" strokeWidth="1.4" />
              <circle cx={W / 2} cy={top - 20} r="4" fill="var(--acc)" />
            </g>
          )}
          {/* 地面 */}
          <path d={`M10 ${bottom} H${W - 10}`} stroke="var(--ink)" strokeWidth="1.2" opacity="0.6" />

          {mode === "city" &&
            layers.map((v, i) => {
              const prev = i === 0 ? 0 : layers[i - 1];
              const shrink = 1 - v * 0.55;
              const w = (W - 70) * shrink;
              return (
                <rect
                  key={i}
                  x={(W - w) / 2}
                  y={yOf(v)}
                  width={w}
                  height={Math.max(0.6, yOf(prev) - yOf(v))}
                  fill={i % 2 ? "var(--acc2)" : "var(--amber)"}
                  opacity={0.22 + 0.5 * (1 - v)}
                  stroke="var(--ink)"
                  strokeOpacity="0.25"
                  strokeWidth="0.6"
                  style={{ transition: "all .5s cubic-bezier(.2,.8,.2,1)" }}
                />
              );
            })}
          {mode === "city" && layers.length > 0 && (
            <g>
              <path d={`M${W - 24} ${yOf(h)} V${top + 4}`} stroke="var(--acc)" strokeDasharray="3 4" strokeWidth="1" />
            </g>
          )}

          {mode === "peak" && (
            <g style={{ transition: "opacity .6s" }} opacity={reached ? 1 : 0.25}>
              {/* 层 */}
              {Array.from({ length: 9 }).map((_, i) => {
                const v = 1 - Math.pow(0.68, i + 1);
                return <path key={i} d={`M${W / 2 - 70 * (1 - v)} ${yOf(v * 0.97) } H${W / 2 + 70 * (1 - v)}`} stroke="var(--mute)" strokeWidth="0.8" opacity="0.7" />;
              })}
              {/* 短梯 */}
              <path d={`M${W / 2 - 18} ${bottom} L${W / 2 - 3} ${yOf(peakH) - 14}`} stroke="var(--acc)" strokeWidth="1.6" />
              <path d={`M${W / 2 + 18} ${bottom} L${W / 2 + 3} ${yOf(peakH) - 14}`} stroke="var(--acc)" strokeWidth="1.6" />
              {Array.from({ length: 16 }).map((_, i) => {
                const v = 1 - Math.pow(0.78, i + 1);
                const y = bottom - v * (bottom - (yOf(peakH) - 14));
                const half = 18 - 15 * v;
                return <path key={i} d={`M${W / 2 - half} ${y} H${W / 2 + half}`} stroke="var(--acc)" strokeWidth="1.2" />;
              })}
            </g>
          )}
        </svg>
        <div className="flex justify-between text-[0.8125rem] mt-1" style={{ color: "var(--mute)" }}>
          <span>城外的一切较小之物</span>
          {mode === "city" ? (
            <span className="flex items-center gap-1" style={{ color: "var(--acc)" }}><CityGlyph size={14} /> 城墙</span>
          ) : (
            <span style={{ color: "var(--acc)" }}>峰顶</span>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <div className="flex gap-2 mb-5 text-[0.9375rem]" role="tablist" aria-label="对照">
          {(["city", "peak"] as Mode[]).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => switchMode(m)}
              className="head px-3 py-1.5 border rounded-[2px] transition-colors"
              style={{
                borderColor: mode === m ? "var(--acc)" : "var(--line)",
                color: mode === m ? "var(--acc)" : "var(--mute)",
                background: mode === m ? "color-mix(in srgb, var(--acc) 8%, transparent)" : "transparent",
              }}
            >
              {m === "city" ? "试一座不可达之城" : "对照：卷三那座峰"}
            </button>
          ))}
        </div>

        {mode === "city" ? (
          <div className="flex flex-wrap gap-3">
            <button className="btn-seal" onClick={() => push("ju")}>聚 · 堆起较少的较小之物</button>
            <button className="btn-seal" onClick={() => push("fan")}>繁 · 列出一切结伴方式</button>
            <button className="btn-seal solid" onClick={() => push("many")}>交替再用一万次</button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button className="btn-seal solid" onClick={ladder} disabled={reached}>架起一根短梯</button>
          </div>
        )}

        <ol className="mt-6 space-y-3 text-[1rem] sm:text-[1.0625rem] leading-[1.85]" aria-live="polite">
          {log.map((l, i) => (
            <li key={log.length - i + l} className="flex gap-3" style={{ opacity: i === 0 ? 1 : 0.55 - i * 0.1 }}>
              <span className="head text-[0.8125rem] pt-1 shrink-0" style={{ color: "var(--acc)" }}>{i === 0 ? "今" : "前"}</span>
              <span>{l}</span>
            </li>
          ))}
        </ol>
        {mode === "city" && layers.length > 0 && (
          <p className="mt-4 text-[0.9375rem]" style={{ color: "var(--mute)" }}>
            已用 {layers.length} 次。图中越往上越窄、越薄，只是为了画得下；真实的情形是：无论用多少次，都不会碰到墙。
          </p>
        )}
      </div>
    </div>
  );
}

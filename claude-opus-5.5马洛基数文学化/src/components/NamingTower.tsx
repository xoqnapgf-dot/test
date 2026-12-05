import { useState } from "react";

const STEPS = [
  {
    name: "一座不可达之城",
    text: "卷四的城。在它脚下，也许一座别的城都没有。",
    yuan: "强不可达",
  },
  {
    name: "城上之城",
    text: "它自己是一座城，并且在它脚下，城一座接一座，一直排到它的墙根，没有最后一座。",
    yuan: "1-不可达（不少书也叫“超不可达”）",
  },
  {
    name: "城上之城的城上之城",
    text: "它脚下的“城上之城”也排到它的墙根，没有最后一座。名字开始变长了。",
    yuan: "2-不可达",
  },
  {
    name: "第“长街”重",
    text: "第三重、第四重……为每一重都找到一座城，这些重数排成一整条长街。越过整条长街的那座城，又是新的一重。",
    yuan: "ω-不可达",
  },
  {
    name: "自指之城",
    text: "它所处的重数，恰好和它自己一样多：城有多大，它就是第多少重的城上之城。名字再也写不下了。",
    yuan: "κ-不可达（“超不可达”的另一种用法）",
  },
  {
    name: "超之又超",
    text: "把“自指之城”当成新的第一重，再从头叠一遍；叠完，再把这一整套当作新的一重……",
    yuan: "超超不可达，以及更多层",
  },
  {
    name: "然后——换一种问法",
    text: "这座塔可以永远叠下去。下一卷要做的，不是再加一重，而是不再问“有多少座城”，改问“城躲不躲得开”。",
    yuan: "马洛（见卷六）",
  },
];

/** 嵌套城墙：每一重是一圈墙 */
function Rings({ step }: { step: number }) {
  const S = 300;
  const c = S / 2;
  const rings: { r: number; o: number; city?: boolean }[] = [];
  if (step === 0) rings.push({ r: 120, o: 1 });
  else if (step <= 2) {
    for (let i = 0; i <= step; i++) rings.push({ r: 120 - i * 34, o: 1 - i * 0.18 });
  } else {
    const n = step === 3 ? 22 : 34;
    for (let i = 0; i < n; i++) rings.push({ r: 120 * Math.pow(0.86, i), o: Math.max(0.12, 1 - i * 0.045) });
  }
  // 每圈墙下的小城：其下“一路排到墙根”的城
  const cities = (r: number, k: number) => {
    const out = [];
    const count = 7;
    for (let j = 0; j < count; j++) {
      const t = 1 - Math.pow(0.62, j + 1);
      const a = -Math.PI / 2 + k * 0.7 + t * Math.PI * 1.25;
      const rr = r - 9;
      out.push(<rect key={j} x={c + rr * Math.cos(a) - (3.4 - t * 2)} y={c + rr * Math.sin(a) - (3.4 - t * 2)} width={(3.4 - t * 2) * 2} height={(3.4 - t * 2) * 2} fill="var(--acc)" opacity={0.85} />);
    }
    return out;
  };
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="w-full h-auto block" role="img" aria-label={`第 ${step + 1} 步：${STEPS[step].name}`}>
      {rings.map((g, i) => (
        <g key={i} style={{ transition: "opacity .5s" }}>
          <rect
            x={c - g.r}
            y={c - g.r}
            width={g.r * 2}
            height={g.r * 2}
            fill="none"
            stroke={step === 4 && i === 0 ? "var(--amber)" : "var(--ink)"}
            strokeOpacity={g.o}
            strokeWidth={i === 0 ? 2 : 1.1}
            strokeDasharray={i === 0 ? undefined : step >= 3 ? undefined : "1 0"}
          />
          {step >= 1 && step <= 2 && i < step + 1 && i < rings.length - 0 && cities(g.r, i)}
        </g>
      ))}
      {step === 4 && (
        <path
          d={Array.from({ length: 220 }).map((_, i) => {
            const t = i / 219;
            const r = 120 * Math.pow(0.03, t);
            const a = -Math.PI / 2 + t * Math.PI * 9;
            return `${i ? "L" : "M"}${(c + r * Math.cos(a)).toFixed(1)} ${(c + r * Math.sin(a)).toFixed(1)}`;
          }).join(" ")}
          fill="none"
          stroke="var(--amber)"
          strokeWidth="1.2"
          opacity="0.85"
        />
      )}
      {step === 5 && (
        <g>
          {Array.from({ length: 8 }).map((_, k) => {
            const a = (k / 8) * Math.PI * 2;
            const cx = c + 92 * Math.cos(a), cy = c + 92 * Math.sin(a);
            return (
              <g key={k}>
                {Array.from({ length: 6 }).map((_, i) => {
                  const r = 16 * Math.pow(0.7, i);
                  return <rect key={i} x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill="none" stroke="var(--amber)" strokeWidth="0.9" opacity={1 - i * 0.13} />;
                })}
              </g>
            );
          })}
        </g>
      )}
      {step === 6 && (
        <g>
          {Array.from({ length: 6 }).map((_, k) => {
            const a = (k / 6) * Math.PI * 2 + 0.3;
            const pts = Array.from({ length: 30 }).map((_, i) => {
              const t = i / 29;
              const r = 140 * (1 - t) + 4;
              const aa = a + Math.sin(t * 6 + k) * 0.35;
              return `${i ? "L" : "M"}${(c + r * Math.cos(aa)).toFixed(1)} ${(c + r * Math.sin(aa)).toFixed(1)}`;
            });
            const t0 = 0.35 + (k % 3) * 0.17;
            const r0 = 140 * (1 - t0) + 4;
            const aa0 = a + Math.sin(t0 * 6 + k) * 0.35;
            return (
              <g key={k}>
                <path d={pts.join(" ")} fill="none" stroke="var(--amber)" strokeWidth="1.3" strokeDasharray="5 4" />
                <rect x={c + r0 * Math.cos(aa0) - 5} y={c + r0 * Math.sin(aa0) - 5} width="10" height="10" fill="var(--acc)" />
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}

export default function NamingTower() {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  return (
    <div className="grid md:grid-cols-[minmax(0,18rem)_1fr] gap-6 md:gap-10 items-center">
      <div className="mx-auto w-full max-w-[18rem]">
        <Rings step={step} />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 mb-4" aria-hidden="true">
          {STEPS.map((_, i) => (
            <span key={i} className="h-[3px] flex-1 rounded-full transition-colors" style={{ background: i <= step ? "var(--acc)" : "var(--line)" }} />
          ))}
        </div>
        <div className="text-[0.875rem]" style={{ color: "var(--mute)" }}>第 {step + 1} 步，共 {STEPS.length} 步</div>
        <h4 className="head text-[1.5rem] sm:text-[1.75rem] mt-1 leading-snug">{s.name}</h4>
        <p className="mt-3 text-[1.0625rem] leading-[1.9] min-h-[5.7em]" aria-live="polite">{s.text}</p>
        <p className="mt-2 text-[0.9375rem]" style={{ color: "var(--mute)" }}>原名：{s.yuan}</p>
        <div className="mt-5 flex gap-3">
          <button className="btn-seal" onClick={() => setStep((v) => Math.max(0, v - 1))} disabled={step === 0}>退一步</button>
          <button className="btn-seal solid" onClick={() => setStep((v) => Math.min(STEPS.length - 1, v + 1))} disabled={step === STEPS.length - 1}>
            {step === STEPS.length - 2 ? "换一种问法" : "再叠一重"}
          </button>
        </div>
      </div>
    </div>
  );
}

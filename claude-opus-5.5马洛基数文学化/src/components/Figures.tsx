import { CityGlyph } from "../ui";

/** 卷三：楼层越往上越密；一根只有“长街那么多级”的短梯，依旧够到峰顶 */
export function LadderFigure() {
  const W = 560, H = 560, base = 470, peak = 70, cx = 270, lx = 480;
  const F = { fontFamily: "var(--font-body)" } as const;
  const FH = { fontFamily: "var(--font-head)", fontWeight: 600 } as const;
  const floors = Array.from({ length: 13 }).map((_, i) => {
    const v = 1 - Math.pow(0.74, i + 1);
    return base - v * (base - peak);
  });
  const names = ["长街", "第一层", "第二层", "第三层"];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block max-w-[34rem] mx-auto" role="img" aria-label="一层层楼越往上越密，峰在所有楼层之上；旁边一根短梯，梯级与长街一样多，也能够到峰">
      {floors.map((y, i) => {
        const halfw = 150 - i * 8;
        return (
          <g key={i}>
            <path d={`M${cx - halfw} ${y} H${cx + halfw}`} stroke="var(--ink)" strokeWidth={i === 0 ? 1.8 : 1.2} opacity={1 - i * 0.06} />
            {i < names.length && (
              <text x={cx - halfw - 14} y={y + 8} textAnchor="end" fontSize="24" fill="var(--mute)" style={F}>{names[i]}</text>
            )}
          </g>
        );
      })}
      <path d={`M${cx - 160} ${base} H${cx + 160}`} stroke="var(--ink)" strokeWidth="1.8" />
      <text x={cx - 174} y={base + 8} textAnchor="end" fontSize="24" fill="var(--mute)" style={F}>村</text>
      <path d={`M${cx - 70} ${peak + 6} L${cx} ${peak - 28} L${cx + 70} ${peak + 6}`} fill="none" stroke="var(--acc)" strokeWidth="2.2" />
      <circle cx={cx} cy={peak - 28} r="6" fill="var(--acc)" />
      <text x={cx - 84} y={peak - 14} textAnchor="end" fontSize="27" fill="var(--acc)" style={FH}>峰</text>
      {floors.slice(0, 4).map((y, i) => (
        <path key={i} d={`M${cx + 150 - i * 8 + 8} ${y} H${lx - 30 + i * 4}`} stroke="var(--acc2)" strokeWidth="1" strokeDasharray="3 5" opacity="0.75" />
      ))}
      <g transform={`translate(${lx} 0)`}>
        <path d={`M-26 ${base} L-6 ${peak - 24}`} stroke="var(--acc2)" strokeWidth="2.4" />
        <path d={`M26 ${base} L6 ${peak - 24}`} stroke="var(--acc2)" strokeWidth="2.4" />
        {floors.map((y, i) => {
          const t = (base - y) / (base - peak + 24);
          const half = 26 - 20 * t;
          return <path key={i} d={`M${-half} ${y} H${half}`} stroke="var(--acc2)" strokeWidth="1.8" />;
        })}
        <text x="0" y={base + 38} textAnchor="middle" fontSize="25" fill="var(--acc2)" style={FH}>短梯</text>
      </g>
      <text x={lx - 40} y={base + 78} textAnchor="middle" fontSize="24" fill="var(--acc2)" style={F}>梯级只有长街那么多</text>
    </svg>
  );
}

/** 卷七：五条律的小图 */
export function LawGlyph({ kind }: { kind: "bao" | "jian" | "zhao" | "jing" | "jin" }) {
  const s = 64;
  const stroke = "var(--ink)";
  if (kind === "bao")
    return (
      <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
        <rect x="4" y="4" width="56" height="56" fill="none" stroke={stroke} strokeWidth="1.6" />
        <rect x="14" y="20" width="18" height="18" fill="none" stroke="var(--acc)" strokeWidth="1.4" />
        <rect x="38" y="32" width="14" height="14" fill="none" stroke="var(--acc)" strokeWidth="1.4" />
        <rect x="20" y="44" width="9" height="9" fill="none" stroke="var(--acc)" strokeWidth="1.2" />
      </svg>
    );
  if (kind === "jian")
    return (
      <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
        <rect x="14" y="14" width="36" height="36" fill="var(--acc)" fillOpacity="0.12" stroke="var(--acc)" strokeWidth="1.6" />
        <circle cx="32" cy="32" r="3" fill={stroke} />
        <path d="M4 4h56v56H4z" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="2 4" opacity="0.6" />
      </svg>
    );
  if (kind === "zhao")
    return (
      <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
        <rect x="4" y="8" width="34" height="34" fill="none" stroke={stroke} strokeWidth="1.6" />
        <path d="M12 34l7-12 6 8 5-5 4 9" fill="none" stroke={stroke} strokeWidth="1.2" />
        <rect x="42" y="36" width="18" height="18" fill="none" stroke="var(--acc)" strokeWidth="1.4" />
        <path d="M46 51l3.7-6.3 3.2 4.2 2.6-2.6 2.1 4.7" fill="none" stroke="var(--acc)" strokeWidth="1" />
        <path d="M38 42l4 -6" stroke="var(--mute)" strokeDasharray="2 2" />
      </svg>
    );
  if (kind === "jing")
    return (
      <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${4 + k * 6} 60 C ${20 + k * 8} ${46 - k * 10}, ${10 + k * 14} ${26 - k * 4}, ${44 + k * 4} 4`} fill="none" stroke="var(--amber)" strokeWidth="1.3" strokeDasharray="4 3" />
        ))}
        <g transform="translate(19 23)" color="var(--acc)"><CityGlyph size={18} /></g>
      </svg>
    );
  return (
    <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden="true">
      {Array.from({ length: 9 }).map((_, i) => {
        const x = 6 + 52 * (1 - Math.pow(0.74, i));
        const sz = 10 * Math.pow(0.84, i);
        return <rect key={i} x={x} y={40 - sz} width={sz} height={sz} fill="var(--acc)" opacity={1 - i * 0.07} />;
      })}
      <path d="M4 41h56" stroke={stroke} strokeWidth="1.2" />
    </svg>
  );
}

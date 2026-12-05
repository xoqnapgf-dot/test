/**
 * IMS 会徽 —— 手绘矢量
 * 外环刻度（监测）＋ 经纬网（全球）＋ 中央观测之眼（守望）
 */
export default function Emblem({
  size = 96,
  animated = false,
  className = "",
}: {
  size?: number;
  animated?: boolean;
  className?: string;
}) {
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    const long = i % 4 === 0;
    const r1 = 46;
    const r2 = long ? 41.5 : 43.5;
    return {
      x1: 50 + r1 * Math.cos(a),
      y1: 50 + r1 * Math.sin(a),
      x2: 50 + r2 * Math.cos(a),
      y2: 50 + r2 * Math.sin(a),
      long,
    };
  });
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="IMS 会徽"
    >
      {/* 外环 */}
      <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.9" />
      <circle
        cx="50" cy="50" r="39" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.55"
        strokeDasharray="4 6"
        className={animated ? "ring-rotate" : ""}
      />
      {ticks.map((t, i) => (
        <line
          key={i}
          x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
          stroke="currentColor"
          strokeWidth={t.long ? 1.3 : 0.6}
          opacity={t.long ? 0.9 : 0.5}
        />
      ))}
      {/* 经纬网 */}
      <g stroke="currentColor" fill="none" opacity="0.5" strokeWidth="0.7">
        <circle cx="50" cy="50" r="30" />
        <ellipse cx="50" cy="50" rx="30" ry="12" />
        <ellipse cx="50" cy="50" rx="12" ry="30" />
        <line x1="20" y1="50" x2="80" y2="50" />
      </g>
      {/* 观测之眼 */}
      <g>
        <path
          d="M 30 50 Q 50 33 70 50 Q 50 67 30 50 Z"
          fill="var(--color-abyss, #0a121b)"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <circle cx="50" cy="50" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="50" cy="50" r="3" fill="currentColor" />
        <circle cx="52.2" cy="47.8" r="1.1" fill="var(--color-abyss, #0a121b)" />
      </g>
      {/* 三颗守望星 */}
      <g fill="currentColor">
        <circle cx="50" cy="13.5" r="1.6" />
        <circle cx="18.4" cy="68.2" r="1.6" />
        <circle cx="81.6" cy="68.2" r="1.6" />
      </g>
    </svg>
  );
}
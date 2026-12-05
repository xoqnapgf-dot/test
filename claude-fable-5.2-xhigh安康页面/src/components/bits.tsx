/* 命题类型的小记号，与路线图、目录共用 */
export function Glyph({ k }: { k: string }) {
  let body;
  switch (k) {
    case "axiom":
      body = <rect x="2" y="2" width="8" height="8" fill="var(--acc)" />;
      break;
    case "coro":
      body = <path d="M6 1.3 10.7 6 6 10.7 1.3 6Z" fill="none" stroke="var(--acc)" strokeWidth="1.5" />;
      break;
    case "arg":
      body = <circle cx="6" cy="6" r="3.7" fill="currentColor" />;
      break;
    case "thesis":
      body = <circle cx="6" cy="6" r="3.1" fill="none" stroke="currentColor" strokeWidth="1.5" />;
      break;
    case "refute":
      body = <path d="M2.3 2.3 9.7 9.7M9.7 2.3 2.3 9.7" stroke="currentColor" strokeWidth="1.6" fill="none" />;
      break;
    default:
      body = <path d="M3.2 6h5.6" stroke="currentColor" strokeWidth="1.5" />;
  }
  return (
    <svg className="glyph" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      {body}
    </svg>
  );
}

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const A = { ...S, stroke: "var(--acc)" };

/* 从正文里来的小图：两种互动模式、互助的三个层次 */
export function Picto({ name }: { name: string }) {
  let body;
  switch (name) {
    case "war":
      body = (
        <>
          <circle cx="20" cy="18" r="12" {...S} />
          <circle cx="36" cy="18" r="12" {...S} />
          <path d="M28 9.06A12 12 0 0 1 28 26.94A12 12 0 0 1 28 9.06Z" fill="var(--acc)" />
          <path d="M11 18h17M24 14.5 28 18l-4 3.5" {...S} />
        </>
      );
      break;
    case "peace":
      body = (
        <>
          <circle cx="12" cy="18" r="8" {...S} />
          <circle cx="44" cy="18" r="8" {...S} />
          <circle cx="12" cy="18" r="11" {...A} strokeDasharray="2.5 2.5" strokeWidth={1.1} />
          <circle cx="44" cy="18" r="11" {...A} strokeDasharray="2.5 2.5" strokeWidth={1.1} />
          <path d="M24.5 15h7M29 12.5 31.5 15 29 17.5M31.5 21h-7M27 18.5 24.5 21 27 23.5" {...S} strokeWidth={1.2} />
        </>
      );
      break;
    case "lv1":
      body = (
        <>
          <circle cx="11" cy="18" r="5.5" fill="currentColor" />
          <circle cx="45" cy="18" r="5.5" {...S} />
          <path d="M18 13Q28 5 38 13M35 9.2 38 13l-4.6 0.9" {...A} />
          <path d="M38 23Q28 31 18 23M21 26.8 18 23l4.6-0.9" {...S} />
        </>
      );
      break;
    case "lv2":
      body = (
        <>
          <path d="M8 10 26 6 46 12 48 29 32 24 14 28ZM8 10 32 24M26 6 14 28M26 6 32 24 46 12" {...S} strokeWidth={1} opacity={0.55} />
          {[
            [8, 10],
            [46, 12],
            [48, 29],
            [14, 28],
            [32, 24],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="3" fill="currentColor" />
          ))}
          <circle cx="26" cy="6" r="4.2" fill="var(--acc)" />
        </>
      );
      break;
    default:
      body = (
        <>
          <path d="M6 7 21 14M6 29 21 22M28 3v8M50 7 35 14" {...S} strokeWidth={1} opacity={0.6} />
          <path d="M20 12h16l-2.5 13h-11Z" {...S} />
          <path d="M22 17h12" {...S} strokeWidth={1} />
          <path d="M35 22 47 28M43.2 28.6 47 28l-1.6-3.4" {...A} />
          {[
            [6, 7],
            [6, 29],
            [28, 3],
            [50, 7],
          ].map(([x, y]) => (
            <circle key={x + "-" + y} cx={x} cy={y} r="2.8" fill="currentColor" />
          ))}
          <circle cx="50" cy="29.5" r="3.4" fill="var(--acc)" />
        </>
      );
  }
  return (
    <svg className="picto" viewBox="0 0 56 36" aria-hidden="true">
      {body}
    </svg>
  );
}

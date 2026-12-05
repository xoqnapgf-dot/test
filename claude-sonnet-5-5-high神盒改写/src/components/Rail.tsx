import { units, unitName } from "../content";
import { volumes } from "../content/front";

export const sections = [
  { id: "notice", label: "先说清楚" },
  { id: "core", label: "总纲" },
  { id: "cast", label: "人物" },
  { id: "rules", label: "设定如何成为情节" },
  { id: "tolls", label: "代价、窗台、三个廉价答案" },
  { id: "structure", label: "结构与节奏" },
  { id: "outline", label: "细纲" },
  { id: "appendix", label: "附录" },
];

interface Props {
  active: string;
  onGo: () => void;
}

export function Rail({ active, onGo }: Props) {
  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    onGo();
  };
  return (
    <nav aria-label="目录" className="text-[0.92rem]">
      <ul className="space-y-0.5 mb-6">
        {sections.map((s) => (
          <li key={s.id}>
            <button
              onClick={() => go(s.id)}
              className={`w-full text-left px-2 py-1.5 border-l-2 transition-colors ${
                active === s.id ? "border-red text-ink font-semibold" : "border-transparent text-mute hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          </li>
        ))}
      </ul>
      <p className="text-[0.68rem] tracking-[0.2em] text-mute px-2 mb-2">细纲目录</p>
      {volumes.map((v) => (
        <div key={v.n} className="mb-3">
          <p className="px-2 text-[0.8rem] font-semibold text-ink/80">
            卷{["一", "二", "三", "四", "五", "六"][v.n - 1]} · {v.name}
          </p>
          <ul>
            {units
              .filter((u) => u.vol === v.n)
              .map((u) => {
                const id = `u-${u.id}`;
                const on = active === id;
                return (
                  <li key={u.id}>
                    <button
                      onClick={() => go(id)}
                      className={`w-full flex gap-2 items-baseline text-left px-2 py-[3px] border-l-2 transition-colors ${
                        on ? "border-red text-ink font-semibold" : "border-transparent text-mute hover:text-ink"
                      }`}
                    >
                      <span className="font-mono text-[0.72rem] w-5 shrink-0 tabular-nums">{u.id}</span>
                      <span className={`truncate ${u.kind === "int" ? "italic" : ""}`}>{unitName(u)}</span>
                    </button>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

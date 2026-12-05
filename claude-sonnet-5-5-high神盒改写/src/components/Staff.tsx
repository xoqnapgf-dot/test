// 右缘的水准尺：每一格是一章（间章是短刻度），当前位置有红色指针。
import { units } from "../content";

export function Staff({ active }: { active: string }) {
  return (
    <div
      aria-hidden="true"
      className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 flex-col justify-between h-[min(62vh,520px)] w-6 z-20"
    >
      {units.map((u) => {
        const on = active === `u-${u.id}`;
        return (
          <button
            key={u.id}
            tabIndex={-1}
            onClick={() => document.getElementById(`u-${u.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="relative flex items-center justify-end h-0 group"
          >
            <span
              className={`block transition-all ${
                on ? "bg-red w-6 h-[2px]" : u.kind === "int" ? "bg-ink/35 w-2 h-px" : "bg-ink/55 w-3.5 h-px group-hover:w-5"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

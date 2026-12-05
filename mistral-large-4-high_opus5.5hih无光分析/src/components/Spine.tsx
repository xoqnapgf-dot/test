import { SECTIONS } from "@/sections";
import { cn } from "@/utils/cn";

/**
 * 书脊 —— on very wide screens the right margin becomes the spine of the book:
 * the current chapter written vertically, with the seven chapters as ticks.
 */
export default function Spine({ active }: { active: string }) {
  const idx = Math.max(0, SECTIONS.findIndex((s) => s.id === active));
  const cur = SECTIONS[idx];
  return (
    <aside className="sticky top-24 hidden w-[96px] shrink-0 self-start 2xl:block" aria-hidden>
      <div className="flex h-[calc(100vh-9rem)] max-h-[720px] flex-col items-center">
        <p className="font-brush text-[64px] leading-none text-ink/80 transition-all duration-500" key={cur.id}>
          {cur.num}
        </p>
        <p className="v-text mt-6 text-[14px] text-ink-dim">{cur.label}</p>
        <div className="relative mt-auto flex flex-col items-center gap-3 pt-8">
          <span className="absolute bottom-0 top-8 w-px bg-line" />
          {SECTIONS.map((s, i) => (
            <span
              key={s.id}
              className={cn(
                "relative block rounded-full transition-all duration-500",
                i === idx ? "h-2.5 w-2.5 bg-blood" : i < idx ? "h-1.5 w-1.5 bg-ink-faint" : "h-1.5 w-1.5 border border-ink-faint/60 bg-bg",
              )}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}

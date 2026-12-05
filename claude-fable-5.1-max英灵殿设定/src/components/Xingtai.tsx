import { forms, type Form } from "@/content/forms";
import { useActive } from "@/hooks/useActive";
import { KV, Notch, Section, SectionHeader, Slip } from "./Primitives";
import { cn } from "@/utils/cn";

function jumpForm(id: string) {
  const el = document.getElementById(`form-${id}`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Switcher({ active, className }: { active: string; className?: string }) {
  return (
    <div className={cn("flex items-stretch justify-between gap-1", className)} role="tablist" aria-label="形态">
      {forms.map((f) => {
        const on = f.id === active;
        return (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => jumpForm(f.id)}
            className={cn(
              "group flex flex-1 flex-col items-center gap-0.5 border-b-2 px-0.5 py-2 transition-colors",
              on ? "border-current" : "border-transparent text-ink-3 hover:text-ink"
            )}
            style={on ? { color: f.accent === "#E9C98A" ? "#8a6a2a" : f.accent } : undefined}
          >
            <span className="display text-[1.5rem] leading-none sm:text-[1.7rem]">{f.char}</span>
            <span className="text-[0.78rem] tracking-[0.1em]">{f.name}</span>
          </button>
        );
      })}
    </div>
  );
}

function Palette({ f }: { f: Form }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
      {f.palette.map((s) => (
        <li key={s.name} className="flex items-center gap-2 text-[0.82rem] text-ink-2">
          <span className="inline-block h-4 w-4 border border-ink/30" style={{ background: s.hex }} aria-hidden />
          {s.name}
        </li>
      ))}
    </ul>
  );
}

function FormImage({ f, className }: { f: Form; className?: string }) {
  return (
    <img
      src={f.image}
      alt={f.imageAlt}
      width={832}
      height={1248}
      loading="lazy"
      decoding="async"
      className={cn("h-full w-full object-cover", className)}
    />
  );
}

function FormBlock({ f, index }: { f: Form; index: number }) {
  const dark = f.id === "cun";
  return (
    <article
      id={`form-${f.id}`}
      data-form={f.id}
      className={cn(
        "scroll-mt-[4.5rem] border-t border-ink/30 pt-10 pb-14 xl:scroll-mt-6",
        dark && "paper-dark -mx-5 px-5 sm:-mx-8 sm:px-8 md:-mx-12 md:px-12 border-t-0 mt-6"
      )}
    >
      <header className="flex items-end gap-5">
        <span
          className="display text-[4.6rem] leading-[0.9] sm:text-[5.6rem]"
          style={{ color: dark ? "#E9C98A" : f.accent }}
          aria-hidden
        >
          {f.char}
        </span>
        <div className="pb-2">
          <div className={cn("text-[0.78rem] tracking-[0.35em]", dark ? "text-[#bfb6a6]" : "text-ink-3")}>其{["一", "二", "三", "四", "五", "六", "七"][index]}</div>
          <h3 className={cn("display m-0 mt-1 text-[2rem] leading-none sm:text-[2.4rem]", dark && "text-[#f0e9d8]")}>{f.name}</h3>
        </div>
      </header>
      <p className={cn("mt-4 max-w-[36rem] text-[1.02rem] leading-relaxed", dark ? "text-[#d8d0bf]" : "text-ink-2")}>{f.sub}</p>

      <div className="mt-6 grid grid-cols-1 gap-8 xl:hidden">
        <div className="relative mx-auto w-full max-w-[26rem] overflow-hidden border border-ink/30 bg-paper-2" style={{ aspectRatio: "2 / 3" }}>
          <FormImage f={f} className="absolute inset-0" />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <div className="border-l-2 pl-4" style={{ borderColor: dark ? "#E9C98A" : f.accent }}>
            <span className={cn("mr-3 text-[0.8rem] tracking-[0.3em]", dark ? "text-[#bfb6a6]" : "text-ink-3")}>触</span>
            <span className={cn(dark && "text-[#e4dccb]")}>{f.trigger}</span>
          </div>

          <div className="mt-6">
            <Palette f={f} />
          </div>

          <h4 className={cn("display mt-8 mb-3 text-[1.1rem] tracking-[0.3em]", dark ? "text-[#bfb6a6]" : "text-ink-3")}>相</h4>
          <KV
            items={f.appearance}
            className={cn(dark && "divide-[#e4dccb]/15 border-[#e4dccb]/30")}
            kClass={cn(dark && "text-[#f0e9d8]")}
          />

          <h4 className={cn("display mt-8 mb-3 text-[1.1rem] tracking-[0.3em]", dark ? "text-[#bfb6a6]" : "text-ink-3")}>法</h4>
          <ul className="m-0 list-none space-y-2.5 p-0">
            {f.mechanics.map((m) => (
              <li key={m.slice(0, 16)} className="flex gap-3">
                <Notch className={cn("mt-[0.55em]", dark ? "text-[#E9C98A]" : "text-zhu")} />
                <span className="text-[0.98rem] leading-[1.85]">{m}</span>
              </li>
            ))}
          </ul>

          {f.cost && (
            <div className={cn("mt-6 border px-4 py-3", dark ? "border-[#E9C98A]/50" : "border-zhu/50")}>
              <span className={cn("mr-3 text-[0.8rem] tracking-[0.3em]", dark ? "text-[#E9C98A]" : "text-zhu")}>价</span>
              <span className="text-[0.96rem] leading-relaxed">{f.cost}</span>
            </div>
          )}

          <p className={cn("mt-6 text-[0.95rem] leading-relaxed", dark ? "text-[#bfb6a6]" : "text-ink-3")}>
            <span className="mr-3 tracking-[0.3em]">意</span>
            {f.intent}
          </p>
        </div>

        {f.quote && (
          <div className="hidden lg:block lg:pt-2">
            <Slip vertical tone={f.id === "yu" ? "zhu" : "ink"} className="max-h-[22rem]">
              {f.quote}
            </Slip>
          </div>
        )}
        {f.quote && (
          <div className="lg:hidden">
            <Slip tone={f.id === "yu" ? "zhu" : "ink"} className="max-w-[26rem]">
              {f.quote}
            </Slip>
          </div>
        )}
      </div>
    </article>
  );
}

export function Xingtai() {
  const activeRaw = useActive("[data-form]", 0.42);
  const active = forms.some((f) => f.id === activeRaw) ? activeRaw : forms[0].id;
  const current = forms.find((f) => f.id === active) ?? forms[0];

  return (
    <Section id="xingtai">
      <SectionHeader num="卷五" title="形态" note="七个样子。不是等级，是他此刻愿意付什么。白身是常态，别的都要付：痛、账、记忆、一根指头，或者回不来。" />

      {/* 窄屏：顶部吸附的形态条 */}
      <div className="sticky top-0 z-30 -mx-5 border-b border-ink/25 bg-paper/95 px-3 backdrop-blur sm:-mx-8 sm:px-6 md:-mx-12 md:px-10 xl:hidden">
        <Switcher active={active} />
      </div>

      <div className="xl:grid xl:grid-cols-[21rem_1fr] xl:gap-14 2xl:grid-cols-[24rem_1fr]">
        {/* 宽屏：左侧吸附的图版 */}
        <aside className="hidden self-start xl:sticky xl:top-5 xl:block">
          <Switcher active={active} />
          <div className="fade-stack relative mt-4 overflow-hidden border border-ink/30 bg-paper-2" style={{ aspectRatio: "2 / 3" }}>
            {forms.map((f) => (
              <div key={f.id} className="absolute inset-0" style={{ opacity: f.id === active ? 1 : 0 }} aria-hidden={f.id !== active}>
                <FormImage f={f} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="display text-[2rem] leading-none" style={{ color: current.id === "cun" ? "#8a6a2a" : current.accent }}>
              {current.char}
            </span>
            <span className="display text-[1.2rem]">{current.name}</span>
            <span className="ml-auto text-[0.78rem] tracking-[0.2em] text-ink-3">其{["一", "二", "三", "四", "五", "六", "七"][forms.indexOf(current)]}</span>
          </div>
          <div className="mt-3">
            <Palette f={current} />
          </div>
        </aside>

        <div className="min-w-0">
          {forms.map((f, i) => (
            <FormBlock key={f.id} f={f} index={i} />
          ))}
        </div>
      </div>
    </Section>
  );
}

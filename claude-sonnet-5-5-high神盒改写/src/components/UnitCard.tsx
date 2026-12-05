import type { Unit } from "../content/types";
import { unitNo, unitName, tagLabel } from "../content";
import { scenes } from "../content/scenes";
import { links } from "../content/links";
import { oneLine, extraScenes } from "../content/addendum";

function Box({ label, children, tone = "ink" }: { label: string; children: React.ReactNode; tone?: "ink" | "red" | "tide" }) {
  const c = tone === "red" ? "text-red" : tone === "tide" ? "text-tide" : "text-mute";
  return (
    <div className="border-t border-rule pt-3">
      <p className={`text-[0.72rem] tracking-[0.18em] font-medium mb-1.5 ${c}`}>{label}</p>
      <p className="text-[0.98rem] leading-[1.85] text-ink/90">{children}</p>
    </div>
  );
}

export function UnitCard({ u }: { u: Unit }) {
  const sc = [...(scenes[u.id] ?? []), ...(extraScenes[u.id] ? ["—"] : []), ...(extraScenes[u.id] ?? [])];
  const lk = links[u.id];
  const isInt = u.kind === "int";
  return (
    <article
      id={`u-${u.id}`}
      data-track={`u-${u.id}`}
      className="unit-card scroll-mt-20 py-14 border-t border-ink/80 xl:grid xl:grid-cols-[minmax(0,44rem)_13rem] xl:gap-x-10"
    >
      <header className="xl:col-span-2 mb-7">
        <div className="flex items-baseline gap-4">
          <span className="font-mono text-[2.6rem] leading-none text-tide tabular-nums">{u.id}</span>
          <div className="min-w-0">
            <p className="text-xs tracking-[0.2em] text-mute">{unitNo(u)}{isInt ? " · 家这一端" : ""}</p>
            <h3 className="text-[1.7rem] sm:text-[2rem] leading-tight font-bold text-ink mt-0.5 break-words">{unitName(u)}</h3>
          </div>
        </div>
        <p className="mt-3 text-[1.02rem] text-ink/80 leading-relaxed">{oneLine[u.id]}</p>
        <p className="mt-2 text-[0.82rem] text-mute leading-relaxed">
          <span className="text-ink/70">对应原文</span> · {u.orig}
        </p>
      </header>

      <div className="min-w-0 xl:col-start-1">
        <blockquote className="border-l-2 border-ink/70 pl-4 mb-6">
          <p className="text-[0.68rem] tracking-[0.2em] text-mute mb-1">原文</p>
          <p className="text-[0.98rem] leading-[1.85] text-ink/80">「{u.epigraph}」</p>
        </blockquote>

        <p className="text-[1.15rem] leading-[1.8] font-semibold text-ink mb-5">{u.theme}</p>

        <div className="space-y-4 text-[1.04rem] leading-[2] text-ink">
          {u.beats.map((b, i) => (
            <p key={i}>{b}</p>
          ))}
        </div>

        {sc.length > 0 && (
          <figure className="mt-8 bg-paper2 px-5 py-4 rounded-[3px] border border-rule/70">
            <figcaption className="text-[0.68rem] tracking-[0.2em] text-mute mb-2">场面速写 · 这一章的手感</figcaption>
            <div className="font-hand text-[1.05rem] leading-[1.95] text-ink space-y-0.5">
              {sc.map((l, i) => (
                <p key={i}>{l}</p>
              ))}
            </div>
          </figure>
        )}

        <div className="mt-8 grid sm:grid-cols-2 gap-x-8 gap-y-5">
          <Box label="设定如何推动剧情" tone="tide">{u.lever}</Box>
          <Box label="人物转折" tone="red">{u.turn}</Box>
          <Box label="钩子 · 爽点">{u.hook}</Box>
          <Box label="保留与改动">{u.note}</Box>
        </div>

        {lk && (
          <div className="mt-6 grid sm:grid-cols-2 gap-x-8 gap-y-3 text-[0.88rem] leading-[1.8] text-mute">
            <p><span className="font-mono text-tide mr-1.5">↑ 上承</span>{lk.up}</p>
            <p><span className="font-mono text-tide mr-1.5">↓ 下启</span>{lk.down}</p>
          </div>
        )}
      </div>

      <aside className="xl:col-start-2 xl:row-start-2 mt-8 xl:mt-0">
        <div className="xl:sticky xl:top-24 space-y-5">
          <div className="margin-note">
            <p className="text-[0.66rem] tracking-[0.2em] text-red/80 mb-1">父亲的批注</p>
            <p className="font-hand text-[1.02rem] leading-[1.7] text-red">{u.margin}</p>
          </div>
          <dl className="text-[0.8rem] text-mute space-y-1.5 border-t border-rule pt-3">
            <div className="flex justify-between gap-3"><dt>石埠外日</dt><dd className="font-mono text-ink">{u.day}</dd></div>
            <div className="flex justify-between gap-3"><dt>张力</dt>
              <dd className="flex items-center gap-2">
                <span className="inline-block h-1.5 bg-ink/75" style={{ width: `${u.tension * 6}px` }} />
                <span className="font-mono text-ink">{u.tension}</span>
              </dd>
            </div>
            {u.toll && <div className="flex justify-between gap-3"><dt>付出</dt><dd className="text-red font-medium">{u.toll}</dd></div>}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {u.tags.map((t) => (
                <span key={t} className="border border-rule px-1.5 py-0.5 text-[0.7rem] text-mute rounded-[2px]">{tagLabel[t]}</span>
              ))}
            </div>
          </dl>
        </div>
      </aside>
    </article>
  );
}

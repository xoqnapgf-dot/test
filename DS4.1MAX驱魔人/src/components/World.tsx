import { useState } from "react";
import { worldFactions, celestialRanks, keyObjects, visualPrinciples } from "@/data/content";
import { Reveal, SectionHeader } from "./ui";
import { cn } from "@/utils/cn";

type Tab = "factions" | "hierarchy" | "objects" | "visuals";

const tabs: { id: Tab; label: string; en: string }[] = [
  { id: "factions", label: "四方阵营", en: "FACTIONS" },
  { id: "hierarchy", label: "天使九等", en: "HIERARCHY" },
  { id: "objects", label: "关键物件", en: "OBJECTS" },
  { id: "visuals", label: "视觉圣经", en: "VISUAL BIBLE" },
];

const visualImages: Record<string, string> = {
  "01": "images/cemetery-night.jpg",
  "02": "images/hero-church.jpg",
  "03": "images/mirror-witch.jpg",
  "04": "images/heaven-throne.jpg",
  "05": "images/belial-nyc.jpg",
  "06": "images/east-river-duel.jpg",
};

export function World() {
  const [tab, setTab] = useState<Tab>("factions");

  return (
    <section id="world" className="section section-alt">
      <div className="shell">
        <Reveal>
          <SectionHeader
            index="03"
            kicker="THE COSMOLOGY / 世界观"
            title={
              <>
                <span className="line">神学不是背景，</span>
                <span className="line">它是最贵的<em>美术部门。</em></span>
              </>
            }
            lead={
              <>
                <p>
                  从晨星路西法到力量等级，从倒十字到“中立者”的腰侧 N 字印记，原著有一套足够支撑两季的宇宙论。
                  改编的第一原则：<strong className="font-medium text-[var(--bone)]">先让规则可被拍摄，再让规则产生情感。</strong>
                </p>
                <p className="mt-3">
                  所有神学设计都经过顾问审阅；视觉方向拒绝“发光皮肤 + 塑料翅膀”的游戏化捷径。
                </p>
              </>
            }
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="grid gap-6 border-y border-[var(--line)] py-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
            <p className="world-quote">
              <span className="q">“</span>
              天雷在国境之南轰起天使的羽翼，
              堕落的族类在末日后渐次苏醒；
              <br />
              噬日的暗月选中神祗嫡裔的灵魂，
              启示的齿轮在悬剑中随念滚动。
              <br />
              <span className="q">”</span>
            </p>
            <div className="border-l border-[var(--red)] pl-4">
              <div className="mono text-[var(--muted)]">原著中的两句“启示”</div>
              <p className="mt-2 text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                这不是装饰性的诗。它对应红月、日食、西锁岛幻象、吴笛的梦与路西法的苏醒。
                剧中将以五种不同的影像介质重复出现，直到观众能背下来。
              </p>
              <div className="mono mt-3 text-[var(--red)]">宸彬《留美怪谈之驱魔人手记Ⅰ》第9章</div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={90}>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className={cn("pill", tab === t.id && "active")}
                onClick={() => setTab(t.id)}
              >
                {t.label} <span className="ml-1 opacity-50">{t.en}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-7">
          {tab === "factions" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
              {worldFactions.map((f, i) => (
                <Reveal key={f.camp} delay={i * 45}>
                  <article className={`faction-card ${f.camp} h-full bg-white/[0.012] px-5 pb-6`}>
                    <div className="mono text-[var(--muted)]">{f.en}</div>
                    <h3 className="mt-3 font-serif text-[1.55rem] font-semibold tracking-[-0.03em]">{f.title}</h3>
                    <p className="mt-1 text-[12px] text-[var(--gilt)]">{f.subtitle}</p>
                    <p className="mt-4 text-[11px] leading-[2] text-[var(--bone-dim)]">{f.body}</p>
                    <div className="mt-5 border-t border-[var(--line-soft)] pt-3">
                      <div className="mono mb-1 text-[var(--muted)]">MEMBERS</div>
                      <p className="text-[10px] leading-[1.8] text-[var(--bone-dim)]">{f.members}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}

          {tab === "hierarchy" && (
            <div aria-live="polite">
              <div className="mb-5 flex flex-wrap gap-3">
                {["上级 · 炽/智/座", "中级 · 主/力/能", "下级 · 权/大/天使"].map((tier) => (
                  <span className="tag tag-gold" key={tier}>{tier}</span>
                ))}
                <span className="tag">剧集设定：三级九等</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {celestialRanks.map((rank, i) => (
                  <Reveal key={rank.en} delay={i * 30}>
                    <article className="celestial-card h-full">
                      <div className="flex items-start justify-between">
                        <div className="rank">{String(i + 1).padStart(2, "0")}</div>
                        <span className="tag">{rank.tier}</span>
                      </div>
                      <h3 className="mt-4 font-serif text-[18px] font-medium text-[var(--bone)]">{rank.name}</h3>
                      <div className="latin text-[13px] italic text-[var(--gilt)]">{rank.en}</div>
                      <p className="mt-3 text-[11px] leading-[1.9] text-[var(--bone-dim)]">{rank.note}</p>
                    </article>
                  </Reveal>
                ))}
              </div>
              <div className="mt-6 grid gap-4 border-t border-[var(--line)] pt-6 md:grid-cols-3">
                <div>
                  <div className="mono text-[var(--red)]">POWER RULE 01</div>
                  <p className="mt-2 text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                    下级天使不会瞬移，会被人间武器伤害；中位及以上可凝炼真实形体。剧中的动作设计严格按等级分配。
                  </p>
                </div>
                <div>
                  <div className="mono text-[var(--red)]">POWER RULE 02</div>
                  <p className="mt-2 text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                    同等级相搏以灵魂之焰硬拼，是天使的傲骨；跨级或持特殊武器才进入肉搏。季终的身体战因此有明确的“犯规感”。
                  </p>
                </div>
                <div>
                  <div className="mono text-[var(--red)]">POWER RULE 03</div>
                  <p className="mt-2 text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                    脖颈是天使的力量枢纽；最高阶的力量不靠炫光，而靠“时间被放慢”这类对观看者生理的干预。
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === "objects" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
              {keyObjects.map((obj, i) => (
                <Reveal key={obj.name} delay={i * 35}>
                  <article className="card card-pad h-full">
                    <div className="mono text-[var(--red)]">OBJECT / {String(i + 1).padStart(2, "0")}</div>
                    <h3 className="mt-3 font-serif text-[17px] text-[var(--bone)]">{obj.name}</h3>
                    <p className="mt-1 text-[10px] text-[var(--gilt)]">{obj.use}</p>
                    <p className="mt-4 text-[11px] leading-[1.9] text-[var(--bone-dim)]">{obj.note}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          )}

          {tab === "visuals" && (
            <div className="grid gap-6 lg:grid-cols-2" aria-live="polite">
              {visualPrinciples.map((v, i) => (
                <Reveal key={v.n} delay={i * 40}>
                  <article className="card overflow-hidden">
                    <div className="image-duo aspect-[16/9]">
                      <img src={visualImages[v.n]} alt={`${v.title} 视觉概念`} loading="lazy" />
                      <span className="fig-label">CONCEPT PLATE / {v.n}</span>
                    </div>
                    <div className="p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="mono text-[var(--muted)]">{v.en}</div>
                          <h3 className="mt-2 font-serif text-[1.35rem] font-semibold tracking-[-0.02em]">{v.title}</h3>
                        </div>
                        <div className="flex gap-1 pt-1">
                          {v.palette.map((c) => (
                            <span key={c} className="h-4 w-4 border border-white/10" style={{ background: c }} title={c} />
                          ))}
                        </div>
                      </div>
                      <p className="mt-4 text-[11px] leading-[2] text-[var(--bone-dim)]">{v.body}</p>
                      <p className="mt-3 border-t border-[var(--line-soft)] pt-3 text-[10px] leading-[1.8] text-[var(--muted)]">{v.ref}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>

        <Reveal delay={80}>
          <div className="mt-8 border border-[var(--line)] bg-white/[0.012] p-5 sm:p-7">
            <div className="mono text-[var(--gilt)]">SHOW, THEN BELIEVE / 神性呈现规则</div>
            <div className="mt-4 grid gap-5 md:grid-cols-4">
              <p className="text-[11px] leading-[1.9] text-[var(--bone-dim)]"><strong className="font-medium text-[var(--bone)]">不直拍造物主。</strong>只拍受造物的反应：天使跪下的瞬间、光里没有影子、风突然停止。</p>
              <p className="text-[11px] leading-[1.9] text-[var(--bone-dim)]"><strong className="font-medium text-[var(--bone)]">恶魔没有角。</strong>彼列穿白色套装，没脏过手，礼貌到令人恐惧。真正的邪性来自权力被包装成体面。</p>
              <p className="text-[11px] leading-[1.9] text-[var(--bone-dim)]"><strong className="font-medium text-[var(--bone)]">天使的翅膀有气味。</strong>羽翼由实拍风洞、真实羽毛与数字延展合成；会沾血、会湿、会掉毛。</p>
              <p className="text-[11px] leading-[1.9] text-[var(--bone-dim)]"><strong className="font-medium text-[var(--bone)]">不用圣歌代表邪恶。</strong>路西法阵营的第一次出场用城市环境音与心跳；宗教音乐只属于真正被爱的时刻。</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

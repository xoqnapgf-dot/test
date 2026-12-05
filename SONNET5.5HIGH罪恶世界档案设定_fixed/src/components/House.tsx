import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HOUSE } from "../data/world";
import { HAND } from "../data/hand";
import { IMG } from "../assets";
import { useCtx } from "../ctx";
import { Develop, Item, Rise, SectionHead, Stamp, Tape } from "./ui";

const DEFAULT_ROOM: Record<string, string> = { b: "darkroom", "1": "baker", "2": "study", "3": "wall" };

function Plan() {
  const [fl, setFl] = useState("1");
  const [rid, setRid] = useState("baker");
  const [hv, setHv] = useState<string | null>(null);
  const floor = HOUSE.floors.find((f) => f.id === fl)!;
  const all = [...floor.rooms, ...(fl === "1" ? HOUSE.outdoors : [])];
  const cur = all.find((r) => r.id === rid) ?? floor.rooms[0];

  const pick = (id: string) => {
    setFl(id);
    setRid(DEFAULT_ROOM[id]);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="relative overflow-hidden rounded-sm border border-glass/25" style={{ background: "#0d2233" }}>
        {/* 蓝图网格 */}
        <svg viewBox="0 0 600 352" className="block w-full" role="img" aria-label={`龙环巷107号${floor.name}平面示意`}>
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0H0V20" fill="none" stroke="rgba(156,196,232,.1)" strokeWidth="1" />
            </pattern>
            <pattern id="stairs" width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M0 0H8" stroke="rgba(207,227,242,.55)" strokeWidth="1.2" />
            </pattern>
          </defs>
          <rect width="600" height="352" fill="url(#grid)" />
          <rect x="0" y="0" width="600" height="352" fill="none" stroke="rgba(156,196,232,.25)" />
          {/* 外墙 */}
          <motion.rect key={fl + "w"} x="58" y="38" width="344" height="264" fill="none" stroke="#cfe3f2" strokeWidth="5" strokeDasharray={fl === "b" ? "10 6" : undefined} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4 }} />
          <AnimatePresence mode="wait">
            <motion.g key={fl} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {floor.rooms.map((r, i) => {
                const on = rid === r.id;
                const h = hv === r.id;
                return (
                  <motion.g key={r.id} className="cursor-pointer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.07 }} onClick={() => setRid(r.id)} onMouseEnter={() => setHv(r.id)} onMouseLeave={() => setHv(null)}>
                    <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={on ? "rgba(230,169,87,.24)" : h ? "rgba(156,196,232,.16)" : "rgba(156,196,232,.05)"} stroke={on ? "#e6a957" : "#cfe3f2"} strokeWidth={on ? 3 : 2} style={{ transition: "fill .2s" }} />
                    {r.id === "stair" && <rect x={r.x + 8} y={r.y + 8} width={r.w - 16} height={r.h - 16} fill="url(#stairs)" opacity="0.8" />}
                    <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 5} textAnchor="middle" fontSize={r.w < 100 ? 12.5 : 15} fontWeight={900} fill={on ? "#ffd9a0" : "#e5f1fa"} letterSpacing="1.5" style={{ pointerEvents: "none" }}>
                      {r.name.length > 6 && r.w < 140 ? r.name.slice(0, 4) : r.name}
                    </text>
                  </motion.g>
                );
              })}
            </motion.g>
          </AnimatePresence>

          {/* 室外 */}
          {HOUSE.outdoors.map((o) => {
            const live = fl === "1";
            const on = rid === o.id && live;
            return (
              <g key={o.id} className={live ? "cursor-pointer" : ""} opacity={live ? 1 : 0.28} onClick={() => live && setRid(o.id)} onMouseEnter={() => live && setHv(o.id)} onMouseLeave={() => setHv(null)}>
                <rect x={o.x} y={o.y} width={o.w} height={o.h} fill={on ? "rgba(230,169,87,.22)" : "rgba(156,196,232,.04)"} stroke={on ? "#e6a957" : "#9cc4e8"} strokeWidth={on ? 3 : 1.6} strokeDasharray={o.id === "court" ? "6 5" : undefined} />
                {o.id === "court" && (
                  <g transform={`translate(${o.x + o.w / 2} ${o.y + o.h / 2 - 8})`}>
                    {[0, 1, 2, 3, 4, 5].map((k) => (
                      <circle key={k} cx={Math.cos((k * Math.PI) / 3) * 17} cy={Math.sin((k * Math.PI) / 3) * 17} r="15" fill="rgba(110,170,120,.28)" stroke="#8ec99a" strokeWidth="1.3" />
                    ))}
                    <circle r="4" fill="#8ec99a" />
                  </g>
                )}
                {o.id === "garage" && (
                  <g stroke="#9cc4e8" strokeWidth="1.5" fill="none">
                    <rect x={o.x + 14} y={o.y + 54} width="54" height="26" rx="8" />
                    <rect x={o.x + 82} y={o.y + 54} width="54" height="26" rx="8" strokeDasharray="4 3" />
                  </g>
                )}
                <text x={o.x + o.w / 2} y={o.y + (o.id === "court" ? o.h - 12 : 24)} textAnchor="middle" fontSize="13" fontWeight={900} fill={on ? "#ffd9a0" : "#cfe3f2"} letterSpacing="1.5" style={{ pointerEvents: "none" }}>
                  {o.name}
                </text>
              </g>
            );
          })}
          {/* 巷子 / 指北 / 图签 */}
          <rect x="0" y="308" width="600" height="44" fill="rgba(156,196,232,.08)" />
          <text x="210" y="334" textAnchor="middle" fontSize="11" fill="rgba(207,227,242,.6)" letterSpacing="10">龙 环 巷</text>
          <g transform="translate(566 40)" stroke="#cfe3f2" fill="none" strokeWidth="1.5">
            <circle r="13" />
            <path d="M0 -10 L4 6 L0 3 L-4 6Z" fill="#cfe3f2" />
            <text y="-18" textAnchor="middle" fontSize="10" fill="#cfe3f2" stroke="none">N</text>
          </g>
          <g transform="translate(414 314)">
            <rect width="176" height="30" fill="rgba(13,34,51,.9)" stroke="rgba(207,227,242,.5)" />
            <text x="8" y="13" fontSize="9.5" fill="#cfe3f2" stroke="none" letterSpacing="1">龙环巷107号 · 1937</text>
            <text x="8" y="25" fontSize="9" fill="rgba(207,227,242,.65)" stroke="none" letterSpacing="1">{floor.name} · 平面示意 · 非比例</text>
          </g>
        </svg>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {[...HOUSE.floors].reverse().map((f) => (
            <button key={f.id} onClick={() => pick(f.id)} className={`relative rounded-sm border px-4 py-2 text-left text-[13px] tracking-[0.12em] transition-colors ${fl === f.id ? "border-amber text-paper" : "border-paper/15 text-fog/70 hover:border-paper/40"}`}>
              {fl === f.id && <motion.span layoutId="floorbg" className="absolute inset-0 bg-amber/15" />}
              <span className="relative block font-black">{f.name}</span>
              <span className="typed relative block text-[10px] text-fog/60">{f.short}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={cur.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="paper flex-1 rounded-sm p-5">
            <div className="typed text-[10px] uppercase tracking-[0.3em] text-black/45">{floor.name}{cur.id === "court" || cur.id === "garage" ? " · 室外" : ""}</div>
            <h4 className="mt-1 text-[26px] font-black tracking-[0.1em] text-[#16181a]">{cur.name}</h4>
            <p className="mt-3 text-[15px] leading-[2] text-[#2a2e28]">{cur.desc}</p>
            {cur.id === "wall" && <div className="mt-4"><Stamp className="text-base">{HAND.stamp5}</Stamp></div>}
            {cur.id === "hall" && <div className="hand mt-3 -rotate-1 text-[22px] text-biro">{HAND.doorbell}</div>}
            {cur.id === "garage" && <div className="hand mt-3 -rotate-1 text-[22px] text-biro">{HAND.garageNote}</div>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function House() {
  const { open } = useCtx();
  return (
    <section id="house" className="relative mx-auto max-w-[1280px] px-5 py-24 md:px-8 md:py-32">
      <SectionHead no="05" en="107 longhuan lane" title="龙环巷107号" note={HAND.house} />

      {/* 外观 + 概况 */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,430px)_1fr] lg:gap-14">
        <Develop>
          <div className="relative mx-auto max-w-[430px]">
            <div className="polaroid rotate-[-1.2deg]">
              <Tape className="-top-3 left-8" rot={-6} />
              <Tape className="-top-3 right-8" rot={5} />
              <div className="photo aspect-[3/4]"><img src={IMG.house} alt="龙环巷107号外观" loading="lazy" /></div>
              <div className="px-1 pb-4 pt-3 text-center">
                <div className="text-[15px] font-black tracking-[0.3em] text-[#1b1d1a]">龙环巷 · 巷尾环心</div>
                <div className="typed mt-0.5 text-[10px] tracking-[0.2em] text-black/50">1937 · 三层砖木里弄洋楼 · 蓝调时刻</div>
              </div>
            </div>
            <div className="brass absolute -bottom-6 -right-3 w-[150px] rotate-2 px-3 pb-2.5 pt-2 text-center md:-right-8 md:w-[176px]">
              <span className="screw left-1.5 top-1.5" /><span className="screw right-1.5 top-1.5" />
              <div className="text-[10px] font-black tracking-[0.4em]">龙环巷</div>
              <div className="text-[24px] font-black tracking-[0.14em]">一〇七号</div>
            </div>
          </div>
        </Develop>

        <div>
          <Rise>
            <p className="text-[19px] leading-[1.9] tracking-[0.04em] text-paper md:text-[22px]">{HOUSE.lede}</p>
          </Rise>
          <dl className="mt-8 divide-y divide-paper/10 border-y border-paper/10">
            {HOUSE.facts.map((f) => (
              <Rise key={f.k} y={10}>
                <div className="grid grid-cols-[72px_1fr] gap-4 py-3 md:grid-cols-[92px_1fr]">
                  <dt className="text-[13px] font-black tracking-[0.2em] text-amber">{f.k}</dt>
                  <dd className="text-[14.5px] leading-[1.85] text-fog/90"><Item s={`[${f.tag}] ${f.v}`} /></dd>
                </div>
              </Rise>
            ))}
          </dl>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="mb-3 text-[15px] font-black tracking-[0.25em] text-paper">房子的历史</h4>
              <ul className="space-y-2.5 border-l border-paper/15 pl-5">
                {HOUSE.history.map((h) => <li key={h} className="relative text-[14px] leading-[1.85] text-fog/85 before:absolute before:-left-[25px] before:top-[0.7em] before:h-2 before:w-2 before:rounded-full before:bg-blood"><Item s={h} /></li>)}
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-[15px] font-black tracking-[0.25em] text-paper">龙环巷</h4>
              <ul className="space-y-2.5 border-l border-paper/15 pl-5">
                {HOUSE.lane.map((h) => <li key={h} className="relative text-[14px] leading-[1.85] text-fog/85 before:absolute before:-left-[25px] before:top-[0.7em] before:h-2 before:w-2 before:rounded-full before:bg-amber"><Item s={h} /></li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 法律壳 */}
      <Rise className="mt-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div>
            <div className="typed text-[11px] uppercase tracking-[0.34em] text-blood" style={{ filter: "brightness(1.4)" }}>reality check · 现实依据</div>
            <h3 className="mt-2 text-[28px] font-black leading-tight tracking-[0.06em] text-paper md:text-[40px]">{HOUSE.law.title}</h3>
            {HOUSE.law.paras.map((t) => <p key={t} className="mt-4 text-[15px] leading-[2] text-fog/90">{t}</p>)}
            <ul className="mt-5 space-y-3">
              {HOUSE.law.cover.map((t) => <li key={t} className="text-[14.5px] leading-[1.9] text-fog/90"><Item s={t} /></li>)}
            </ul>
            <div className="hand mt-5 -rotate-1 text-[24px] text-amber/90">{HAND.lawNote}</div>
          </div>
          {/* 营业执照 */}
          <div className="relative">
            <div className="paper relative rotate-[1.4deg] rounded-sm px-7 pb-8 pt-9" style={{ outline: "3px double rgba(176,42,33,.55)", outlineOffset: -10 }}>
              <div className="text-center">
                <div className="typed text-[10px] tracking-[0.4em] text-black/45">LICENSE · 个体工商户</div>
                <div className="mt-2 text-[26px] font-black tracking-[0.5em] text-blood">营业执照</div>
              </div>
              <dl className="mt-6 space-y-3 text-[14px] text-[#262a25]">
                <div><dt className="text-[11px] font-black tracking-[0.25em] text-black/50">名称</dt><dd className="mt-0.5 text-[16px] font-black leading-snug">{HOUSE.registered}</dd></div>
                <div><dt className="text-[11px] font-black tracking-[0.25em] text-black/50">经营范围</dt><dd className="mt-0.5 leading-[1.8]">信息咨询服务;文化创作与出版策划</dd></div>
                <div><dt className="text-[11px] font-black tracking-[0.25em] text-black/50">经营场所</dt><dd className="mt-0.5">渡州市城南老城区 龙环巷107号</dd></div>
              </dl>
              <div className="mt-6 flex items-end justify-between">
                <div className="typed text-[10px] leading-relaxed tracking-[0.2em] text-black/45">此处没有“侦探”二字。</div>
                <Stamp className="text-sm" ink rot={-10}>咨询</Stamp>
              </div>
            </div>
          </div>
        </div>
      </Rise>

      {/* 平面图 */}
      <div className="mt-28">
        <Rise>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="typed text-[11px] uppercase tracking-[0.34em] text-amber/80">floor plan · 点房间</div>
              <h3 className="mt-2 text-[28px] font-black tracking-[0.08em] text-paper md:text-[38px]">布局</h3>
            </div>
            <p className="max-w-[26em] text-[13px] leading-[1.9] text-fog/70">半地下室、一层、二层、阁楼,加上天井和后院车库。点任意房间,看里面放着什么、发生过什么。</p>
          </div>
        </Rise>
        <Plan />
      </div>

      {/* 室内 + 刘庆舒的车库 */}
      <div className="mt-28 grid gap-6 md:grid-cols-2">
        <Develop>
          <figure className="group relative overflow-hidden rounded-sm">
            <div className="photo aspect-[4/3]"><img src={IMG.office} alt="107号一层“贝克街”" loading="lazy" className="transition-transform duration-[1800ms] group-hover:scale-105" /></div>
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-5 pt-14">
              <div className="text-lg font-black tracking-[0.2em] text-paper">一层 · 贝克街</div>
              <div className="mt-1 text-[13px] leading-[1.8] text-fog/85">长桌给委托人坐;角落那张从段记搬来的小方桌,给三个人开会。</div>
            </figcaption>
          </figure>
        </Develop>
        <Develop delay={0.15}>
          <figure className="group relative overflow-hidden rounded-sm">
            <div className="photo aspect-[4/3]"><img src={IMG.garage} alt="后院车库" loading="lazy" className="transition-transform duration-[1800ms] group-hover:scale-105" /></div>
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-5 pt-14">
              <div className="text-lg font-black tracking-[0.2em] text-paper">后院车库</div>
              <div className="mt-1 text-[13px] leading-[1.8] text-fog/85">一辆黑色GL8(公务车);最里面,是刘庆舒那辆深灰色三菱EVO X。</div>
            </figcaption>
          </figure>
        </Develop>
      </div>

      <Rise className="mt-10">
        <div className="paper ledger-line relative rounded-sm px-6 py-7 md:px-10">
          <Tape className="-top-3 left-10" rot={-3} />
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="text-[19px] font-black tracking-[0.3em] text-[#16181a]">行车公约 · 罚单簿</div>
            <button onClick={() => open("liu")} className="text-[13px] font-bold tracking-[0.15em] text-blood underline decoration-dotted underline-offset-4 hover:text-[#7c1812]">翻开刘庆舒的档案 →</button>
          </div>
          <div className="mt-4 space-y-1">
            {[HAND.pact1, HAND.pact2, HAND.pact3].map((t, i) => (
              <div key={t} className="hand text-[24px] leading-[32px] text-biro md:text-[28px]" style={{ transform: `rotate(${i % 2 ? 0.6 : -0.5}deg)`, paddingLeft: i * 10 }}>{t}</div>
            ))}
          </div>
        </div>
      </Rise>

      {/* 规矩 / 业务 / 经费 */}
      <div className="mt-24">
        <Rise><h3 className="mb-8 text-[28px] font-black tracking-[0.08em] text-paper md:text-[36px]">107号的规矩</h3></Rise>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HOUSE.rules.map(([t, d], i) => (
            <Rise key={t} delay={(i % 3) * 0.08}>
              <div className="paper relative h-full rounded-[3px] px-5 pb-6 pt-7" style={{ transform: `rotate(${[-0.8, 0.6, -0.4, 0.7, -0.6, 0.5][i]}deg)` }}>
                <span className="typed absolute left-5 top-3 text-[11px] tracking-[0.3em] text-blood">NO.{String(i + 1).padStart(2, "0")}</span>
                <h4 className="mt-3 text-[19px] font-black leading-snug tracking-[0.06em] text-[#16181a]">{t}</h4>
                <p className="mt-2 text-[14px] leading-[1.9] text-[#3a3d36]">{d}</p>
                {i === 0 && <div className="hand absolute -bottom-3 right-3 rotate-[-4deg] text-[22px] text-blood">{HAND.houseRule}</div>}
              </div>
            </Rise>
          ))}
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <Rise>
            <h4 className="mb-4 text-[16px] font-black tracking-[0.3em] text-paper">业务</h4>
            <ul className="divide-y divide-paper/10 border-y border-paper/10">
              {HOUSE.services.map(([t, d]) => (
                <li key={t} className="grid grid-cols-[130px_1fr] gap-3 py-3 text-[14px] leading-[1.8]"><b className="text-amber">{t}</b><span className="text-fog/85">{d}</span></li>
              ))}
            </ul>
          </Rise>
          <Rise delay={0.1}>
            <h4 className="mb-4 text-[16px] font-black tracking-[0.3em] text-paper">经费</h4>
            <ul className="space-y-3 border-y border-paper/10 py-3">
              {HOUSE.money.map((m) => <li key={m} className="text-[14px] leading-[1.9] text-fog/85"><Item s={m} /></li>)}
            </ul>
          </Rise>
        </div>
      </div>
    </section>
  );
}

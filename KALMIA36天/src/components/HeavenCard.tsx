import { motion } from "framer-motion";
import { HEAVENS, REALMS, CN_NUM, heavenAnchor, type Heaven } from "../data/heavens";
import { CornerFrame, HeavenIcon, SealStamp, VText } from "./Ornaments";

/** 每一天独有的色相：欲界暖金渐变，色界随三方之炁，无色银青，四梵鎏金 */
function accentOf(h: Heaven): string {
  if (h.realm === "yujie") {
    return ["#e8b05c", "#e5c078", "#dfa763", "#e2985a", "#ecc684", "#e8935a"][h.id - 1];
  }
  if (h.realm === "sejie") {
    if (h.direction?.startsWith("东")) return ["#6cc0a8", "#7ccab5"][h.id % 2];
    if (h.direction?.startsWith("南")) return ["#e08862", "#e59a6e"][h.id % 2];
    return ["#d8cba8", "#cfc0a0"][h.id % 2];
  }
  if (h.realm === "wuse") return ["#5d7290", "#66799a", "#59708c", "#61759b"][h.id - 25];
  return ["#ecc06a", "#e6b558", "#f0ca7c", "#e8bd62"][h.id - 29];
}

const ease = [0.22, 1, 0.36, 1] as const;

export default function HeavenCard({ heaven }: { heaven: Heaven }) {
  const h = heaven;
  const realm = REALMS[h.realm];
  const light = !!realm.light;
  const accent = accentOf(h);
  const flip = h.id % 2 === 0;
  const ink = light ? "#2c313a" : "#efe3c2";
  const body = light ? "#474e5c" : "#c9bb98";
  const dim = light ? "#6d7688" : "#95866a";

  const meta: Array<[string, string]> = [];
  if (h.emperor) meta.push(["天帝", h.emperor]);
  if (h.taboo) meta.push(["帝讳", h.taboo]);
  if (h.qi) meta.push(["炁程", h.qi]);
  if (h.direction) meta.push(["所属", h.direction]);

  return (
    <section
      id={heavenAnchor(h.id)}
      className="relative scroll-mt-4 overflow-hidden"
      aria-label={`第${CN_NUM[h.id - 1]}重 ${h.name}`}
    >
      {/* 登天金线 · 走在名号柱与释文卷之间的留白中，绝不压字压框。
          xl 起容器右侧为天梯让出 13rem，故金线同步左移 (208-64)/2 = 4.5rem */}
      <div
        className="pointer-events-none absolute bottom-0 left-5 top-0 w-px md:left-1/2 xl:left-[calc(50%-4.5rem)]"
        style={{ background: `linear-gradient(180deg, transparent, ${accent}30 12%, ${accent}30 88%, transparent)` }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-5 top-1/2 h-2 w-2 -translate-x-1/2 rotate-45 md:left-1/2 xl:left-[calc(50%-4.5rem)]"
        style={{ background: `${accent}55`, boxShadow: `0 0 8px ${accent}44` }}
        aria-hidden
      />
      {/* 巨字残影 */}
      <div
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 select-none font-brush leading-none ${flip ? "left-[-4%]" : "right-[-4%]"}`}
        style={{ fontSize: "min(52vw, 26rem)", color: light ? "rgba(60,75,100,0.055)" : `${accent}0d` }}
        aria-hidden
      >
        {h.seal}
      </div>

      <div className="relative mx-auto flex min-h-[72svh] max-w-6xl items-center px-6 py-16 pl-12 md:min-h-[78svh] md:px-16 md:py-24 xl:pr-[13rem]">
        <div
          className={`flex w-full flex-col gap-8 md:gap-0 ${flip ? "md:flex-row-reverse" : "md:flex-row"} md:items-center`}
        >
          {/* 名号柱 */}
          <motion.div
            initial={{ opacity: 0, y: 44 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-12%" }}
            transition={{ duration: 0.85, ease }}
            className={`flex shrink-0 items-center gap-4 md:w-1/2 md:gap-6 ${flip ? "md:justify-start md:pl-14" : "md:justify-end md:pr-14"}`}
          >
            {/* 天序与朱印并列成一枚居中侧标；不再堆在名号上端 */}
            <div className="flex shrink-0 items-center gap-2.5 md:gap-3">
              <VText
                text={`第${CN_NUM[h.id - 1]}重`}
                gap="0.45em"
                className="font-serifcn text-xs md:text-sm"
                style={{ color: accent }}
              />
              <span className="h-8 w-px" style={{ background: `${accent}55` }} />
              <SealStamp char={h.seal} size={38} color={light ? "#41506b" : "#a5372b"} />
            </div>
            <h3
              className="font-brush transition-colors duration-500"
              style={{
                fontSize: "clamp(2.6rem, 7.5vw, 4.6rem)",
                color: ink,
                textShadow: light ? "0 1px 18px rgba(255,255,255,0.9)" : `0 0 34px ${accent}26`,
              }}
            >
              <VText text={h.name} gap="0.1em" />
            </h3>
          </motion.div>

          {/* 释文卷 */}
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-12%" }}
            transition={{ duration: 0.85, delay: 0.12, ease }}
            className={`group relative flex-1 ${flip ? "md:pr-14" : "md:pl-14"}`}
          >
            <div
              className="relative border p-6 backdrop-blur-[2px] transition-all duration-500 md:p-8"
              style={{
                borderColor: light ? "rgba(70,85,110,0.22)" : `${accent}2e`,
                background: light ? "rgba(255,255,255,0.4)" : "rgba(10,8,6,0.32)",
                boxShadow: light ? "0 8px 40px rgba(90,105,130,0.12)" : "0 8px 40px rgba(0,0,0,0.3)",
              }}
            >
              <CornerFrame color={accent} className="opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
              {/* 天象徽记 */}
              <div className="mb-4 flex items-center gap-3">
                <span
                  className="grid h-9 w-9 place-items-center rounded-full border transition-all duration-500 group-hover:rotate-[20deg]"
                  style={{ borderColor: `${accent}66`, color: accent, background: `${accent}12`, boxShadow: `0 0 14px ${accent}22` }}
                >
                  <HeavenIcon name={h.icon} size={16} />
                </span>
                <span className="text-[10px] tracking-[0.4em]" style={{ color: dim }}>
                  {realm.name} · {h.direction ?? realm.sub}
                </span>
              </div>

              {/* 拟赞 */}
              <p
                className="font-brush text-2xl leading-snug tracking-[0.14em] md:text-[1.75rem]"
                style={{ color: light ? "#33405c" : accent }}
              >
                「{h.praise}」
              </p>

              {/* 释义 */}
              <p className="mt-4 font-serifcn text-sm leading-loose tracking-wide md:text-[15px]" style={{ color: body }}>
                {h.desc}
              </p>

              {/* 天官志 */}
              {meta.length > 0 && (
                <dl
                  className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t pt-5"
                  style={{ borderColor: light ? "rgba(70,85,110,0.18)" : `${accent}22` }}
                >
                  {meta.map(([k, v]) => (
                    <div key={k} className="min-w-0">
                      <dt className="text-[9px] tracking-[0.4em]" style={{ color: dim }}>{k}</dt>
                      <dd className="mt-1 truncate font-serifcn text-[13px] tracking-wider" style={{ color: ink }} title={v}>
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export { accentOf };
export const ALL_CARDS = HEAVENS.filter((h) => h.id <= 32);
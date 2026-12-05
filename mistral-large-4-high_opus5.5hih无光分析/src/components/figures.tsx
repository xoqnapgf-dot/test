import { Reveal, Tag } from "./ui";
import { cn } from "@/utils/cn";

function FigureShell({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal className="my-10">
      <figure className="rounded-md border border-line bg-panel/70 p-5 md:p-7">
        <figcaption className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <span className="font-brush text-[22px] text-ink">{title}</span>
          <span className="font-mono text-[12px] tracking-wider text-ink-faint sm:text-right">{caption}</span>
        </figcaption>
        {children}
      </figure>
    </Reveal>
  );
}

/** 图一：血灵循环 —— 一个不可断的圆 */
export function CycleFigure() {
  const steps: { n: string; t: string; d: string; warn?: boolean }[] = [
    { n: "1", t: "生灵死亡", d: "生命精粹、情感烙印、人生记忆、部分容貌 —— 凝成「血灵」" },
    { n: "2", t: "血灵弥散", d: "非物质、非能量的信息载体，渗进土壤、水源与空气" },
    { n: "3", t: "无知无觉地纳入", d: "呼吸、饮水、进食 ——「食死」如呼吸，无法停止", warn: true },
    { n: "4", t: "进入活人体内", d: "普通人：噩梦、幻觉、被死者执念折磨，乃至「容貌窃取」" },
    { n: "5", t: "修炼者：完整重活", d: "每一次吐纳，都是身临其境地重活死者的一生，直到其死亡痛苦", warn: true },
  ];
  return (
    <FigureShell title="图二 · 血灵循环" caption="循环不可断">
      <ol className="relative">
        <span className="absolute bottom-4 left-[15px] top-4 w-px bg-line" aria-hidden />
        {steps.map((s, i) => (
          <li key={s.n} className="relative pb-6 pl-10 last:pb-0">
            <span
              className={cn(
                "absolute left-0 top-0 flex h-[31px] w-[31px] items-center justify-center rounded-full border font-mono text-[13px]",
                s.warn ? "border-blood/70 bg-blood/10 text-blood" : "border-line bg-panel-2 text-ink-dim",
              )}
            >
              {s.n}
            </span>
            <p className="pt-0.5 text-[16px] font-semibold text-ink">
              {s.t}
              {i < steps.length - 1 && <span className="ml-2 text-ink-faint">↓</span>}
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-ink-dim">{s.d}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 flex items-center gap-3 rounded-sm border border-blood/30 bg-blood/10 px-4 py-3 text-[14px] leading-relaxed text-ink/90">
        <span className="shrink-0 whitespace-nowrap font-brush text-[20px] text-blood">循环</span>
        回到 ① —— 死亡只是回到血灵里。活着，就是持续地「吃死人」；无人能幸免，也无人知情。
      </p>
    </FigureShell>
  );
}

/** 图二：两座地狱 */
export function TwoHells() {
  const hells = [
    {
      t: "普通人的地狱",
      s: "状态：受其害，不知其理",
      d: "对血灵的真相一无所知，痛苦来自无序、无意义之恶。麻木不是天生冷漠，而是一代代无法解释的苦难中演化出的精神防御——但麻木也不是全部，偶尔仍有烟火。",
    },
    {
      t: "修炼者的地狱",
      s: "状态：知其理，受其罪",
      d: "修炼即「开眼看世界真相」。第一次清晰看见血灵、领悟到每一次呼吸都在吞噬同类时，过往所有美好记忆会被「我的人生是靠吃掉死人换来的」瞬间污染。",
    },
  ];
  return (
    <FigureShell title="图三 · 此世的两座地狱" caption="睁眼与闭眼，皆是地狱">
      <div className="grid gap-4 md:grid-cols-2">
        {hells.map((h, i) => (
          <div
            key={h.t}
            className={cn(
              "rounded-sm border p-5 transition-colors duration-300 hover:border-blood/40",
              i === 0 ? "border-line bg-panel-2/60" : "border-blood/25 bg-blood/[0.06]",
            )}
          >
            <p className="font-brush text-[21px] text-ink">{h.t}</p>
            <p className="mt-2 font-mono text-[12px] tracking-wider text-blood">{h.s}</p>
            <p className="mt-3 text-[14px] leading-[1.9] text-ink-dim">{h.d}</p>
          </div>
        ))}
      </div>
    </FigureShell>
  );
}

/** 图三：两条歧路 */
export function ForkFigure() {
  const paths = [
    {
      name: "纳垢",
      tag: "顺应污秽",
      essence: "直接吞噬海量未净化血灵，任由无数死者的记忆人格在脑中冲撞、嘶吼。",
      result: "力量增长最快、肉身强大；精神彻底错乱，成为活着的「百鬼夜行」——沦为鬼魔的捷径。",
      accent: "border-blood/40 bg-blood/[0.07]",
      nameCls: "text-blood",
    },
    {
      name: "净明",
      tag: "逆世界法则而行 · 代价最残酷",
      essence: "完整体验死者一生后，用自己的意志净化、抚平其执念怨气，给予「安息」。",
      result: "被超度的灵魂留在心里，灵魂如一座干净有序的墓园；但越净化，离最初的「自我」越远。",
      accent: "border-line bg-panel-2/70",
      nameCls: "text-ink",
    },
  ];
  return (
    <FigureShell title="图四 · 修行歧路" caption="两条路都毁掉「最初的自我」">
      <div className="mb-5 flex items-center gap-3">
        <span className="rounded-sm border border-line bg-panel-2 px-4 py-2 text-[15px] font-semibold text-ink">
          踏入修炼
        </span>
        <svg width="46" height="24" viewBox="0 0 46 24" aria-hidden className="text-ink-faint">
          <path d="M2 12 H20 M20 12 C28 12 30 3 44 3 M20 12 C28 12 30 21 44 21" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <span className="font-mono text-[12px] text-ink-faint">世界的本质把人推向两极</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {paths.map((p) => (
          <div key={p.name} className={cn("rounded-sm border p-5 transition-colors duration-300 hover:border-blood/40", p.accent)}>
            <p className="flex items-baseline gap-3">
              <span className={cn("font-brush text-[24px]", p.nameCls)}>{p.name}</span>
              <span className="font-mono text-[12px] tracking-wider text-ink-faint">{p.tag}</span>
            </p>
            <p className="mt-3 text-[14px] leading-[1.9] text-ink-dim">
              <span className="text-ink/80">本质：</span>
              {p.essence}
            </p>
            <p className="mt-2 text-[14px] leading-[1.9] text-ink-dim">
              <span className="text-ink/80">后果：</span>
              {p.result}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-5 text-[14px] leading-relaxed text-ink-dim">
        境界名本身像一条下坡路：<span className="text-ink">破凡 → 引灵 → 塑体 → 滤尘 → 蓄灵</span>
        ——越往上修，越把「人」的东西滤掉。
      </p>
    </FigureShell>
  );
}

/** 图一：暗扣翻转 —— 同一句话，知道天尊暗设之前/之后 */
export function ReversalFigure() {
  const rows: { src: string; before: string; after: string; mine?: boolean }[] = [
    { src: "无仙无神无轮回", before: "世界的真相、核心法则", after: "囚徒对牢房的描述——这里死了就是死了，外面的灵魂源源不绝送来" },
    { src: "天尊拘禁了这里的人", before: "众人自我安慰的说辞（小七后来也这么认为）", after: "被磨灭的记忆残渣：天尊镇压恶鬼、磨去记忆、聚于此界——是真的" },
    { src: "永昼之地", before: "精神废墟上的破碎幻影", after: "狱外：外界是理想乡、完美的凡间", mine: true },
    { src: "翻过了北岭就到家", before: "众生唯一的精神麻醉剂、最大的谎言", after: "谎言仍是谎言——北岭后面不是家；但「家」这个念头本身，或许来自磨灭之前", mine: true },
    { src: "战天", before: "英雄迟暮的悲壮一搏", after: "越狱：打那个聚鬼成界、定下章程的人", mine: true },
  ];
  return (
    <FigureShell title="图一 · 暗扣翻转" caption="同一句话，两种读法">
      <div className="mb-4 hidden grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.25fr)] gap-4 border-b border-line pb-3 font-mono text-[12px] tracking-wider text-ink-faint md:grid">
        <span>此世流传</span>
        <span>表面读法</span>
        <span className="text-blood">知道天尊暗设之后</span>
      </div>
      <ul className="space-y-3 md:space-y-0">
        {rows.map((r) => (
          <li
            key={r.src}
            className="group grid gap-2 rounded-sm border border-line bg-panel-2/40 p-4 transition-colors duration-300 hover:border-blood/35 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1.25fr)] md:gap-4 md:rounded-none md:border-x-0 md:border-t-0 md:bg-transparent md:px-0 md:py-4"
          >
            <p className="text-[16px] font-semibold text-ink">
              <span className="text-blood">「</span>
              {r.src}
              <span className="text-blood">」</span>
            </p>
            <p className="text-[14px] leading-[1.85] text-ink-dim">
              <span className="mr-2 font-mono text-[12px] text-ink-faint md:hidden">表面</span>
              {r.before}
            </p>
            <p className="text-[14px] leading-[1.85] text-ink/90">
              <span className="mr-2 font-mono text-[12px] text-blood md:hidden">暗扣</span>
              <span className="mr-1.5 text-blood/80 transition-transform duration-300 md:inline-block md:group-hover:translate-x-0.5">→</span>
              {r.after}
              {r.mine && <Tag>我的解读</Tag>}
            </p>
          </li>
        ))}
      </ul>
    </FigureShell>
  );
}

/** 图五：谁在对付章程 —— 从旁观到打章程 */
export function SpectrumFigure() {
  const zones: { k: string; t: string; people: { n: string; d: string }[]; hot?: boolean }[] = [
    {
      k: "看透 · 不动",
      t: "站在章程旁边看",
      people: [
        { n: "鬼仙二老", d: "「善恶有报才是违背天理」——顺应即随心所欲" },
        { n: "鬼尊无相", d: "冷眼看纪元更迭，碍事的顺手抹除" },
      ],
    },
    {
      k: "章程底下 · 修补",
      t: "对付章程底下的东西",
      people: [
        { n: "鬼圣净灵", d: "杀行为上的恶人" },
        { n: "鬼佛尸陀", d: "吞尽尸体血灵，压制血厄，终把自己炼化" },
        { n: "穆小七", d: "造「善恶有报」系统——两版都失败" },
      ],
    },
    {
      k: "打章程",
      t: "打到定章程的头上去",
      people: [{ n: "鬼帝帝君", d: "掀翻地府后率众战天" }],
      hot: true,
    },
  ];
  return (
    <FigureShell title="图五 · 谁在对付「章程」" caption="离定章程的越来越近 →">
      <div className="relative grid gap-3 md:grid-cols-[1fr_1.25fr_1fr]">
        {zones.map((z, i) => (
          <div
            key={z.k}
            className={cn(
              "relative rounded-sm border p-4 transition-colors duration-300",
              z.hot ? "border-blood/50 bg-blood/[0.08] hover:border-blood/80" : "border-line bg-panel-2/50 hover:border-ink-faint/50",
            )}
          >
            <p className={cn("font-brush text-[21px]", z.hot ? "text-blood" : "text-ink")}>{z.k}</p>
            <p className="mt-1 font-mono text-[12px] tracking-wider text-ink-faint">{z.t}</p>
            <ul className="mt-3 space-y-2.5">
              {z.people.map((p) => (
                <li key={p.n} className="text-[14px] leading-[1.75]">
                  <span className="font-semibold text-ink">{p.n}</span>
                  <span className="block text-[13.5px] text-ink-dim">{p.d}</span>
                </li>
              ))}
            </ul>
            {i < zones.length - 1 && (
              <span className="absolute -bottom-[13px] left-1/2 z-10 -translate-x-1/2 text-[14px] text-ink-faint md:-right-[11px] md:bottom-auto md:left-auto md:top-1/2 md:-translate-y-1/2 md:translate-x-0" aria-hidden>
                <span className="md:hidden">↓</span>
                <span className="hidden md:inline">→</span>
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-sm border border-dashed border-ink-faint/40 px-4 py-3">
        <span className="font-brush text-[20px] text-ink-faint">天</span>
        <p className="text-[13.5px] leading-relaxed text-ink-dim">
          定章程的：「也许是一尊什么神，也许是一套什么理，也许上去了才发现什么都没有」——在暗设定里，是那位天尊。
          <Tag>我的解读</Tag>
        </p>
      </div>
    </FigureShell>
  );
}

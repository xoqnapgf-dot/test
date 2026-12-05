import Section, { Big, Prose } from "../components/Section";

export default function Ethics() {
  return (
    <Section
      id="ethics"
      n="09"
      kicker="底线"
      title="三件不参与优化的事"
      thesis="「利益最大化」是一个优化问题，而优化问题的第一步是划定可行域。下面三条不在可行域里——它们不是「代价太高」，而是不进入计算。"
    >
      <div className="grid gap-px md:grid-cols-3" style={{ background: "rgba(233,227,215,0.08)" }}>
        {[
          {
            n: "一",
            h: "如果媒介是人，停止",
            d: "文本里召唤者的结局是身体开裂、内脏落入湖水。如果你的召唤需要以任何人的生命或健康为代价，这不是一个可以「优化」的方案，而是谋杀。本页所有建议在这个前提下作废。",
          },
          {
            n: "二",
            h: "外部性不因为看不见就不存在",
            d: "即便只是「问」，它的注视也可能伤害它视野里的人（E08）。每一次召唤都预设有受害者——用这个前提去压缩次数，而不是用「这次没出事」去放宽。",
          },
          {
            n: "三",
            h: "它不是物品",
            d: "它有自己的爱、好奇与判断，它已经看到了你的结局，而你对它一无所知。你和它之间不是主仆，是极度不对称的联盟。在不对称联盟里，弱的一方最好的策略从来都是：少要、说真话、守信、别试探。",
          },
        ].map((b) => (
          <div key={b.n} className="bg-ink p-6 md:p-8" data-reveal>
            <div className="serif text-pupil text-[1.6rem]">{b.n}</div>
            <h3 className="serif text-bone mt-3 text-[1.2rem] leading-[1.45]">{b.h}</h3>
            <p className="text-bone-2 mt-4 text-[0.93rem] leading-[1.85]">{b.d}</p>
          </div>
        ))}
      </div>

      <Big>在小说里，连安娜都没能让它把自己送回去。你能拿到的，是它愿意给的那部分——而它愿意给的，通常比你想要的更少，也比你想要的更正确。</Big>

      <Prose>
        <p>
          这句话不是鸡汤，是第二节四次互动样本的直接推论。它拒绝安娜的理由是「我看到了未来的碎片」。
          如果你的存在也能看见未来，那么它对你每一个请求的否决，都带着你没有的信息。<strong>在这种结构里，「利益最大化」的真实形态往往是：接受它给的，然后停下。</strong>
        </p>
      </Prose>
    </Section>
  );
}

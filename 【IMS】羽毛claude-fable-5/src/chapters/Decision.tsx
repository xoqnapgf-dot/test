import { SectionHeading, SubHead, Box, P, Quote, DocEnd, Elide, Table } from "../components/ui";
import { DOC_META as D } from "../data/chapters";

const RISK = [
  { c: "R0", n: "常规", en: "ROUTINE", d: "未识别出超出普通环境的额外危险。" },
  { c: "R1", n: "注意", en: "CAUTION", d: "影响轻微、短时，或可通过简单条件避免。" },
  { c: "R2", n: "限制", en: "RESTRICTED", d: "可能造成明显伤害，但作用范围与触发条件可界定。" },
  { c: "R3", n: "紧急", en: "URGENT", d: "已经或即将造成严重人身伤害，影响仍限于具体场所或局地。" },
];

export default function Decision() {
  return (
    <div>
      <SectionHeading index="08" title="当前局限、风险判断与后续决定" en="LIMITS, RISK & DECISIONS" access="L2" />

      <SubHead code="08.1" title="当前局限" />
      <Table
        head={["问题", "当前状态", "说明"]}
        rows={[
          ["反应机制", <span className="mono">未取得</span>, "无任何现有物理模型可描述「以光线缺失区域为反应对象」的过程。"],
          ["作用范围上限", <span className="mono">≈ 200 m（事故外推）</span>, "唯一数据来自 1963 年事件；受控测量提案被否决（§05.4）。"],
          ["认知影响成因", <span className="mono">待复核</span>, "单站点、小样本；2015 年起无新数据来源。"],
          ["原生物体", <span className="mono">未取得</span>, "跨区域检索无同类样本。本记录不推测其存在与否。"],
          ["材料学归属", <span className="mono">已确认（无归属）</span>, "LLNL 1982：不属于任何已知生物纲目；两次复核一致。"],
        ]}
      />

      <SubHead code="08.2" title="风险判断" />
      <P>
        风险按当前可接触条件下的现实后果与暴露可能性评估，不按研究难度或未知程度评估。
        本项目触发条件明确（环境照度 &lt; 10 lx）、作用范围可界定（≤ 200 m）、在保管条件下连续 63 年未发生激活——
        符合 R2 的定义；在 1963-02-23 事件期间曾按 R3 处置，事后降级。
      </P>
      <div className="my-6 grid grid-cols-1 gap-px overflow-hidden rounded-[4px] border border-[var(--border)] bg-[var(--border)] sm:grid-cols-4">
        {RISK.map((r) => {
          const act = r.c === D.risk.code;
          return (
            <div key={r.c} className={`px-4 py-4 ${act ? "bg-[var(--accent-bg)]" : "bg-[var(--panel)]"}`}>
              <div className="flex items-baseline gap-2">
                <span className={`mono text-[18px] ${act ? "text-[var(--accent)]" : "text-[var(--subtle)]"}`}>{r.c}</span>
                <span className={`text-[13px] font-semibold ${act ? "text-[var(--text)]" : "text-[var(--muted)]"}`}>{r.n}</span>
                <span className="mono ml-auto text-[8px] tracking-[0.15em] text-[var(--subtle)]">{r.en}</span>
              </div>
              <p className={`mb-0 mt-2 text-[11.5px] leading-[1.8] ${act ? "text-[var(--body)]" : "text-[var(--subtle)]"}`}>{r.d}</p>
              {act && <div className="mono mt-2 text-[9px] tracking-[0.2em] text-[var(--accent)]">● 当前判定</div>}
            </div>
          );
        })}
      </div>
      <Box kind="plain" label="为何不是 R3">
        《手册》不以最高风险标记代替处置令，也不设无界扩散类别。本项目的影响范围止于局地（≤ 200 m）；
        R3 适用于「已经或即将造成严重人身伤害」的状态，而非「如果保管失效则可能」。
        保护余量以保管条件（§01）而非风险标记体现。
      </Box>

      <SubHead code="08.3" title="后续决定" />
      <Table
        head={["决定", "适用条件（《手册》）", "本项目安排"]}
        rows={[
          [<strong className="font-semibold text-[var(--text)]">受托保管（主）</strong>, "原地存放不安全，且转移风险与权利问题已处理。", "保管条件 §01；检查周期 §01.1；权属与返还条件 §00。"],
          ["持续监测（并行）", "存在明确观测价值或可识别的复发条件。", "指标：照度、质量、反照率、人员评估；周期：连续 / 年 / 年 / 季；停止标准：无（与保管同期）。"],
          ["有限干预", "存在现实伤害风险，且干预优于不干预。", "不适用。现行保管即为最小干预形式。"],
          ["记录并结案", "已有充分解释，或可研究条件已尽且没有持续风险。", "不适用。持续风险存在；可研究条件因安全否决而受限，非已尽。"],
        ]}
      />
      <P>
        必要性复核：每 24 个月，由 ST-11 研究负责人、安全负责人与总署指派的未参与本项目人员共同进行。
        下次复核 <span className="mono">{D.nextReview}</span>。复核须回答的固定问题：
        「若今天首次收到本项目，我们是否仍会作出同样的保管决定」。2024 年复核答案：是（3/3）。
      </P>

      <SubHead code="08.4" title="随正式结论保存的意见" />
      <Quote source="宗教事务顾问备忘录 · 1945-04 · SHAEF 聘任 · 随 1979 年移交归档" kind="译文">
        诸位想让我说出那个词。我不会说。请注意一个被忽略的事实：圣奥贝尔的修士守着它六百年，文献里从未出现过那个词——
        他们只叫它「那根羽毛」。六百年里没有一个修士猜测它来自哪里。我起初以为这是敬畏，后来明白这是清醒：
        有些东西，你一旦开始推测它的主人，就再也停不下来了。你们问我它是什么。我的回答是：它是一根羽毛。
        我建议诸位用尽全部的纪律，停在这个答案上。
        <span className="mt-2 block text-[11.5px] text-[var(--subtle)]">登记部门注：本备忘录为历史资料，其立场与 IMS 不代表特定宗教的原则无关；保存理由是它预见了 §02.4 的命名争议。</span>
      </Quote>
      <Box kind="minority">
        研究部理论组（2009）：多数意见认为项目在光照充足时为「惰性」。少数意见认为更准确的描述是「无事可做」——
        保管条件并未压制任何性质，而是以 1.2 MW 的功率持续替它完成反应对象的清除。两种描述在可观测结果上无差异；按规程同时保存。
      </Box>

      <SubHead code="08.5" title="研究负责人备注（列入新进人员必读）" />
      <div className="my-7 rounded-[4px] border border-[var(--accent-border)] bg-[var(--accent-bg)] px-6 py-6 sm:px-8">
        <div className="space-y-4 text-[14px] leading-[2.15] text-[var(--text)]">
          <p className="m-0">
            新来的同事：读到这里，你已经知道它能做什么（§03、§06）。本备注想提醒的是 §02.4 那条分类学备注——
            羽根呈换羽期吸收形态。在我们能理解的全部生物学意义上，这是一根<strong className="font-semibold">脱落后未被回收的旧羽毛</strong>。
          </p>
          <p className="m-0">
            按《手册》，本记录不推测它的来源，不使用全知视角描述未知动机。所以下面这句话只登记为备注，不登记为判断：
            八十一年来，没有任何东西回来找过它。你可以把这读作它微不足道，也可以把它读作别的。记录不替你选。
          </p>
          <p className="m-0">
            最后一件事。ST-11 真正的保管构型不是那间屋子——是太阳。我们只是在阴天顶班。请按时交班，并且不要关灯。
          </p>
        </div>
        <div className="mono mt-5 text-[10px] tracking-[0.15em] text-[var(--subtle)]">
          研究负责人 · <Elide reason="人员隐私" /> · v{D.version} · {D.date}
        </div>
      </div>

      <SubHead code="08.6" title="文档控制" />
      <Table
        head={["项目", "登记内容"]}
        rows={[
          ["文件编号", <span className="mono">{D.id}</span>],
          ["版本与日期", <span className="mono">{D.version} / {D.date}</span>],
          ["责任设施", D.facility],
          ["维护部门", "文献与登记部（ST-11 登记员）"],
          ["批准", "ST-11 研究负责人与安全负责人联签；§06、§07 的 L3 标记经监督委员会复核"],
          ["访问级别", `${D.access}；§06、§07 为 L3 / 受限`],
          ["分发", "按需知悉；离线副本不自动获得更新，正式使用前向登记部门核对有效版本"],
          ["引用格式", <span className="mono">{D.id} / 章节标题 / v{D.version}</span>],
          ["上位规范", <span className="mono">{D.handbook}</span>],
        ]}
      />
      <Box kind="plain" label="修订记录（节选）">
        v1.0（1979-10）移交归档 · v2.0（1995-01）增补 EXP-9406 与测试禁令 · v2.4（2015-06）STU-9714 结论与 L3 标记 ·
        v3.0（2026-04-01）统一编号 FR-O-0007，按《手册》v1.0 重排记录要素 · v3.2（2026-04-18）§04.2 译文复核，§08.2 风险判断说明增补。
      </Box>
      <p className="text-[11.5px] leading-[1.9] text-[var(--subtle)]">
        登记员角注（经研究负责人批示保留）：前任登记员在卷尾空白处留有一行铅笔字，按规程本应擦除——
        「每天下班关灯的时候，我都会对着开关停一秒。我们所有人都会。新来的，你很快也会的。」
      </p>

      <DocEnd id="FR-O-0007 / §08 / v3.2 · 全卷终" />
    </div>
  );
}

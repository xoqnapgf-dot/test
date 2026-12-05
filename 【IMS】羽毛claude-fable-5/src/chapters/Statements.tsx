import type { ReactNode } from "react";
import { SectionHeading, SubHead, Box, P, DocEnd, Elide } from "../components/ui";

function Line({ who, tone, children }: { who: string; tone?: "a" | "b" | "sys"; children: ReactNode }) {
  if (tone === "sys") return <div className="mono my-4 text-[11px] tracking-[0.12em] text-[var(--subtle)]">〔{children}〕</div>;
  return (
    <div className="my-4 flex gap-4">
      <span className={`mono mt-[5px] w-[52px] shrink-0 text-[10px] tracking-[0.18em] ${tone === "a" ? "text-[var(--accent)]" : "text-[var(--muted)]"}`}>{who}</span>
      <p className="m-0 text-[13.5px] leading-[2.05] text-[var(--body)]">{children}</p>
    </div>
  );
}
function Shell({ meta, children }: { meta: ReactNode; children: ReactNode }) {
  return (
    <div className="my-7 rounded-[4px] border border-[var(--border)] bg-[var(--panel)]">
      <div className="border-b border-[var(--border)] px-5 py-3"><span className="mono text-[10px] tracking-[0.18em] text-[var(--subtle)]">{meta}</span></div>
      <div className="px-5 py-4 sm:px-7">{children}</div>
    </div>
  );
}

export default function Statements() {
  return (
    <div>
      <SectionHeading index="07" title="访谈与人员陈述" en="INTERVIEWS & STATEMENTS" access="L3" />

      <P>
        以下誊录件按《手册》口述记录规范整理：保留语气词与长停顿；受访者的解释与其经历分列；访谈均取得知情同意，受访者可撤回。
        两位受访者相隔二十余年、从未谋面；请留意他们在描述同一件事时各自抵达的句子——这是心理评估组提请阅档人注意的，不是结论。
      </P>

      <SubHead code="07.1" title="访谈 · 照明系统总工程师（2021）" />
      <Shell meta={<>2021-03-09 · ST-11 · 受访：照明系统总工程师（在岗 11 年）<Elide reason="人员隐私" /> · 主持：心理评估官 · 季度结构化访谈</>}>
        <Line who="评估官" tone="a">例行问题。你负责让那间屋子永远亮着。你对它感到不安吗？</Line>
        <Line who="受访者" tone="b">对它不。〔停顿 6 秒〕让我不安的是我越来越不怕黑了。</Line>
        <Line who="评估官" tone="a">展开说说。</Line>
        <Line who="受访者" tone="b">
          人怕黑，是因为不知道黑里面有什么。这是个很好的机制。可我现在知道黑里面有什么了——什么都没有。黑暗就是燃料，是堆在那儿还没烧的柴火。
          我知道得太清楚了。黑暗本来是个藏身处，现在我知道它是柴火堆，我就再也藏不进去了。
        </Line>
        <Line who="评估官" tone="a">记录里反复出现「秩序感」这个词。你在单元里有过吗？</Line>
        <Line who="受访者" tone="b">
          一次。2012 年灯阵全功率校准，照度冲到十万以上，我在里面。那感觉……〔停顿 11 秒〕就像有人终于把宇宙的床铺好了，每一个褶皱都抚平了。
          你会感激。真的，是感激。然后你想起来——你原本就睡在褶皱里。我们全都住在褶皱里。
        </Line>
        <Line who="评估官" tone="a">最后一个例行问题。你是否对黑暗感到不安？</Line>
        <Line who="受访者" tone="b">〔停顿 9 秒〕你们这个问题该换了。</Line>
        <Line who="评估官" tone="a">为什么？</Line>
        <Line who="受访者" tone="b">因为每次我都得忍住才能不写那句话。</Line>
        <Line who="sys" tone="sys">主持人未追问。按 ST-11 评估组 2003 年备忘，「那句话」无需澄清（见 §01.5）。访谈终止。</Line>
      </Shell>
      <Box kind="note" label="评估组注">
        受访者的「燃料 / 柴火堆」为其个人解释，与 §03 的正式表述（「以光线缺失区域为反应对象」）分列。
        受访者按规程于 2022 年轮岗调离，2023 年主动申请回岗，获批；本次申请已按「凝视倾向」项登记。
      </Box>

      <SubHead code="07.2" title="访谈 · 1963 年事件亲历者（1996）" />
      <Box kind="safety" label="访问限制 · L3">
        受访者为 §06 病例 A，1997–2014 纵向随访受试者编号 E-7。本誊录在其知情同意下保存，受访者保留随时撤回的权利（截至 v3.2 未撤回）。
      </Box>
      <Shell meta={<>1996-11-02 · ST-11 · 受访：E-7（1963 年事件亲历者，累计目视激活态约 9 s）· 主持：研究部 <Elide reason="人员隐私" /></>}>
        <Line who="研究员" tone="a">请描述你在白光里看到的。</Line>
        <Line who="E-7" tone="b">
          没有「里」。你们总问「里面」怎么样——它没有里面，也没有方向。没有上下，没有远近。但是有一个……〔停顿〕有一个「朝向」。
          所有东西都朝向着什么，包括我，包括我的念头。不是被拉过去。是本来就朝着。
        </Line>
        <Line who="研究员" tone="a">朝向什么？</Line>
        <Line who="E-7" tone="b"><Elide reason="待复核" /></Line>
        <Line who="研究员" tone="a">你报告过「被审视」的感觉。是它在看你吗？</Line>
        <Line who="E-7" tone="b">
          〔笑〕不。它不看你。你没明白——它不需要看。它不是在看的那个东西，它是「看」本身。灯泡不需要看见房间，房间就亮了。
          我是在被照亮的那个意义上……被看见。从里到外。连我没想过的念头都是亮的。
        </Line>
        <Line who="研究员" tone="a">那种恐惧，现在还有吗？</Line>
        <Line who="E-7" tone="b">
          有。每天都有。〔停顿〕但你们的量表填不了。那不是「怕出事」的怕。是……在一个绝对整洁的房间里，你是唯一一粒灰尘。
          恐惧和感激是同一个东西。我知道这句话不通。你去里面站九秒钟，回来教我怎么把它说通。
        </Line>
        <Line who="sys" tone="sys">
          终止段：受访者询问能否「再进去一次」。研究员说明不存在任何批准途径。受访者沉默约 2 分钟后说「我没有要求别的」。此后历次随访中未再主动提起。
        </Line>
      </Shell>
      <Box kind="note" label="研究者注 · 关于省略">
        E-7 对「朝向什么」的回答为一个具体名词。该回答未通过独立复核（仅一名受访者使用过该词），按《手册》不将未复核内容写入正式记录，
        复核期 2027-10。省略不是为了维持神秘感；复核完成后将按结果公开或说明不公开的理由。
      </Box>

      <SubHead code="07.3" title="汇总观察（评估组 · 2022）" />
      <P>
        对全体长期在编人员的梦境问卷：含黑暗要素的梦境占比从入职基线 61% 逐年下降，在岗第 7 年后为 0%。
        该数据按事实保存。评估组尚未决定将其登记为症状还是预后；本备注的上一稿写的是「还是算作恩典」，被审稿人要求删去——
        删去理由已按规程记录：<span className="mono">不符合中性措辞要求</span>。
      </P>

      <DocEnd id="FR-O-0007 / §07 / v3.2 · L3" />
    </div>
  );
}

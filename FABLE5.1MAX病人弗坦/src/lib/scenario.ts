export type FutanState = "asleep" | "awake_floor" | "awake_hidden";
export type BingrenState = "passive" | "triggered" | "complete";
export type Criterion = "suppress" | "erase" | "strict";
export type Arena = "neutral" | "dihai" | "zhetian";

export interface ScenarioInput {
  futan: FutanState;
  bingren: BingrenState;
  criterion: Criterion;
  arena: Arena;
}

export type Tone = "bingren" | "futan" | "draw" | "undetermined";

export interface ScenarioResult {
  tone: Tone;
  verdict: string;
  headline: string;
  confidence: number | null; // 0-1，null 表示不适用
  confidenceLabel: string;
  reasons: string[];
  footnote?: string;
}

export const OPTIONS = {
  futan: [
    { v: "asleep", label: "沉睡", hint: "原作常态：被动辐射＋因果落子" },
    { v: "awake_floor", label: "苏醒·已观测下限", hint: "全部位面的宇宙清空（宇△〔下〕）" },
    { v: "awake_hidden", label: "苏醒·假设远超下限", hint: "全书未展示的全力〔隐〕" },
  ] as const,
  bingren: [
    { v: "passive", label: "被动", hint: "在小院里喝茶，不理会" },
    { v: "triggered", label: "被触发", hint: "如点眉心时的「气质骤变」" },
    { v: "complete", label: "完整形态", hint: "自我抹除之前的他〔隐〕" },
  ] as const,
  criterion: [
    { v: "suppress", label: "压制 / 使其沉寂", hint: "诡秘地海对弗坦的胜利定义" },
    { v: "erase", label: "彻底抹除", hint: "要求弗坦不再以任何形式存在" },
    { v: "strict", label: "衡天 1.7.3 严格", hint: "只认形式上的证据链" },
  ] as const,
  arena: [
    { v: "neutral", label: "中立场", hint: "不预设任何一方的规则" },
    { v: "dihai", label: "诡秘地海规则", hint: "法则只能被同化，不能被消灭" },
    { v: "zhetian", label: "遮天规则", hint: "祭道：道与规则可被献祭" },
  ] as const,
};

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));

export function evaluate(i: ScenarioInput): ScenarioResult {
  // 1. 严格形式判定
  if (i.criterion === "strict") {
    const reasons = [
      "衡天 1.7.3：跨作品且双方强项在不同维度时，只有「双方都能作用到对方所在那一维」有已确认表现或明确设定陈述，才用该维比较；否则写「不可判定」。",
      "病人的强项在破、控（宇◆〔实〕）；弗坦的强项在域、性与位格（跨位面唯一、不灭、因果落子）。",
      "病人一侧有〔实〕证据能作用于空间、时间、大道乃至「大道之外」——这是弗坦所处层次的构成要素，但条目本身没有做这一步论证，形式上算「未完成的链条」。",
      "弗坦一侧的缺环更大：它的每一种手段都有原文写明的前提（理智、物质躯体、时间线、灵魂），而病人恰好被旁白写在这些前提之外（「道中不显，时光中无形」）。",
      "所以形式结论是「不可判定」，但两边缺的环不对称：病人缺的是「能否彻底抹除弗坦」，弗坦缺的是「任何一种手段能否触及病人」。",
    ];
    if (i.futan === "awake_hidden") reasons.push("另外，「假设远超下限」本身就违反 1.3 第 6 条：〔隐〕不改变主档。");
    return {
      tone: "undetermined",
      verdict: "不可判定（形式结论）",
      headline: "按衡天字面规则，这一对几乎就是 1.7.3 示例的翻版：甲宇◆位格「—」，乙量级更低但位格有过关记录。",
      confidence: null,
      confidenceLabel: "不适用",
      reasons,
      footnote: "「不可判定」是正式结论，不是空缺。它说的是证据链的完整度，不是双方势均力敌。",
    };
  }

  // 2. 假设弗坦远超下限
  if (i.futan === "awake_hidden") {
    return {
      tone: "undetermined",
      verdict: "不可评估〔隐〕",
      headline: "弗坦苏醒后的真实出力全书从未展示；一旦允许用「想象中的全力」参战，任何比较都失去依据。",
      confidence: null,
      confidenceLabel: "不适用",
      reasons: [
        "衡天 1.3 第 6 条、0.20：〔隐〕既不抬高也不压低主档；「真正的实力远不止于此」只能作为不降级的理由，不给数值。",
        "对称地，病人的完整形态同样〔隐〕——番外里做到宇◆的是一个自「一点痕」具现的不完整形态。",
        "如果一定要推：弗坦已观测的毁灭（全部位面清空，<10⁸ 宇宙）小于病人已经站过的毁灭（≥10⁸ 宇宙＋时光海＋诸世空间＋大道）。要让弗坦翻盘，需要它的全力不仅在规模上越过这一线，还要能触及一个「时光中无形、道中不显」的对象——两件事原文都没有给。",
      ],
      footnote: "把这一档切回「苏醒·已观测下限」可以看到按文本能走到哪一步。",
    };
  }

  // 3. 双方都不动
  if (i.bingren === "passive" && i.futan === "asleep") {
    return {
      tone: "draw",
      verdict: "没有战斗（对峙平局）",
      headline: "弗坦从不主动，病人厌世不理——这其实是最贴近原作性格的「交手」。",
      confidence: null,
      confidenceLabel: "不适用",
      reasons: [
        "弗坦全书从不移动、没有意识，只有被动辐射与无意识的落子；它不会「发起」进攻。",
        "沉睡弗坦的被动辐射（呓语、同化、因果落子、生死法则）对病人都没有着力点（见交手推演五条）。",
        "病人在番外里唯一一次展示力量，是被点眉心时的反射式「气质骤变」；不被触碰他就只是喝茶、叹气。",
        "因此除非有人去碰其中一个，什么都不会发生。真要给出结论：能单方面结束这个局面的只有病人。",
      ],
      footnote: "把病人切到「被触发」，看看弗坦的落子一旦碰到他会怎样。",
    };
  }

  // 4. 以彻底抹除为标准
  if (i.criterion === "erase") {
    const reasons = [
      "第1129章旁白：「弗坦是永远不灭的，想要让祂安静下来，只唯一的办法就是让祂永久沉睡」；第1125章：「法则跟时间线无法被消灭，只能被同化」。",
      "病人展示的是「成灰→复原」与「自我抹除」；番外从未写他把另一个存在从过去、现在、未来里抹掉（追溯到的过往过不了归因审查）。",
      "衡天 9.2 的不灭只覆盖「已展示的手段」：没有东西试过把弗坦所在的时空与大道整体成灰再重写。所以不灭对病人的手段是「未测」，不是「免疫」。",
      "压制成立：弗坦所在的空间、时间、法则会在一刹那成灰（见「成灰」一节），它至多以残余形式存续、且无法作用于病人——这正是诡秘地海自己对「打败弗坦」的定义。",
    ];
    if (i.arena === "zhetian") reasons.push("在遮天规则下，「祭道」的对象就是道与规则本身，弗坦这种「法则级存在」理论上在可祭之列；但这是规则适用的外推，不是文本实例。");
    if (i.arena === "dihai") reasons.push("在诡秘地海规则下，「只能被同化」意味着抹除在定义上不成立，只剩压制——这反而让「压制」成为唯一可用的胜利标准。");
    return {
      tone: "bingren",
      verdict: "病人压制成立；「彻底抹除」不可判定",
      headline: "能赢，但赢法大概率和原作一样：让弗坦彻底沉寂，而不是让它消失。",
      confidence: 0.55,
      confidenceLabel: "「抹除」成立的把握",
      reasons,
      footnote: "这一档的置信度衡量的是「抹除」而非「胜负」。把标准切回「压制」可以看到胜负本身的把握。",
    };
  }

  // 5. 压制标准：病人胜，按情形微调
  let conf = 0.88;
  const reasons: string[] = [];

  if (i.futan === "asleep") {
    reasons.push("弗坦沉睡：它能用的只有被动辐射与因果落子。五种手段的前提（理智、物质躯体、时间线、灵魂、处于其宇宙之内）病人一项都不满足。");
  } else {
    conf -= 0.05;
    reasons.push("弗坦苏醒（已观测下限）：全部位面的宇宙清空。病人已在 ≥10⁸ 宇宙＋时光海＋诸世空间＋大道的毁灭中「唯有他永存世间」，这一规模高于弗坦已观测的清空。");
  }

  if (i.bingren === "passive") {
    conf -= 0.05;
    reasons.push("病人被动：弗坦先手清空宇宙，病人存活后才会像点眉心时那样「气质骤变」。这给了弗坦一个回合，但那一回合没有能触及病人的手段。");
  } else if (i.bingren === "triggered") {
    reasons.push("病人被触发：一刹那「时光海蒸干，诸世空间粉碎，大道破灭」。弗坦的位面是同一时空的频率叠加，空间本身被粉碎就没有哪一层能幸免；弗坦真身所在的「大道之外」也在他复原句的清单里。");
  } else {
    conf += 0.04;
    reasons.push("病人完整形态〔隐〕：按衡天不据此抬高；但完整形态至少不低于那个做到宇◆的具现，置信度略增。");
  }

  if (i.arena === "dihai") {
    conf -= 0.08;
    reasons.push("诡秘地海规则：胜负靠法则同化。病人的「控」是把亿万宇宙的大道一并重写（宇◆〔实〕），弗坦已确认的控只有一条时间线（星○〔实〕）；但跨作品的「大道」与「法则」是否同一种东西无法证明，置信度下调。");
  } else if (i.arena === "zhetian") {
    conf += 0.03;
    reasons.push("遮天规则：祭道之上的存在视「命运，造化，因果，天道」为「不及伸手触碰，就崩灭」的泡影；弗坦这种以法则为力量的存在，正落在可被祭掉的范畴里。");
  } else {
    reasons.push("中立场：只比已确认的表现。破与控两个主维度病人各高出弗坦一个大档以上，且证据等级〔实〕对〔下〕。");
  }

  reasons.push("最终形态：弗坦所在的时空、法则成灰，它至多以残余存续、永久沉寂——与原作对它的处置相同；病人在自己引发的毁灭里「永存世间」。");

  conf = clamp(conf, 0.5, 0.95);
  return {
    tone: "bingren",
    verdict: "三世铜棺之主胜",
    headline: i.futan === "asleep" ? "弗坦没有一种手段够得到他；而他的一次「气质骤变」就覆盖了弗坦所在的一切层次。" : "就算弗坦醒来并清空全部位面，病人仍是那个站在废墟中央「永存世间」的人。",
    confidence: conf,
    confidenceLabel: "病人取胜的把握",
    reasons,
    footnote: "置信度是基于文本证据强弱的主观估计。把标准切到「彻底抹除」或「衡天严格」可以看到结论边界在哪里。",
  };
}

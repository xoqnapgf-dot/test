import { Reveal } from "./Reveal";

/* 所有图示中的文字均为原文片段，逐字取自对应段落；完整段落仍在正文中。 */

function FigureFrame({
  label,
  note,
  children,
}: {
  label: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal>
      <figure className="fig my-9">
        <figcaption className="fig-cap">
          <span className="fig-cap-mark" aria-hidden />
          <span>{label}</span>
        </figcaption>
        <div className="fig-body">{children}</div>
        <p className="fig-note">{note}</p>
      </figure>
    </Reveal>
  );
}

/* ---------- 开篇：学历定义的四个构件 ---------- */
export function DefinitionChain() {
  const parts = [
    { k: "场所", t: "在得到公权力许可的教育机构中" },
    { k: "过程", t: "进行其规划的系统性学习后" },
    { k: "来源", t: "从此教育机构得到的、由法定权威提供确定性的依据与证明的" },
    { k: "形态", t: "书面认可" },
  ];
  return (
    <FigureFrame label="图示 · 「学历」一词的四个构件" note="四段文字按原句顺序拆开，合起来即原文给出的「学历」定义。">
      <ol className="chain">
        {parts.map((p, i) => (
          <li key={i} className="chain-item">
            <span className="chain-k">{p.k}</span>
            <span className="chain-t">{p.t}</span>
            {i < parts.length - 1 && <span className="chain-arrow" aria-hidden />}
          </li>
        ))}
      </ol>
    </FigureFrame>
  );
}

/* ---------- 分论一：智商测试的循环论证 ---------- */
export function IQLoop() {
  const nodes = [
    "测试与教育同构",
    "越适应教育则分数越高",
    "分数越高越说明智商越高",
    "智商越高则学历越高",
  ];
  return (
    <FigureFrame
      label="图示 · 原文指出的循环论证"
      note="四个环节为原文逐字所列；箭头方向即原文叙述顺序，末尾回到起点。"
    >
      <div className="loop">
        <svg viewBox="0 0 400 400" className="loop-svg" aria-hidden>
          <defs>
            <marker id="loop-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="#b03b26" />
            </marker>
          </defs>
          {/* 四段弧线：顶→右→底→左→顶 */}
          {[
            "M 238 68 A 140 140 0 0 1 332 162",
            "M 332 238 A 140 140 0 0 1 238 332",
            "M 162 332 A 140 140 0 0 1 68 238",
            "M 68 162 A 140 140 0 0 1 162 68",
          ].map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#b03b26" strokeWidth="1.6" markerEnd="url(#loop-arrow)" />
          ))}
          <circle cx="200" cy="200" r="46" fill="none" stroke="#d8d1ba" strokeWidth="1" />
        </svg>
        <span className="loop-center">循环<br />论证</span>
        {nodes.map((n, i) => (
          <span key={i} className={`loop-node loop-node-${i}`}>
            <b>{["壹", "贰", "叁", "肆"][i]}</b>
            {n}
          </span>
        ))}
      </div>
    </FigureFrame>
  );
}

/* ---------- 分论一：第一部分确定的三项事实 ---------- */
export function PartOneFacts() {
  const facts = [
    "高学历并非一定源自高智力",
    "高学历不一定依靠自身能力获取",
    "未得到高学历这件事无法证明学历论者的相关观点",
  ];
  return (
    <FigureFrame label="图示 · 第一部分确定的事实" note="三条均为原文结语中以分号并列的原句；后文各部分建立在这三条之上。">
      <ol className="facts">
        {facts.map((f, i) => (
          <li key={i} className="fact">
            <span className="fact-stamp">确</span>
            <span className="fact-no">{i + 1}</span>
            <span className="fact-t">{f}</span>
          </li>
        ))}
      </ol>
    </FigureFrame>
  );
}

/* ---------- 分论五：两种情况的其中一种 ---------- */
export function SuperiorityFork() {
  return (
    <FigureFrame label="图示 · 优越感的两条来路" note="两种情况与结论均为原文表述；原文认为无论哪一种，优越感都「是他们应得的」。">
      <div className="fork">
        <div className="fork-top">持有此观点的学历论者，至少肯定了下面两种情况的其中一种</div>
        <div className="fork-bracket" aria-hidden />
        <div className="fork-cols">
          <div className="fork-card">
            <span className="fork-tag">要么</span>
            <p>他们具备适应自己得到的高学历的所需的适应与学习能力</p>
            <small>他们是幸运的，也是有能力的、努力的</small>
          </div>
          <div className="fork-card">
            <span className="fork-tag">要么</span>
            <p>他们的财富或权力足够他们规避本应拥有的能力</p>
            <small>他们获得了不一定需要的证明</small>
          </div>
        </div>
        <div className="fork-bracket fork-bracket-flip" aria-hidden />
        <div className="fork-bottom">
          <span className="seal seal-indigo fork-seal">认</span>
          自然是有底气展现自己的优越感的
        </div>
      </div>
    </FigureFrame>
  );
}

/* ---------- 分论六：以学历代替论证的行为流程 ---------- */
export function ExchangeFlow() {
  return (
    <FigureFrame label="图示 · 原文描述的交流流程" note="三个节点与两条分支的文字均取自原文同一段落。">
      <div className="flow">
        <div className="flow-start">
          <span className="flow-k">触发</span>
          出现了不符合他们认知中的正确答案，又或主观认为存在问题，乃至于他们单纯不喜欢他人观点
        </div>
        <div className="flow-arrow" aria-hidden />
        <div className="flow-act">要求对方出示学历，或声明自己的学历</div>
        <div className="flow-split" aria-hidden />
        <div className="flow-cols">
          <div className="flow-branch">
            <span className="flow-cond">对方的学历等于、大于自己</span>
            <span className="flow-arrow flow-arrow-sm" aria-hidden />
            <p>在保持怀疑的情况下，还可能进一步要求对方证明</p>
          </div>
          <div className="flow-branch flow-branch-red">
            <span className="flow-cond">对方的学历低于自己</span>
            <span className="flow-arrow flow-arrow-sm" aria-hidden />
            <p>在接下来的交流中更加自信，且具备了立于高点的理由与事实，也可能直接结束交流</p>
          </div>
        </div>
      </div>
    </FigureFrame>
  );
}

/* ---------- 分论一：两类规避能力要求的方式 ---------- */
export function IllegalWaysCard() {
  const left = [
    "贿赂教育机构内工作人员",
    "人际关系运作",
    "滥用公权力",
    "与自身能力与成就无关的保录",
    "论文代写代发",
    "导师主观的专断裁决",
  ];
  const right = [
    "赞助或捐赠入学",
    "在合办大学中以高昂学费弥补分数差距",
    "优待国际生的政策",
    "在职研究生通道",
    "艺术、体育等与教育机构所需的学习内容无关的特长",
    "基于自身身份或经历的特殊加分",
  ];
  return (
    <FigureFrame label="图示 · 原文列举的两类路径" note="两组条目均为原文逐项列出的表述，顺序未动。">
      <div className="ways">
        <div className="ways-col">
          <h4 className="ways-h ways-h-red">非法、不合规的方式</h4>
          <ul>
            {left.map((t, i) => (
              <li key={i}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="ways-col">
          <h4 className="ways-h ways-h-blue">现有法规中，需要付出其他代价的方式</h4>
          <ul>
            {right.map((t, i) => (
              <li key={i}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </FigureFrame>
  );
}

/* ---------- 分论二：素质与道德 ---------- */
export function VirtueVsMorals() {
  return (
    <FigureFrame label="图示 · 原文区分的「素质」与「道德」" note="两段释义取自同一段落的原句；原文认为学历论者「首先就混淆了」二者。">
      <div className="vm">
        <div className="vm-col vm-col-blue">
          <span className="vm-big">素质</span>
          <span className="vm-k">表面、即时可见</span>
          <p>素质是一个中性的概念，是指在某一范围内对既定标准的践行程度，包括但不限于职业素质、公共卫生意识、社交礼仪等。</p>
        </div>
        <div className="vm-divider" aria-hidden>
          <span>≠</span>
        </div>
        <div className="vm-col vm-col-red">
          <span className="vm-big">道德</span>
          <span className="vm-k">更为内敛与复杂</span>
          <p>需要依赖主动表现的善举，与心中对于他人而言封闭的价值观；通常需要长时间相处后，或在突如其来的意外，又或机缘巧合的、直接足以考研道德的情景中才能判断而出。</p>
        </div>
      </div>
    </FigureFrame>
  );
}

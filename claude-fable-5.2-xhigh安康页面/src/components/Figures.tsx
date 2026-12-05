/* 图示全部从正文的结构里来：标签只用原文自己的术语 */

const J = (to: string) => ({ href: "#" + to, "data-to": to });

function Wall() {
  const bricks: { x: number; y: number; w: number }[] = [];
  for (let r = 0; r < 5; r++) {
    const y = 12 + r * 22;
    if (r % 2 === 0) for (let c = 0; c < 5; c++) bricks.push({ x: 14 + c * 43, y, w: 39 });
    else {
      bricks.push({ x: 14, y, w: 17.5 });
      for (let c = 0; c < 4; c++) bricks.push({ x: 35.5 + c * 43, y, w: 39 });
      bricks.push({ x: 207.5, y, w: 17.5 });
    }
  }
  return (
    <figure className="fig fig-wall wide">
      <div>
        <svg viewBox="0 0 240 132" aria-hidden="true">
          {bricks.map((b, k) => (
            <rect key={k} x={b.x} y={b.y} width={b.w} height="18" fill={k === 13 ? "var(--acc)" : "currentColor"} />
          ))}
          <rect x="7" y="5" width="226" height="122" fill="none" stroke="var(--acc)" strokeWidth="1.3" strokeDasharray="6 5" />
        </svg>
        <b>构成关系</b>
        <span className="cap">个体是第一性、不可约的；“墙”必然由“砖块”构成，“集体”只是对个体行动模式的归纳与抽象。</span>
      </div>
      <div className="bad">
        <svg viewBox="0 0 240 132" aria-hidden="true">
          <rect x="7" y="5" width="226" height="122" fill="var(--acc)" fillOpacity="0.13" stroke="var(--acc)" strokeWidth="3.2" />
          {bricks.map((b, k) => (
            <rect key={k} x={b.x} y={b.y} width={b.w} height="18" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 3" opacity="0.5" />
          ))}
        </svg>
        <b>具体化谬误</b>
        <span className="cap">颠倒主次：声称一堵“墙”先于“砖块”而存在，并且“墙”决定了“砖块”的性质。</span>
      </div>
    </figure>
  );
}

function Bridge() {
  return (
    <figure className="fig fig-bridge wide">
      <div className="bg-bank">
        <span>“是”</span>
      </div>
      <div className="bg-span">
        <div className="bg-deck">自我所有权</div>
        <div className="bg-piers">
          <a className="bg-pier" {...J("p-1.1.4")}>
            <em>1.1.4</em>
            <span>“我”的意识体验</span>
          </a>
          <a className="bg-pier" {...J("p-1.1.1")}>
            <em>1.1.1</em>
            <span>“我”的身体及其神经系统</span>
          </a>
          <a className="bg-pier" {...J("p-1.1.7")}>
            <em>1.1.7</em>
            <span>伦理的唯一目标</span>
          </a>
        </div>
      </div>
      <div className="bg-bank">
        <span>“应该”</span>
      </div>
      <figcaption className="cap">三条公理为墩，承起从“是”到“应该”的桥面；四步推导见下。</figcaption>
    </figure>
  );
}

function Threshold() {
  return (
    <figure className="fig fig-threshold wide">
      <div className="th-z z1">
        <div className="th-bar" />
        <small>孕育的初期阶段</small>
        <b>前感受期</b>
        <p>具有成为独立主权个体的潜能，尚不具备伦理主体资格；关于其存续的决定，完全属于该女性本人。</p>
      </div>
      <div className="th-z z2">
        <div className="th-bar" />
        <small>临界状态 · 孕育的后期阶段</small>
        <b>后感受期</b>
        <p>跨越从纯粹的生物潜能到伦理主体的门槛：一个拥有最基本主权（即免受伤害的权利）的个体。</p>
      </div>
      <div className="th-z z3">
        <div className="th-bar" />
        <small>新生</small>
        <b>新生的婴儿</b>
        <p>拥有绝对的个体主权，尚不能独立行使：父母作为受托人，而非所有者——作为信托责任的监护权。</p>
      </div>
      <figcaption className="cap">门槛的位置不由信仰裁决，而是一个客观科学问题：“胎儿发育到哪一个阶段，其神经系统开始能够产生痛苦的感受？”</figcaption>
    </figure>
  );
}

function Chain() {
  return (
    <figure className="fig fig-chain">
      <ol>
        <li className="o">
          <b>首次占用</b>
          <small>起源</small>
        </li>
        <li>
          <b>自愿转移</b>
          <small>流转</small>
        </li>
        <li>
          <b>自愿转移</b>
          <small>流转</small>
        </li>
        <li className="dots">……</li>
        <li>
          <b>所有权状态</b>
          <small>在任何时间点都是正当的</small>
        </li>
      </ol>
    </figure>
  );
}

function Blame() {
  return (
    <figure className="fig fig-blame wide">
      <div className="bl first">
        <b>第一侵犯者</b>
        <small>罪恶的“设计师”和“授权者”：创造强制性环境、制定侵犯性规则、或发起最初伤害</small>
        <em>根本性、根源性罪责</em>
      </div>
      <div className="bl second">
        <b>第二侵犯者</b>
        <small>罪恶的“执行者”：在其框架内，具体地、物理地执行侵犯行为</small>
        <em>次级但直接的罪责</em>
      </div>
      <div className="bl">
        <b>侵犯后果</b>
        <small>因果链条的终点</small>
      </div>
    </figure>
  );
}

function Boundary() {
  return (
    <figure className="fig fig-boundary wide">
      <div className="bd l">
        <h6>法理义务</h6>
        <span className="k">可被强制力执行</span>
        <ul>
          <li>
            <b>普适性的消极义务</b>互不侵犯
          </li>
          <li>
            <b>特殊性的积极义务</b>履行契约
          </li>
        </ul>
      </div>
      <div className="bd r">
        <h6>道德美德</h6>
        <span className="k">应被赞美但绝不可强制</span>
        <ul>
          <li>
            <b>无强制的</b>自愿行善
          </li>
        </ul>
      </div>
      <figcaption className="cap">法理义务的唯一来源是个体同意；混淆“美德”与“法理义务”的界线，是所有通往奴役之路的共同起点。</figcaption>
    </figure>
  );
}

function Pillars() {
  return (
    <figure className="fig fig-pillars wide">
      <div className="pl-beam">互助道德</div>
      <div className="pl-cols">
        <div className="pl-col">
          <div className="pl-shaft">
            <small>战略支柱</small>
            <b>契约互助</b>
            <span>制度化 · 其最高级形态为保险</span>
          </div>
          <div className="pl-base">
            <b>宏观风险</b>
            <span>可统计、可预测、广域性的系统性风险</span>
          </div>
        </div>
        <div className="pl-col">
          <div className="pl-shaft">
            <small>战术支柱</small>
            <b>共情协作</b>
            <span>去中心化 · 非契约的、自发的</span>
          </div>
          <div className="pl-base">
            <b>微观危机</b>
            <span>不可预测的、突发的、信息极端局部的个体性危机</span>
          </div>
        </div>
      </div>
      <figcaption className="cap">风险有两种形式，防御体系便有对等的“战略”与“战术”两翼，同等重要，不分主次。</figcaption>
    </figure>
  );
}

export function Figure({ name }: { name: string }) {
  switch (name) {
    case "wall":
      return <Wall />;
    case "bridge":
      return <Bridge />;
    case "threshold":
      return <Threshold />;
    case "chain":
      return <Chain />;
    case "blame":
      return <Blame />;
    case "boundary":
      return <Boundary />;
    case "pillars":
      return <Pillars />;
    default:
      return null;
  }
}

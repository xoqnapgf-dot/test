import { nodeByCode } from "../content/model";
import { jump } from "../components/Section";

/** Editorial copperplate engraving wrapper — blends naturally into dark or archival paper grounds without adding captions */
export function ArtPlate({
  src,
  alt,
  tone = "paper",
  wide = false,
}: {
  src: string;
  alt: string;
  tone?: "dark" | "paper";
  wide?: boolean;
}) {
  return (
    <figure className={`art-plate art-${tone}${wide ? " art-wide" : ""}`}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* 1.1 第四部分：五种替代方案解构总览                                      */
/* ------------------------------------------------------------------ */
const CRITIQUES_11 = [
  {
    code: "1.1.10",
    name: "社会契约论",
    premise: "虚构自然状态下个体渡让权利订立契约",
    flaw: "循环论证（须先预设自我所有权）与无退出机制的虚构同意",
  },
  {
    code: "1.1.11",
    name: "功利主义",
    premise: "以“最大多数人的最大幸福”裁决善恶",
    flaw: "主观感受质不可通约相加，最终沦为掌权者牺牲个体的辩护词",
  },
  {
    code: "1.1.12",
    name: "民族/国家主义",
    premise: "以血缘、种族或地理边界划分主权与效忠",
    flaw: "划分标准绝对任意，并将抽象概念集体人格化以转嫁责任",
  },
  {
    code: "1.1.13",
    name: "历史决定论",
    premise: "宣称历史遵循不可逆转的预设终极铁律",
    flaw: "目的论幽灵与知识论傲慢，以虚构的未来奴役真实的当下",
  },
  {
    code: "1.1.14",
    name: "社会原子论指控",
    premise: "污名化个体主权导致孤立冷漠的反社会状态",
    flaw: "颠倒因果：强制聚合体才是伪社会，主权平等方生自愿共同体",
  },
];

export function CritiqueAtlas11() {
  return (
    <div className="atlas col-break">
      <div className="atlas-head">
        <span className="k">解构图谱 · 1.1.10 — 1.1.14</span>
        <span className="sub">五类替代方案的核心前提与逻辑破绽</span>
      </div>
      <div className="atlas-list">
        {CRITIQUES_11.map((c) => {
          const target = nodeByCode.get(c.code);
          return (
            <a
              key={c.code}
              href={target ? "#" + target.id : undefined}
              onClick={target ? jump(target.id) : undefined}
              className="atlas-row"
            >
              <span className="atlas-code">{c.code}</span>
              <span className="atlas-name">{c.name}</span>
              <span className="atlas-cell">
                <em>主张</em>
                {c.premise}
              </span>
              <span className="atlas-cell flaw">
                <em>破绽</em>
                {c.flaw}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1.2 第一部分：主权者互动双模式与暴力界分                                */
/* ------------------------------------------------------------------ */
export function NapSpectrum() {
  return (
    <div className="diag col-break">
      <div className="diag-head">
        <span className="k">法理界分 · 主权互动与两种暴力</span>
      </div>
      <div className="spec-grid">
        <div className="spec-card war">
          <div className="sk">战争模式 · 绝对禁止</div>
          <div className="st">侵犯性暴力（首先发起）</div>
          <p>
            首先使用物理性暴力、欺诈或直接可信威胁跨越他人主权边界，陷入“以己之自我所有权否定他者之自我所有权”的述行性矛盾。
          </p>
        </div>
        <div className="spec-card def">
          <div className="sk">防卫边界 · 完全正当</div>
          <div className="st">防卫性暴力（对等中止）</div>
          <p>
            源于自我所有权，严格受对等性约束。可由受害者本人行使，亦可由见义勇为的第三方作为“默示代理”即时介入中止侵犯。
          </p>
        </div>
        <div className="spec-card peace">
          <div className="sk">和平模式 · 唯一协议</div>
          <div className="st">互不侵犯（自愿互动）</div>
          <p>
            所有主权实体彼此承认身体与正当财产的客观边界，一切交往与合作均建立在知情同意之上。
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1.2 第二部分：客观侵犯 vs 主观伤害 分层应对框架                         */
/* ------------------------------------------------------------------ */
export function SpeechBoundary() {
  return (
    <div className="diag col-break">
      <div className="diag-head">
        <span className="k">分层框架 · 客观侵犯与主观伤害的法理红线</span>
      </div>
      <div className="sb-grid">
        <div className="sb-box hard">
          <div className="sb-k">可强制矫正 · 客观侵犯</div>
          <div className="sb-t">直接侵犯与“心理围城”</div>
          <ul>
            <li>
              <b>开放公共领域四要件并存：</b>目标特定性 · 行为持续性 · 手段侵入性 · 后果毁灭性
            </li>
            <li>
              <b>封闭契约环境（学校/公司）：</b>违背安全环境默示契约与间接心理侵犯双重叠加
            </li>
          </ul>
        </div>
        <div className="sb-box soft">
          <div className="sb-k">非暴力应对 · 主观言语伤害</div>
          <div className="sb-t">非侵犯性社会的三重工具箱</div>
          <ul>
            <li><b>财产权边界：</b>私有空间与平台有权驱逐、删除、屏蔽不受欢迎言论</li>
            <li><b>社会排斥：</b>公开谴责与拒绝合作，以声誉机制形成社会免疫</li>
            <li><b>民事救济：</b>对造成可量化名誉损失的谎言诽谤实施民事赔偿仲裁</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1.2 第三部分：正当财产权结构图谱                                        */
/* ------------------------------------------------------------------ */
export function PropertyMap() {
  return (
    <div className="diag col-break">
      <div className="diag-head">
        <span className="k">财产权谱系 · 起源、边界与非物质领域</span>
      </div>
      <div className="prop-grid">
        <div className="pm-col">
          <div className="pm-k">合法起源与流转</div>
          <div className="pm-item">
            <b>首次占用（1.2.4）</b>
            <span>对无主资源注入劳动进行目的性转化，并做出客观边界宣告</span>
          </div>
          <div className="pm-item">
            <b>自愿转移（1.2.5）</b>
            <span>贸易、赠与、遗嘱继承、雇佣等非强制非欺诈的产权流转</span>
          </div>
          <div className="pm-item">
            <b>流动性自然资源</b>
            <span>海洋、航道等确立“特定用途使用权”而非绝对领土所有</span>
          </div>
        </div>
        <div className="pm-col">
          <div className="pm-k">不可私有化的终极禁区</div>
          <div className="pm-item alert">
            <b>生存先决条件资源</b>
            <span>可供呼吸的大气、太阳光照与气候稳定——物理上弥散不可划界，任何私有控制企图等同于向全人类发起可信死亡威胁</span>
          </div>
          <div className="pm-item">
            <b>无遗嘱遗产（1.2.6）</b>
            <span>回归无主状态，申索者为规避暴力冲突自发诉诸中立仲裁，导向利益分享程序</span>
          </div>
        </div>
        <div className="pm-col">
          <div className="pm-k">非物质财产三分界</div>
          <div className="pm-item">
            <b>思想与隐私</b>
            <span>精神领域的绝对自我所有权；窃听、监视、黑客侵入等同物理非法侵入</span>
          </div>
          <div className="pm-item">
            <b>创造性表达（版权）</b>
            <span>固定表达形式属劳动产物，通过加密技术与使用许可契约保护</span>
          </div>
          <div className="pm-item mute">
            <b>抽象概念与发明</b>
            <span>否定国家专利垄断；以商业秘密与保密契约保护，允许独立研发与逆向工程</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1.2 第四部分：溯源追责链条与对等矫正双重构成                            */
/* ------------------------------------------------------------------ */
export function JusticeChain() {
  return (
    <div className="diag col-break">
      <div className="diag-head">
        <span className="k">归责与矫正 · 因果链条与对等双结构</span>
      </div>
      <div className="jc-chain">
        <div className="jc-node primary">
          <span className="jc-tag">第一侵犯者</span>
          <b>设计师与授权者</b>
          <p>创造强制环境、制定侵犯规则或发起初始伤害——承担根源性罪责</p>
        </div>
        <span className="jc-arr" aria-hidden>→</span>
        <div className="jc-node">
          <span className="jc-tag">第二侵犯者</span>
          <b>具体物理执行者</b>
          <p>在既有框架下主动实施新侵犯行为——不可免责，承担次级但直接罪责</p>
        </div>
        <span className="jc-arr" aria-hidden>→</span>
        <div className="jc-node victim">
          <span className="jc-tag">受害者主权</span>
          <b>无限追溯的矫正权</b>
          <p>不设追诉时效；在中立仲裁认定的对等边界内，受害者对矫正形式拥有最优先话语权</p>
        </div>
      </div>
      <div className="jc-scale">
        <div className="jc-part">
          <span>组成部分一</span>
          <b>直接损失的归还与赔偿</b>
          <em>归还原物、赔偿医疗误工及精神创伤</em>
        </div>
        <div className="jc-ban">不可互相交易兑换</div>
        <div className="jc-part">
          <span>组成部分二</span>
          <b>反社会性的惩罚性补偿</b>
          <em>剥夺不当得利，追责对社会契约与安全感的践踏</em>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1.2 第五部分：四种制度化侵犯批判总览                                    */
/* ------------------------------------------------------------------ */
const CRITIQUES_12 = [
  {
    code: "1.2.8",
    name: "积极权利",
    premise: "主张个体有权被提供医疗、教育、住房等物品或服务",
    flaw: "语义伪装：将他人的身体与劳动降格为强制索取的工具，违背普适性",
  },
  {
    code: "1.2.9",
    name: "国家",
    premise: "宣称在特定领土内垄断所谓“合法的物理暴力”",
    flaw: "制度化侵犯：税收即抢劫、管制即勒索、征兵即奴役、战争即有组织谋杀",
  },
  {
    code: "1.2.10",
    name: "民主",
    premise: "以“少数服从多数”的投票赋予强制行为合法性",
    flaw: "混淆偏好问题与客观真相：投票只把抢劫多数化、分散道德罪责",
  },
  {
    code: "1.2.11",
    name: "法律实证主义",
    premise: "只要经主权者程序颁布即为有效之法，无关内容正义",
    flaw: "权力拜物教：从“拥有最强暴力”直接跳向“应当服从”，为暴政背书",
  },
];

export function CritiqueAtlas12() {
  return (
    <div className="atlas col-break">
      <div className="atlas-head">
        <span className="k">系统批判 · 1.2.8 — 1.2.11</span>
        <span className="sub">互不侵犯原则照见的四种暴力伪装</span>
      </div>
      <div className="atlas-list">
        {CRITIQUES_12.map((c) => {
          const target = nodeByCode.get(c.code);
          return (
            <a
              key={c.code}
              href={target ? "#" + target.id : undefined}
              onClick={target ? jump(target.id) : undefined}
              className="atlas-row"
            >
              <span className="atlas-code">{c.code}</span>
              <span className="atlas-name">{c.name}</span>
              <span className="atlas-cell">
                <em>对象</em>
                {c.premise}
              </span>
              <span className="atlas-cell flaw">
                <em>解构</em>
                {c.flaw}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 1.3 第一部分：双重熵增对照                                              */
/* ------------------------------------------------------------------ */
export function EntropyTwin() {
  return (
    <div className="twin">
      <div>
        <div className="k">人为威胁 · 社会熵增</div>
        <div className="t">人对人的侵犯与压迫</div>
        <div className="d">
          国家强制、暴力、盗窃与欺诈——已由 <b>1.2 互不侵犯原则</b> 确立和平法理底盘予以抵御。
        </div>
      </div>
      <div className="soft">
        <div className="k">非人为威胁 · 物理熵增</div>
        <div className="t">自然、生理与意外风险</div>
        <div className="d">
          地震、恶性疾病、衰老与意外故障——孤立主权在此面前空洞化，必须由 <b>1.3 契约互助</b> 构建风险管理防线。
        </div>
      </div>
    </div>
  );
}

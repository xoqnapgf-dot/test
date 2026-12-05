import { Icon } from "./Icons";
import { Figure, Note, Reveal, SectionHead, Stamp, Tag } from "./Primitives";
import microPlate from "@/assets/img/micrograph.jpg";
import recoveryPlate from "@/assets/img/recovery-1944.jpg";
import {
  composition,
  contradictions,
  historicalAnchors,
  measurements,
  recoveryNotes,
} from "@/data/dossier";

const route = [
  { year: "1944.11", place: "阿登", note: "修道院地下室", sub: "法国" },
  { year: "1944.12", place: "列日", note: "转运包裹事故", sub: "比利时" },
  { year: "1945.06", place: "勒阿弗尔", note: "“教堂玻璃样品”", sub: "法国" },
  { year: "1946.03", place: "纽瓦克", note: "JCOA 接收", sub: "美国" },
  { year: "1991.05", place: "SL-9", note: "现封存地", sub: "内华达" },
];

export function Materials() {
  return (
    <section className="section content" id="materials" aria-labelledby="materials-title">
      <SectionHead
        num="04"
        eyebrow="MATERIALS / PROVENANCE"
        title={
          <span id="materials-title">
            一根不属于<br />
            任何鸟的羽毛。
          </span>
        }
        sub="它不是角蛋白，不是矿物，也不是已知的复合材料。它在 82 年里没有被氧化、没有腐烂、没有磨损；它甚至没有一段可以被讲述的来源。"
        aside="82"
        asideLabel="YEARS UNCHANGED"
      />

      <div className="materials-top">
        <Reveal>
          <div className="mini-kicker mono">PROVENANCE / 1944</div>
          <h3 className="materials-h3">发现地点：一座没有名字的修道院</h3>
          <div className="prose stack-18" style={{ marginTop: 14 }}>
            <p>
              圣布朗丹（Saint-Blandin）是法国阿登省的一个小地方，位于色当以南、默兹河以东。
              1944 年 11 月，那里是盟军眼中相对安静的一段前线。档案中的修道院早已荒废，地下室的入口被战火震塌。
              美军清理组进入时，只带着一盏提灯、两把工兵铲和一只空弹药箱。
            </p>
            <p>
              记录里有大量关于石头的细节，却几乎没有关于“它”的描写。军人们显然不知道该如何记录一根躺在地下室里的白色羽毛。
              最后，写下那句话的人选择了一个非常不军事的比喻：
            </p>
          </div>
          <blockquote className="materials-quote">
            “它躺在一只空的圣体盒里，像一根掉下来的日光。”
            <span className="mono">— 1944-11-21 / 战场遗迹清理记录</span>
          </blockquote>
          <ol className="recovery-log">
            {recoveryNotes.map((n, i) => (
              <li key={i}>
                <span className="mono">R-{String(i + 1).padStart(2, "0")}</span>
                <p>{n}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal delay={80} className="materials-figurecol">
          <Figure
            src={recoveryPlate}
            alt="1944 年的黑白档案照片：两名穿军大衣的士兵站在修道院地下室石阶下，提灯照亮地上的木箱和潮湿的石板。"
            plate="PLATE 044-B"
            title="圣布朗丹地下室 / 回收现场"
            meta="1944-11 / 银盐照片"
            aspect="4 / 5"
            caption="照片背面写有“ARD-77 / 不要用布包”。字迹与同批记录人不一致。照片中的白色物体是后来补绘的高光，不是原始底片的一部分。"
          />
          <div className="route">
            <div className="route-head">
              <span className="mono">转运链 / TRANSFER CHAIN</span>
              <span className="mono">1944—1991</span>
            </div>
            {route.map((r, i) => (
              <div className="route-stop" key={r.place}>
                <div className="route-marker">
                  <span />
                  {i < route.length - 1 ? <i /> : null}
                </div>
                <div className="route-year mono">{r.year}</div>
                <div className="route-place">
                  <b>{r.place}</b>
                  <small>{r.sub}</small>
                </div>
                <div className="route-note">{r.note}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">04.M / MEASUREMENT</span>
        <h3>可见的物性</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--subtle)" }}>
          NON-DESTRUCTIVE ONLY
        </span>
      </div>

      <div className="materials-grid">
        <Reveal>
          <Figure
            src={microPlate}
            alt="扫描电子显微图：未知的六边形与纤维状晶体结构沿羽枝互锁，表面布满纳米级孔道，整体呈现非角蛋白的矿物质感。"
            plate="PLATE 044-F"
            title="羽枝表面 / SEM 2000×"
            meta="1982 / LLNL"
            aspect="4 / 3"
            caption="规则排列的六边形凹坑（80–120 nm）在羽枝表面连续延伸。没有羽小钩、没有角蛋白的层状结构，也没有任何磨损边缘。"
          >
            <div className="micro-callouts" aria-hidden="true">
              <span className="mco a"><i>01</i> 连续界面</span>
              <span className="mco b"><i>02</i> 六边孔道</span>
              <span className="mco c"><i>03</i> 无磨损边缘</span>
            </div>
          </Figure>
        </Reveal>
        <Reveal className="measure-panel" delay={80}>
          <div className="panel-head">
            <b>测量表 / MEASUREMENTS</b>
            <span>方法见备注</span>
          </div>
          <div className="measure-list">
            {measurements.map((m) => (
              <div className="measure-row" key={m.k}>
                <span className="measure-k">{m.k}</span>
                <b>{m.v}</b>
                <span className="measure-m mono">{m.m}</span>
                <small>{m.n}</small>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="composition-grid">
        <Reveal className="comp-panel">
          <div className="panel-head">
            <b>元素构成 / EDS（半定量）</b>
            <span>1982 / 2021 复核</span>
          </div>
          <div className="comp-body">
            {composition.map((c) => (
              <div className="comp-row" key={c.el}>
                <span className="comp-el mono">{c.el}</span>
                <div className="comp-track">
                  <i style={{ width: `${c.pct}%` }} />
                </div>
                <b className="mono">{c.pct}%</b>
                <small>{c.note}</small>
              </div>
            ))}
            <div className="comp-note">
              <Icon name="alert" size={13} />
              <p>
                EDS 是半定量方法，值已归一化到 100%，不等于样本的真实质量分数。未匹配峰可能来自低原子序数的有机相，
                也可能是仪器污染。该结果不足以支持任何元素层面的结论。
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal className="unknown-panel" delay={70}>
          <div className="unknown-top">
            <span className="mono">CLASSIFICATION</span>
            <Stamp small="LLNL · 1982">未归类</Stamp>
          </div>
          <h3>不是生物，<br />也不是矿物。</h3>
          <p>
            它没有碳十四年代，没有可被扩增的核酸，没有细胞结构；但它有组织层次和生长的痕迹。
            SEM 显示相邻羽枝沿一个连续界面融合，像一件被一次性浇铸出来的物体，而不是一根长出来的羽毛。
          </p>
          <dl className="unknown-list">
            <div>
              <dt>角蛋白特征</dt>
              <dd>未检出</dd>
            </div>
            <div>
              <dt>晶体结构</dt>
              <dd>长程无序 / 纳米周期</dd>
            </div>
            <div>
              <dt>同位素年代</dt>
              <dd>不可用</dd>
            </div>
            <div>
              <dt>取样限制</dt>
              <dd>禁止破坏性方法</dd>
            </div>
          </dl>
          <div className="unknown-ref">
            <span className="mono">参考附件</span>
            <b>附件 08 / 非生物性微结构初报</b>
          </div>
        </Reveal>
      </div>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">04.C / CONTRADICTIONS</span>
        <h3>我们保留的三处矛盾</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--signal)" }}>
          NOT ERRATA
        </span>
      </div>

      <div className="contradiction-grid">
        {contradictions.map((c, i) => (
          <Reveal key={c.id} className="contra-card" delay={i * 60}>
            <div className="contra-top">
              <span className="mono">{c.id}</span>
              <Tag tone={c.status === "未解释" ? "signal" : undefined}>{c.status}</Tag>
            </div>
            <h4>{c.title}</h4>
            <p>{c.body}</p>
            <div className="contra-foot">
              <span className="mono">未被解决 / 保留原样</span>
              <Icon name="file" size={13} />
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="classification-band">
        <div className="class-band-left">
          <span className="mono">IF IT IS A FEATHER</span>
          <h3>那么我们缺少的，<br />不只是一只鸟。</h3>
          <p>
            一根 45 厘米的飞羽，需要一只足够大的动物。它的羽枝没有钩结，羽轴没有角蛋白，表面没有磨损。
            如果它来自某个生物，那么那个生物没有留下任何其他痕迹：没有骨头，没有羽毛，没有巢，也没有一个可以被重复的名字。
          </p>
        </div>
        <div className="class-band-right">
          <div className="class-field">
            <span className="mono">界</span>
            <b>未知</b>
          </div>
          <div className="class-field">
            <span className="mono">门</span>
            <b>未知</b>
          </div>
          <div className="class-field">
            <span className="mono">生境</span>
            <b>不适用</b>
          </div>
          <div className="class-field">
            <span className="mono">样本</span>
            <b>1 / 1</b>
          </div>
          <p className="mono class-band-foot">
            现行处理：保留“生物样本”这一称呼，仅为行政分类，不代表生物学结论。
          </p>
        </div>
      </Reveal>

      <Reveal className="anchors">
        <details>
          <summary>
            <div>
              <span className="mono">FRICTION WITH THE RECORD / 事实锚点</span>
              <b>哪些是真的，哪些属于虚构</b>
            </div>
            <Icon name="plus" size={15} />
          </summary>
          <div className="anchors-body">
            <p>
              为了让这份虚构档案有可站立的质感，作品使用了少量真实的地理、机构与历史节点。它们不构成对虚构内容的证明。
            </p>
            <ul>
              {historicalAnchors.map((h) => (
                <li key={h}>
                  <span className="mono">+</span>
                  {h}
                </li>
              ))}
            </ul>
            <div className="anchors-note">
              <Note label="编制注记">
                <p>
                  所有测量、医学结论、设施与人物都是创作。现实中的光照安全、神经影像与眼损伤应以专业资料和医师意见为准，
                  不可引用本页作为依据。
                </p>
              </Note>
            </div>
          </div>
        </details>
      </Reveal>
    </section>
  );
}

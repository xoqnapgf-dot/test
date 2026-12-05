import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { SectionHeading, SubHead, Box, P, DocEnd, Table } from "../components/ui";
import { DOC_META as D, CHAPTERS } from "../data/chapters";

type Term = { t: string; en?: string; cat: "机构规范" | "本项目专用" | "风险与访问"; d: string };

const TERMS: Term[] = [
  { t: "项目", en: "Project", cat: "机构规范", d: "围绕一个明确问题组织的研究与管理单元。项目编号不代表对象已被证实具有特殊性质。" },
  { t: "线索", en: "Lead", cat: "机构规范", d: "尚未满足正式立项条件、但值得保存或初步核对的信息。线索记录与项目登记分别管理。" },
  { t: "监测", en: "Monitoring", cat: "机构规范", d: "在尽量不改变对象状态的前提下，按明确指标与周期持续观察，并设停止或升级条件。" },
  { t: "保管", en: "Custody", cat: "机构规范", d: "基于明确权属与安全安排保存物品或材料。保管权不等同于所有权，也不意味着无限期占有。" },
  { t: "介入", en: "Intervention", cat: "机构规范", d: "为避免具体损害而主动改变现场条件或对象接触方式的措施，须有依据、范围与退出机制。" },
  { t: "已确认", en: "Confirmed", cat: "机构规范", d: "某项现象已经过适当独立复核；不代表对其成因、意识或目的作出确认。" },
  { t: "结案", en: "Closed", cat: "机构规范", d: "当前研究或管理任务按明确理由结束。资料继续保存，必要时可依据新证据重新启动。" },
  { t: "独立复核", en: "Independent review", cat: "机构规范", d: "由未参与原始采集的人员检查数据完整性、方法适配性、普通解释是否充分，以及结论是否超出证据。" },
  { t: "替代解释", en: "Alternative explanation", cat: "机构规范", d: "与主解释并列保存的更常规说明。必须同时登记支持与不支持的证据，不得只在结论中提及。" },
  { t: "反向暗室", en: "Inverse darkroom", cat: "本项目专用", d: "本项目保管构型的内部称谓：常规暗室隔绝光线以保护样本；反向暗室以不间断强光隔绝黑暗，以保护其他所有人。" },
  { t: "激活阈值", en: "Activation threshold", cat: "本项目专用", d: "10 lx。环境照度低于该值时，在已记录条件下项目立即进入激活状态；延迟测量上限 80 μs。" },
  { t: "逆向燃烧", en: "Inverse combustion", cat: "本项目专用", d: "1962 年内部工作组命名，指以光线缺失区域为反应对象的过程。名称保留以便检索，不作为机制表述。" },
  { t: "白质光", en: "White medium", cat: "本项目专用", d: "反应产物：不透明、无方向、不产生阴影的白色介质。不可与「强光」等同；其亮度可测，其性质不可测。" },
  { t: "暗耗", en: "Dark consumption", cat: "本项目专用", d: "反应期间消失的黑暗体积（估算值，单位 m³）。不对应任何已知守恒量的变动，故不折算能量当量。" },
  { t: "余后效应", en: "Afterglow residue", cat: "本项目专用", d: "反应终止后被扫过的表面保持可读亮度并缓慢衰减、期间不投射阴影的状态。与已知余辉材料不匹配。" },
  { t: "黎明方案", en: "Dawn protocol", cat: "本项目专用", d: "全部电源失效时向保管区自动投放镁基照明弹的末端手段。1968 年部署，从未触发。" },
  { t: "MK-IV", en: "Polarized goggles", cat: "本项目专用", d: "叠层偏振 + 液晶快门护目镜，OD 8+，失电默认全黑。防护目标是缩短目视时长，而非阻断光。" },
  { t: "双重覆盖", en: "Dual coverage", cat: "本项目专用", d: "1971 年起执行：单元内任一平方厘米、任一时刻至少由两个独立光源直接照射。" },
  { t: "换羽形态", en: "Moult morphology", cat: "本项目专用", d: "羽根断面的吸收形态。支持「曾附着于某生物体并自然脱落」的解释；使用该术语不等于确认主体存在。" },
  { t: "光之羽 / la Plume", en: "Feather of light", cat: "本项目专用", d: "1312 年圣奥贝尔《圣物清册》第三条对其的称呼。定冠词，小写。地方既有名称按规范保留。" },
  { t: "风险等级 R0–R3", en: "Risk class", cat: "风险与访问", d: "常规 / 注意 / 限制 / 紧急。按当前可接触条件下的现实后果与暴露可能性评估，不按未知程度评估。" },
  { t: "访问级别 L1–L3", en: "Access class", cat: "风险与访问", d: "内部 / 专项 / 受限。L3 不代表可读取全部材料；访问须同时满足级别、任务关系与有效期限。" },
  { t: "按需知悉", en: "Need to know", cat: "风险与访问", d: "管理职位不能自动绕过级别、任务关系与期限这三项条件。" },
  { t: "必要保密", en: "Necessary confidentiality", cat: "风险与访问", d: "保密服务于人员隐私、研究完整性、设施安全与具体风险控制，不服务于维持神秘感。可公开成果应经审查后发布。" },
  { t: "不适用", en: "Not applicable", cat: "机构规范", d: "字段确实与本项目无关时使用。与「未取得」（有该资料但尚未获得）严格区分，不得互相替代。" },
];

const CATS = ["全部", "机构规范", "本项目专用", "风险与访问"] as const;

export default function Glossary({ onNav }: { onNav: (id: string) => void }) {
  const [cat, setCat] = useState<(typeof CATS)[number]>("全部");
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const k = q.trim().toLowerCase();
    return TERMS.filter(
      (x) =>
        (cat === "全部" || x.cat === cat) &&
        (!k || `${x.t} ${x.en ?? ""} ${x.d}`.toLowerCase().includes(k))
    );
  }, [cat, q]);

  return (
    <div>
      <SectionHeading index="09" title="术语、引用与文档说明" en="TERMS & DOCUMENT CONTROL" access="L2" />

      <P>
        按《手册》术语与文书规范，准确的措辞是防止猜测逐渐变成「事实」的第一道措施。
        本节收录本项目记录中出现的术语，以及本离线副本的使用说明。术语定义与机构手册一致；「本项目专用」词条仅在本记录范围内有效。
      </P>

      <SubHead code="09.1" title="术语表" />
      <div className="my-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-[3px] border border-[var(--border2)] bg-[var(--panel)] px-3 py-2">
          <Search size={13} className="text-[var(--subtle)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="筛选术语，如「保管」「阈值」「L3」…"
            className="w-full bg-transparent text-[12.5px] text-[var(--text)] outline-none placeholder:text-[var(--subtle)]"
            aria-label="筛选术语"
          />
          {q && (
            <button onClick={() => setQ("")} aria-label="清除筛选" className="text-[var(--subtle)] hover:text-[var(--text)]">
              <X size={12} />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATS.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`preset-btn ${cat === c ? "on" : ""}`}>{c}</button>
          ))}
        </div>
      </div>

      <div className="rounded-[4px] border border-[var(--border)] bg-[var(--panel)] px-4 py-1">
        {rows.length === 0 && (
          <div className="py-10 text-center text-[12px] text-[var(--subtle)]">
            无匹配术语。试试「保管」「光」「风险」或清空筛选。
          </div>
        )}
        <dl className="m-0">
          {rows.map((x) => (
            <div key={x.t} className="term-row">
              <dt>
                {x.t}
                {x.en && <span className="mono text-[9px] font-normal tracking-[0.1em] text-[var(--subtle)]">{x.en}</span>}
                <span className="mono ml-auto text-[8.5px] tracking-[0.12em] text-[var(--subtle)]">{x.cat}</span>
              </dt>
              <dd>{x.d}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-2 text-[11px] text-[var(--subtle)]">
        共 {TERMS.length} 条 · 当前显示 {rows.length} 条
      </p>

      <SubHead code="09.2" title="关于本副本" />
      <Table
        head={["项目", "说明"]}
        rows={[
          ["文件", <span className="mono">{D.id} / v{D.version} / {D.date}</span>],
          ["性质", "IMS 项目记录（虚构机构与虚构记录，用于展示机构文书体例）"],
          ["影像", "本项目全部图版为示意性档案影像，非真实证据；图注中的采集条件说明用于演示《手册》记录规范"],
          ["数值", "照度、阈值、时间与体积依据给定基础设定；工程参数（功率、造价、年电费）为量级估算"],
          ["省略标记", "〔略·理由〕均注明保密理由与复核时间；悬停可查看。文中不设「未解释即危险」的默认推断"],
          ["离线副本", "包含本版全部章节，不自动获得未来更新；正式使用前应向登记部门核对有效版本"],
        ]}
      />

      <SubHead code="09.3" title="引用格式" />
      <Box kind="plain" label="标准引用（顶栏「引用」按钮可复制）">
        <span className="mono text-[12px] text-[var(--text)]">{D.id} / 章节标题 / v{D.version}</span>
        <span className="mt-2 block text-[11.5px] text-[var(--subtle)]">
          示例：{D.id} / 实际观测 · 激活行为及其解释 / v{D.version}。个人收藏、阅读位置与页面显示偏好仅用于阅览，不构成机构对人员身份、访问资格或任务授权的认证。
        </span>
      </Box>

      <SubHead code="09.4" title="完整阅读路径" />
      <div className="my-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {[
          { time: "20 MIN", title: "新进人员速览", desc: "登记页 → 保管条件 → 实际观测 · 激活 → 局限与决定", ids: ["registry", "custody", "behaviour", "decision"] },
          { time: "60 MIN", title: "安全审查", desc: "保管条件 → 研究方法 → 事件记录 → 风险判断", ids: ["custody", "methods", "event", "decision"] },
          { time: "FULL", title: "完整研读", desc: "按目录顺序通读，含 §06 §07 的 L3 材料", ids: ["registry", "custody", "object", "behaviour", "provenance", "methods", "event", "statements", "decision", "glossary"] },
        ].map((p) => (
          <div key={p.time} className="path-card">
            <span className="pc-time">{p.time}</span>
            <span className="pc-title">{p.title}</span>
            <span className="pc-desc">{p.desc}</span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {p.ids.map((id) => {
                const c = CHAPTERS.find((x) => x.id === id);
                if (!c) return null;
                return (
                  <button
                    key={id}
                    onClick={() => onNav(id)}
                    className="mono rounded-[2px] border border-[var(--border2)] px-1.5 py-0.5 text-[8.5px] tracking-[0.08em] text-[var(--muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]"
                    title={c.title}
                  >
                    §{c.num}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <Box kind="note" label="编制说明">
        本记录为虚构作品：IMS（超自然现象监察研究所）、FR-O-0007 及其全部人员、影像与事件均不存在。
        编写意图是演示一种「研究优先、界限清晰、保留反例」的机构文书体例——
        在这种体例里，最可怕的不是未知，而是我们为了安心而省略的那一句话。
      </Box>

      <DocEnd id="FR-O-0007 / §09 / v3.2 · 全卷终" />
    </div>
  );
}

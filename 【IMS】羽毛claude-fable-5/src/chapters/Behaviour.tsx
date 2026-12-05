import { SectionHeading, SubHead, Box, P, Quote, DocEnd, Table } from "../components/ui";
import DarkSim from "../components/DarkSim";

const LUX_REF = [
  ["正午直射阳光", "32,000 – 100,000", "保管单元运行区间的参照基准"],
  ["全阴天白昼", "≈ 1,000", "未观测到活动"],
  ["标准办公室", "≈ 500", "未观测到活动"],
  ["民用黄昏（日落后）", "≈ 10", "激活阈值 —— 本行以下禁止样本存在"],
  ["满月夜", "0.05 – 0.3", "作用半径约 120 m（1963 年数据外推）"],
  ["无月晴夜", "≈ 0.001", "作用半径接近记录上限 200 m"],
  ["封闭容器内部", "0", "1951 年保险柜事件（§05.1）"],
];

export default function Behaviour({ onBlackout }: { onBlackout: () => void }) {
  return (
    <div>
      <SectionHeading index="03" title="实际观测 · 激活行为及其解释" en="OBSERVATIONS · ACTIVATION & INTERPRETATION" access="L2" />

      <P>
        项目表现出一种被称为「光子置换」或「暗物质湮灭」的异常物理特性。两个名称均为 1960 年代美方工作组沿用的内部说法，
        与它们字面所指的物理过程无对应关系；按《手册》术语规范，本记录保留名称以便检索，但不将其作为机制表述。
      </P>

      <SubHead code="03.1" title="激活条件（已确认）" />
      <P>
        当环境光照低于 <span className="mono text-[var(--accent)]">10 lx</span> 时，项目立即激活。
        激活延迟的测量上限为 80 μs（2004 年高速光电测量，三台独立设备）。
        与常规光源不同，项目本身并不发光，也不产生热辐射。其作用机制是对其周围半径约 15 米至 200 米
        （范围取决于环境暗度）内的「黑暗」进行一种类似燃烧的剧烈化学反应。
      </P>

      <SubHead code="03.2" title="现象表现（已确认）" />
      <P>
        它将周围空间内光线缺失的区域（阴影 / 黑暗）作为「燃料」。黑暗被消耗时，会瞬间转化为一种不透明的、纯粹的白色高亮介质。
        这种白光不具备方向性，不产生阴影，且具有实体般的「厚重感」。
      </P>
      <P>
        以上三项描述中，前两项可由仪器复核：（1）无方向性——阵列式照度计在激活区内任意位置、任意朝向读数一致；
        （2）不产生阴影——置于激活区内的遮挡物背面照度与正面无差异。第三项「厚重感」为在场人员的主观一致描述（§07），
        <strong className="font-semibold text-[var(--text)]">作为经历记录，不作为物理性质登记</strong>。
        分光仪记录为全波段饱和，但传感器事后检测未受损——该现象按原样保存，不作解释。
      </P>
      <Box kind="plain" label="余后效应（已确认）">
        反应终止后，被白色介质覆盖过的表面在数小时内保持可读亮度并缓慢衰减，期间置于其上的物体不投射阴影。
        1963 年事件后，ST-11 B 区走廊的这一状态持续 41 h。衰减曲线与任何已知磷光、余辉材料均不匹配。
      </Box>

      <SubHead code="03.3" title="环境照度参照" />
      <Table
        head={["环境", "照度（lx）", "项目响应"]}
        rows={LUX_REF.map((r, i) => [
          <span className={i === 3 ? "font-semibold text-[var(--danger)]" : ""}>{r[0]}</span>,
          <span className="mono whitespace-nowrap">{r[1]}</span>,
          <span className={i === 3 ? "text-[var(--danger)]" : ""}>{r[2]}</span>,
        ])}
        hl={(i) => i === 3}
      />

      <SubHead code="03.4" title="照度—作用半径关系（回归曲线）" />
      <P>
        横轴为环境照度（对数坐标），纵轴为已记录的作用半径。曲线由 1963 年事件、1951 年保险柜事件与 2019 年低照度台架数据回归得到，
        阴影带为 95% 置信区间。10 lx 以上半径记为 0；<strong className="font-semibold text-[var(--text)]">曲线在 10 lx 处垂直截断</strong>——不是模型限制，是测量禁令。
      </P>
      <div className="my-6 overflow-hidden rounded-[4px] border border-[var(--border)] bg-[var(--panel)] p-4">
        <div className="mb-2 flex flex-wrap items-baseline gap-x-4">
          <span className="microlabel !text-[var(--accent)]">半径 r（m）对 log₁₀ 照度</span>
          <span className="mono ml-auto text-[9px] tracking-[0.1em] text-[var(--subtle)]">回归模型 v4.1 · 示意</span>
        </div>
        <svg viewBox="0 0 640 248" className="w-full" role="img" aria-label="作用半径随照度下降而增大的回归曲线；10 lx 以下为禁止设置的激活区">
          {/* 横向网格（半径刻度） */}
          {[0, 50, 100, 150, 200].map((v) => {
            const y = 196 - (v / 200) * 176;
            return (
              <g key={v}>
                <line x1={48} y1={y} x2={592} y2={y} stroke="var(--border)" strokeWidth="1" strokeDasharray="3 4" />
                <text x={40} y={y + 3} textAnchor="end" fill="var(--subtle)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">{v}</text>
              </g>
            );
          })}
          {/* 激活区：10 lx（x=320）右侧 */}
          <rect x={320} y={12} width={272} height={184} fill="var(--danger-bg)" />
          <line x1={320} y1={12} x2={320} y2={196} stroke="var(--danger)" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x={328} y={30} fill="var(--danger)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">激活区 &lt; 10 lx</text>
          <text x={328} y={43} fill="var(--danger)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" opacity="0.75">禁止设置样本</text>
          {/* 10 lx 以上：半径为零 */}
          <path d="M 56 196 L 316 196" fill="none" stroke="var(--accent)" strokeWidth="2" opacity="0.55" />
          {/* 置信带 */}
          <path d="M 320 192 L 350 172 L 380 146 L 410 118 L 440 92 L 470 70 L 500 50 L 530 33 L 560 20 L 592 12 L 592 34 L 560 42 L 530 56 L 500 74 L 470 95 L 440 118 L 410 143 L 380 168 L 350 190 L 320 196 Z" fill="var(--accent-bg)" />
          {/* 回归曲线 */}
          <path d="M 320 194 L 350 181 L 380 157 L 410 130 L 440 105 L 470 82 L 500 61 L 530 43 L 560 30 L 592 22" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
          {/* 数据点 */}
          <g>
            <circle cx={323} cy={192} r={3.4} fill="var(--accent)" />
            <text x={334} y={186} fill="var(--muted)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">2019 台架（9 lx · 15 m）</text>
          </g>
          <g>
            <circle cx={592} cy={22} r={3.4} fill="var(--accent)" />
            <text x={586} y={44} textAnchor="end" fill="var(--muted)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">1963 事件（≈0 lx · 190 m）</text>
          </g>
          {/* 坐标轴 */}
          <line x1={48} y1={196} x2={592} y2={196} stroke="var(--border2)" strokeWidth="1" />
          <line x1={48} y1={12} x2={48} y2={196} stroke="var(--border2)" strokeWidth="1" />
          {[{ x: 48, t: "10⁵" }, { x: 184, t: "10³" }, { x: 320, t: "10¹" }, { x: 456, t: "10⁻¹" }, { x: 592, t: "10⁻³" }].map((a) => (
            <text key={a.t} x={a.x} y={216} textAnchor="middle" fill={a.x === 320 ? "var(--danger)" : "var(--subtle)"} fontSize="9" fontFamily="IBM Plex Mono, monospace">{a.t}</text>
          ))}
          <text x={320} y={238} textAnchor="middle" fill="var(--subtle)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">环境照度（lx，对数）· 红色刻度为激活阈值</text>
          <text x={16} y={110} fill="var(--subtle)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace" transform="rotate(-90 16 110)" textAnchor="middle">作用半径（m）</text>
        </svg>
        <div className="mt-1 flex items-center gap-4">
          <span className="mono text-[8.5px] tracking-[0.1em] text-[var(--subtle)]">— 回归曲线</span>
          <span className="mono text-[8.5px] tracking-[0.1em] text-[var(--subtle)]">▮ 95% 置信带</span>
          <span className="mono ml-auto text-[8.5px] tracking-[0.1em] text-[var(--danger)]">▮ 激活区</span>
        </div>
      </div>

      <SubHead code="03.5" title="交互推演 · 保管失效模型（培训用）" />
      <P>
        以下模型基于 1963-02-23 事件遥测回归拟合，供新进人员建立量级直觉。拖动滑杆改变环境照度，观察激活半径与作用范围的变化。
        图示尺度不代表真实距离。
      </P>
      <DarkSim onBlackout={onBlackout} />

      <SubHead code="03.6" title="神经影像学发现（待复核）" />
      <P>
        长期接触者进行的核磁共振（fMRI）显示，长期处于其激活光芒下的人类，大脑的杏仁核（负责恐惧处理）会出现不可逆的萎缩，
        同时顶叶区域异常活跃。这并非辐射伤害。受试者普遍描述在接触光芒时感受到一种「绝对的、无法抗拒的秩序感」和「被审视的极度恐惧」。
      </P>
      <P>
        研究设计：1997–2014 年对 36 名在编人员（均知情同意，可随时撤回；3 人中途撤回，数据按其意愿销毁）的纵向随访。
        杏仁核体积年均变化 −2.3%；无剂量—响应关系，唯一显著预测变量为累计目视激活态秒数。
        该结果仅由一个研究站取得，样本量小，<strong className="font-semibold text-[var(--text)]">证据状态登记为「待复核」</strong>；
        监督委员会 2015 年起不再批准以取得新数据为目的的任何暴露，故独立复核只能依赖既有资料。
      </P>
      <Box kind="alt">
        替代解释：（a）长期高照度、高热负荷环境的一般性职业应激；（b）对本项目性质知情本身造成的预期效应；
        （c）1963 年事件亲历者占样本 22%，可能主导统计结果。对（a）已有对照组（ST-11 其他高照度岗位人员，无同类变化）；
        对（b）（c）尚不能排除。
      </Box>
      <Quote source="研究纪要 · 纵向随访结论段 · 2014" kind="原文">
        我们原以为恐惧中枢的萎缩意味着他们不再恐惧。随访问卷纠正了我们：他们的恐惧没有减少，只是不再需要那个器官。
        引用受试者 E-7 的原话——恐惧成了一种「常识」。
        <span className="mt-2 block text-[11.5px] text-[var(--subtle)]">研究者注：以上为研究者解释，随受访者原话一并保存，二者分列。</span>
      </Quote>

      <DocEnd id="FR-O-0007 / §03 / v3.2" />
    </div>
  );
}

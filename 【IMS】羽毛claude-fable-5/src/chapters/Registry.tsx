import { DOC_META as D, CHAPTERS } from "../data/chapters";
import { Fields, Box, Elide } from "../components/ui";
import LuxConsole from "../components/LuxConsole";
import specimenImg from "../assets/img/specimen.jpg";

export default function Registry({ onNav }: { onNav: (id: string) => void }) {
  return (
    <div>
      {/* ---------- 主视觉 ---------- */}
      <div className="hero-bleed relative -mx-6 -mt-8 mb-9 overflow-hidden border-b border-[var(--border)] sm:-mx-10 lg:-mx-14">
        <img
          src={specimenImg}
          alt="登记照：黑色检验台上的白色羽状样本，附比例尺"
          className="hero-img h-[420px] w-full object-cover sm:h-[470px]"
          style={{ objectPosition: "50% 38%" }}
        />
        <div className="print-hero-shade absolute inset-0" style={{ background: "linear-gradient(to top, var(--bg) 2%, rgba(10,11,13,0.2) 48%, rgba(10,11,13,0.55) 100%)" }} />
        <div className="hero-sheen" aria-hidden />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-5 sm:px-10 lg:px-14">
          <span className="mono text-[9.5px] tracking-[0.3em] text-[rgba(255,255,255,0.6)]">
            超自然现象监察研究所 · 项目记录
          </span>
          <span className="mono hidden text-[9.5px] tracking-[0.2em] text-[rgba(255,255,255,0.42)] sm:inline">
            责任设施 {D.facility.split(" ")[0]} · 版本 {D.version}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-6 pb-8 sm:px-10 lg:px-14">
          <div className="mono mb-3 text-[10px] tracking-[0.35em] text-[var(--accent)]">
            类型 O · 物品 / OBJECT · 来源 FR
          </div>
          <h1 className="m-0 flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <span className="mono text-[50px] font-medium leading-none tracking-[0.03em] text-white sm:text-[70px]" style={{ textShadow: "0 0 34px rgba(255,255,255,0.35)" }}>
              {D.id}
            </span>
            <span className="text-[19px] font-semibold tracking-[0.12em] text-[rgba(255,255,255,0.92)] sm:text-[23px]">
              {D.formalName}
            </span>
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-[13px] text-[rgba(255,255,255,0.7)]">
              内部简称「{D.shortName}」
            </span>
            <span className="mono text-[10px] tracking-[0.18em] text-[rgba(255,255,255,0.45)]">
              {D.formalNameEn}
            </span>
          </div>
        </div>
      </div>

      {/* ---------- 状态条 ---------- */}
      <div className="mb-8 flex flex-wrap gap-2.5">
        <span className="chip chip-accent">风险 {D.risk.code} · {D.risk.name} / {D.risk.en}</span>
        <span className="chip">证据状态 · {D.evidence}</span>
        <span className="chip">工作状态 · {D.work}（监测并行）</span>
        <span className="chip">访问 · {D.access}</span>
        <span className="chip">v{D.version} · {D.date}</span>
      </div>

      {/* ---------- 编号拆解 ---------- */}
      <div className="my-7 rounded-[4px] border border-[var(--border)] bg-[var(--panel2)] px-5 py-5">
        <div className="mb-4 flex items-baseline justify-between">
          <span className="microlabel text-[var(--accent)]!">统一编号 · CC-T-NNNN</span>
          <span className="mono text-[9px] tracking-[0.15em] text-[var(--subtle)]">依《手册》§项目分类与编号</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="id-seg" title="来源国家或地区代码（ISO 3166-1）。按发现地登记，不随保管地点变化。">
            <b>{D.idParts.cc}</b><small>来源 · 法国</small>
          </span>
          <span className="mono text-[22px] text-[var(--subtle)]">-</span>
          <span className="id-seg" title="主要研究类型。研究以可移动的物品或材料本身为核心。">
            <b>{D.idParts.t}</b><small>类型 · 物品</small>
          </span>
          <span className="mono text-[22px] text-[var(--subtle)]">-</span>
          <span className="id-seg" title="登记序号。同一代码与类型组合内从 0001 起递增。">
            <b>{D.idParts.n}</b><small>登记序号</small>
          </span>
          <div className="ml-auto max-w-[300px] text-[11.5px] leading-[1.85] text-[var(--muted)]">
            设施代码不写进项目号。本项目自 1944 年起历经两次美方体系登记，2026 年统一编号时由登记部门维护永久对应关系（见下）。
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-[var(--border)] pt-3">
          <span className="microlabel">前体系编号 →</span>
          {D.legacyIds.map((l) => (
            <span key={l} className="mono text-[10.5px] tracking-[0.06em] text-[var(--muted)]">{l}</span>
          ))}
        </div>
      </div>

      {/* ---------- 摘要（保留原始登记措辞） ---------- */}
      <p className="my-6 text-[15.5px] leading-[2.15] text-[var(--text)]">
        <span className="mono mr-3 text-[10px] tracking-[0.3em] text-[var(--accent)]">摘要</span>
        单体生物样本（羽状物）。1944 年 11 月自法国阿登地区回收，现封存于内华达州内利斯空军基地地下实验室。
        物品在环境光充足时未表现出任何可测活动；当环境照度低于 10 lx 时，在已记录的条件与范围内，
        周围空间发生被工作组称为「逆向燃烧」的高亮反应。反应机制尚不能用现有物理模型说明；
        本记录区分已观测的现象与仍待检验的解释，并保留替代解释（§03）。
      </p>

      <Fields
        cols={3}
        items={[
          { k: "发现地点（来源字段）", v: D.origin },
          { k: "当前位置（分别记录）", v: <>{D.facility}<br /><span className="text-[11.5px] text-[var(--muted)]">{D.facilityNote}</span></> },
          { k: "回收日期", v: <span className="mono">1944-11-21（CET）</span> },
          { k: "权属", v: D.ownership },
          { k: "返还条件", v: D.returnCond },
          { k: "标签", v: D.tags.join(" · ") },
          { k: "研究负责人", v: <>{D.lead.research} · <Elide reason="人员隐私" /></> },
          { k: "现场安全负责人", v: D.lead.safety },
          { k: "记录负责人", v: D.lead.records },
        ]}
      />

      <Box kind="plain" label="保管理念 · 摘自 ST-11 保管方案（1968）">
        本项目必须保存于「反向暗室」环境中——常规暗室隔绝光线以保护样本；本单元则以不间断的强光隔绝黑暗，
        <strong className="font-semibold text-[var(--text)]">以保护其他所有人</strong>。
        <span className="mt-2 block text-[11.5px] text-[var(--subtle)]">
          登记部门注：该表述保留自原始保管方案。按《手册》命名与语气规范，它属于内部说明而非风险结论；对应的正式风险判断见 §08。
        </span>
      </Box>

      {/* ---------- 遥测 ---------- */}
      <div className="mb-3 mt-10 flex items-baseline gap-4">
        <span className="microlabel text-[var(--accent)]!">ST-11 保管单元 · 监测指标（示意）</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>
      <LuxConsole />
      <p className="mt-2 text-[11px] leading-[1.8] text-[var(--subtle)]">
        图示为阅览器内生成的演示数据，用于说明监测指标与阈值关系；不连接真实遥测，示意尺度不代表真实读数。
      </p>

      {/* ---------- 阅读说明 ---------- */}
      <Box kind="safety" label="阅览说明 · 人员保障">
        §06、§07 含经知情同意保存的人员健康与体验资料，访问级别 L3。阅读后如出现对照明条件的持续性关注
        （如对关灯犹豫、认为房间局部「过暗」），请按《手册》培训与人员保障条款向所属单位报告。
        对可疑体验的报告先按事实记录，不预设报告者精神异常。
      </Box>

      {/* ---------- 阅读路径 ---------- */}
      <div className="mb-3 mt-10 flex items-baseline gap-4">
        <span className="microlabel text-[var(--accent)]!">阅读路径</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {[
          { time: "20 MIN", title: "首次接触", desc: "了解它是什么、为何亮着、为什么不能关灯", to: ["custody", "behaviour"] },
          { time: "60 MIN", title: "交叉核对", desc: "来源、方法、事件与人员影响", to: ["provenance", "methods", "event"] },
          { time: "完整", title: "全卷研读", desc: "含 L3 材料、风险判断与术语说明", to: ["statements", "decision", "glossary"] },
        ].map((p) => (
          <div key={p.time} className="path-card">
            <span className="pc-time">{p.time}</span>
            <span className="pc-title">{p.title}</span>
            <span className="pc-desc">{p.desc}</span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {p.to.map((id) => {
                const c = CHAPTERS.find((x) => x.id === id);
                if (!c) return null;
                return (
                  <button key={id} onClick={() => onNav(id)} title={c.title}
                    className="mono rounded-[2px] border border-[var(--border2)] px-1.5 py-0.5 text-[8.5px] tracking-[0.08em] text-[var(--muted)] transition-colors hover:border-[var(--accent-border)] hover:text-[var(--accent)]">
                    §{c.num}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* ---------- 目录 ---------- */}
      <div className="mb-3 mt-10 flex items-baseline gap-4">
        <span className="microlabel text-[var(--accent)]!">记录目录</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[4px] border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2">
        {CHAPTERS.filter((c) => c.id !== "registry").map((c) => (
          <button key={c.id} onClick={() => onNav(c.id)} className="group flex items-center gap-4 bg-[var(--panel)] px-5 py-4 text-left transition-colors hover:bg-[var(--panel2)]">
            <span className="mono text-[11px] tracking-[0.2em] text-[var(--accent)]">{c.num}</span>
            <span className="text-[13.5px] font-medium text-[var(--body)] transition-colors group-hover:text-[var(--text)]">{c.title}</span>
            <span className={`mono ml-auto text-[8.5px] tracking-[0.15em] ${c.access === "L3" ? "text-[var(--danger)]" : "text-[var(--subtle)]"}`}>{c.access}</span>
          </button>
        ))}
      </div>

      <div className="mt-10 border-t border-[var(--border)] pt-5 text-[11px] leading-[1.9] text-[var(--subtle)]">
        <span className="mono tracking-[0.1em]">文档控制：</span>
        文件 {D.id} · 版本 {D.version}（{D.date}）· 维护：文献与登记部 · 下次必要性复核 {D.nextReview}。
        引用格式：「{D.id} / 章节标题 / v{D.version}」。省略标记〔略·理由〕均注明保密理由与复核时间，悬停可查看。
      </div>
    </div>
  );
}

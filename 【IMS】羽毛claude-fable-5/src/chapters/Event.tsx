import { SectionHeading, SubHead, Box, P, Fields, Figure, Quote, DocEnd, Elide } from "../components/ui";
import Timeline from "../components/Timeline";
import cctvImg from "../assets/img/cctv.jpg";

const CASES = [
  { id: "病例 A", who: "值班工程师 · 断电时位于观察窗外 4 m", text: "裸眼直视白色介质约 9 s。视力无损。双眼在闭合、遮挡与夜间条件下所见为均匀亮白，持续至今。遮光训练无效，以持续低照度居住环境适应。本人陈述：「我没有失去黑夜。我只是终于看见黑夜底下原来垫着什么。」" },
  { id: "病例 B", who: "警卫 · 地表井口哨位", text: "目视「白柱」全程。此后报告持续性「被注视感」；妄想量表评分始终正常——他不认为有人在看他，他描述的是「被看着」是一种环境属性，像气温。自愿迁入无窗居住区，唯一要求：照明永不关闭。2001 年自然离世，终年 61 岁；遗嘱要求葬礼在正午举行。" },
  { id: "病例 C", who: "文书 · 160 m 外宿舍，就寝中", text: "睡眠中被白色介质覆盖，本人无记忆，无可检出损伤。此后 11 年每夜 03:14 醒来，坐起，面向方位角约 311°（经核验为保管单元方向）静坐至天亮，本人解释：「轮到我值班。」1974 年症状自行消失。开始与结束的原因均登记为「未取得」。" },
];

export default function Event() {
  return (
    <div>
      <SectionHeading index="06" title="事件记录 · 1963-02-23" en="EVENT RECORD · NELLIS BLACKOUT" access="L3" />

      <div className="mb-8 flex flex-wrap gap-2.5">
        <span className="chip chip-danger">当时风险判定 · R3 紧急（事后降级 R2）</span>
        <span className="chip">1963-02-23 · 02:17:40 PST（UTC−8）</span>
        <span className="chip">持续 11.4 s</span>
        <span className="chip">内部简称「十一秒」</span>
      </div>

      <P>
        样本转入内利斯第<Elide reason="设施安全" bar />号地下实验室后第 11 天。当夜气温 −14 °C。02:17:40 基地变电站一台主变压器因低温跳闸；
        备用柴油机组因燃油管路蜡化未能在额定 8 s 内接管。临时保管间（沿用洛斯阿拉莫斯标准：单路供电 + 柴油备份）完全黑暗，
        持续 <span className="mono text-[var(--danger)]">11.4 s</span>。
      </P>
      <Fields
        cols={4}
        items={[
          { k: "断电时长", v: <span className="mono">11.4 s</span> },
          { k: "实测作用半径", v: <span className="mono">≈ 190 m</span> },
          { k: "受影响体积（估）", v: <span className="mono">4.7 × 10⁵ m³</span> },
          { k: "能量当量", v: <span className="mono">不适用</span> },
        ]}
      />
      <Box kind="plain" label="关于「不适用」">
        热量计、剂量计、地震仪在 11.4 s 内均无读数。被消耗的「黑暗」不对应任何已知守恒量的变动。
        按《手册》术语规范，此处不写「无法计算」（暗示存在一个待算的量），写「不适用」。
      </Box>

      <SubHead code="06.1" title="经过" />
      <P>
        激活与断电同时发生。白色介质充满保管间后沿唯一的暗通路——电缆桥架与通风井——上行 87 m 抵达地表，外围哨所描述为「从地里长出来的白柱子」。
        半径约 190 m 内的黑暗区域（含建筑内部、储物柜内部、人员衣袋内部）同步转为高亮。
        02:17:51 飞轮试验机组（当时在调试）手动并网，照明恢复，反应即刻终止；白色介质无熄灭过程。
      </P>
      <Figure
        src={cctvImg}
        alt="1963 年监控截帧：地下走廊远端被不透明白光吞没，隐约可见扶手与人影轮廓"
        code="图版 06-A · B 区走廊"
        cond="1963 年 1 英寸磁带 · 2004 年数字化 · 保留原始噪点与扫描线 · 过曝区域经确认不含可恢复信号（并非信号损失，而是该区域当时不存在可记录的亮度差异）"
        caption={<>B 区走廊监控截帧（02:17:4<Elide reason="设施安全" bar />）。右侧为推进中的白色介质前沿。本帧为磁带上最后一个含阴影的画面。</>}
      />

      <SubHead code="06.2" title="逐秒记录" />
      <Timeline
        items={[
          { date: "02:17:40.0", title: "主变压器跳闸", body: "低温保护动作。保管间照明瞬时中断，环境照度由 84,300 lx 降至 0。", tone: "danger" },
          { date: "02:17:40.0", title: "激活", body: "与断电同刻，无可测延迟。监管磁带在下一帧即失去全部亮度差异。", tone: "danger" },
          { date: "02:17:42", title: "沿暗通路上行", body: "白色介质经电缆桥架与通风竖井上行 87 m。井口哨位目击「白柱」。", tone: "accent" },
          { date: "02:17:46", title: "外围记录中断", body: "半径约 190 m 内照度计全部读满量程；衣袋、抽屉、机柜内同步转为高亮。" },
          { date: "02:17:49", title: "柴油机组失败", body: "燃油管路蜡化，接管失败。值班工程师尝试手动启动未果。" },
          { date: "02:17:51", title: "飞轮机组手并", body: "试验中的飞轮机组手动并网，照明恢复；反应即刻终止，无衰减过程。", tone: "accent" },
          { date: "02:18:05", title: "首次人员清点", body: "在册 41 人全部回应。无人报告疼痛、灼伤或视力下降。" },
          { date: "03:14:00", title: "余后效应峰值", body: "B 区走廊持续自发光亮度约 120 lx，无阴影；持续 41 h 后消退。" },
        ]}
      />

      <SubHead code="06.3" title="人员影响" />
      <P>
        死亡 0；物理性伤害 0；下列资料经本人知情同意保存（病例 B 由遗嘱执行人同意）。按《手册》「区分经历与解释」，引号内为当事人原话。
      </P>
      <div className="my-6 space-y-4">
        {CASES.map((c) => (
          <div key={c.id} className="rounded-[4px] border border-[var(--border)] bg-[var(--panel)] px-5 py-4">
            <div className="mb-1.5 flex flex-wrap items-baseline gap-x-4">
              <span className="mono text-[11px] tracking-[0.18em] text-[var(--danger)]">{c.id}</span>
              <span className="text-[11.5px] text-[var(--subtle)]">{c.who}</span>
            </div>
            <p className="m-0 text-[13px] leading-[2] text-[var(--body)]">{c.text}</p>
          </div>
        ))}
      </div>

      <SubHead code="06.4" title="整改" />
      <P>
        本事件直接产生了 §01 的全部核心要素：三路独立电源与 40 ms 切换标准；专用保管单元立项（1968 启用）；
        以及末端手段「黎明方案」——在全部电源失效时向保管区自动投放镁基照明弹。该方案从未触发；照明弹每 36 个月更换，旧弹在地表引爆销毁。
        基地人员称那一天为「小白天」。
      </P>
      <Quote source="事件最终报告 · 结语 · 1963-04 · 美方记录，1979 年随移交归档" kind="原文">
        本次事件死亡人数为零。委员会留档一项共识，供后任引用：自本日起，不再把「没有死人」当作「没有伤害」。
        黑暗消失的那十一秒里，在场的每一个人都完好无损地失去了一些东西，而我们的词汇表至今没有给那些东西留出名字。
      </Quote>

      <DocEnd id="FR-O-0007 / §06 / v3.2 · L3" />
    </div>
  );
}

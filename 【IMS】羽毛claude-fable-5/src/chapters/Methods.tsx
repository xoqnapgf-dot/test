import { SectionHeading, SubHead, Box, P, Quote, DocEnd, Elide, Table } from "../components/ui";

export default function Methods() {
  return (
    <div>
      <SectionHeading index="05" title="采用方法与研究记录" en="METHODS & RESEARCH LOG" access="L2" />

      <P>
        完整研究日志共 1,204 项，存于 ST-11 登记室，调阅需研究负责人与记录负责人双签。
        以下为对保管条件或证据状态产生过直接影响的节点。1979 年前的记录由美方移交，方法学标准与 IMS 现行规范不一致，已在表中注明。
      </P>
      <Table
        head={["编号", "日期", "项目", "结果", "方法学备注"]}
        rows={[
          [<span className="mono text-[var(--accent)]">EXP-5108</span>, <span className="mono">1951-08</span>, "密闭存放（非实验，操作失误）", <span className="text-[var(--danger)]">事故</span>, "美方记录"],
          [<span className="mono text-[var(--accent)]">EXP-5804</span>, <span className="mono">1958-04</span>, "白色介质光谱测定", "无有效数据 · 全波段饱和", "美方记录 · 仪器校准记录缺失"],
          [<span className="mono text-[var(--accent)]">EXP-6511</span>, <span className="mono">1965-11</span>, "动物暴露（小鼠 ×24）", "生理无损 · 行为学改变（持续）", "美方记录 · 不符合 IMS 现行动物伦理，仅作历史资料保存"],
          [<span className="mono text-[var(--accent)]">EXP-8203</span>, <span className="mono">1982-03</span>, "电子显微结构分析（LLNL 合作）", "完成 · 改写材料学归属", "IMS 研究部委托 · 已独立复核"],
          [<span className="mono text-[var(--accent)]">EXP-9406</span>, <span className="mono">1994-06</span>, "激光切片取样", <span className="text-[var(--danger)]">事故中止</span>, "IMS · 变更管理失当，见 05.3"],
          [<span className="mono text-[var(--accent)]">STU-9714</span>, <span className="mono">1997–2014</span>, "在编人员 fMRI 纵向随访", "完成 · 待复核", "知情同意 · 可撤回 · 单站点"],
          [<span className="mono text-[var(--accent)]">PRP-1677</span>, <span className="mono">2016-07</span>, "提案：受控全暗环境上限测量", <span className="text-[var(--danger)]">否决</span>, "研究与安全负责人未达成一致"],
        ]}
      />

      <SubHead code="05.1" title="EXP-5108 · 1951 年保险柜事件" />
      <P>
        1951 年 8 月 14 日，洛斯阿拉莫斯附属库值班士官依贵重物品规程将样本锁入 Mosler 防火保险柜过夜。柜门闭合时，柜内约 0.14 m³ 的黑暗区域同时转为高亮；
        23:41 巡夜哨报告「保险柜在漏光」——白色介质自门缝与锁孔外渗，形态按描述「更像加压的液体」。
        士官开柜时未佩戴防护，右眼直视柜内。视力检查正常；此后右侧视野在闭眼、遮挡与夜间均呈均匀亮白，持续至其 1968 年退伍后的随访终止。
      </P>
      <Box kind="plain" label="物证">
        柜内壁呈均匀亮白。成分与光谱分析未检出沉积物或镀层；钢材本身无可测变化，表观反照率由 0.31 升至 0.97。
        该保险柜现存 ST-11 地下三层，作为新进人员安全培训的第一站。
      </Box>

      <SubHead code="05.2" title="EXP-6511 · 1965 年动物暴露" />
      <P>
        24 只小鼠在受控激活环境中暴露 72 h。全部存活，生理指标无异常。行为学：全部个体此后拒绝进入任何阴影区域（含巢箱、管道、同类身体下方），
        沿笼内照度最强路径活动，昼夜节律消失；末例于暴露后第 47 天死亡，登记死因「持续趋光性衰竭」。
        本实验不符合 IMS 现行动物研究伦理；资料按历史记录保存，不作为可引用的实验证据。
      </P>

      <SubHead code="05.3" title="EXP-9406 · 1994 年激光切片事故" />
      <P>
        为取得 DNA 测序样本，材料组以 50 W 切割激光对羽轴根部取样。激光对样本本身无作用（预期内）；
        未在预期内的是：光束穿过洁净室空气时，悬浮微粒在光路边缘投下尺度数十微米的微型阴影。
        反应持续不足 1 ms，显微镜物镜组气化，洁净室正压系统将金属蒸气送入三层楼的通风管。无人受伤。
      </P>
      <Box kind="note" label="变更管理复盘">
        方案未将「激光光路自身产生的阴影」列入风险项——这不是设备故障，而是方案设计阶段未把 §03.1 的条件推到字面含义的尽头。
        复盘按《手册》「管理变更」条款记录批准人与原因；责任不在操作员。
      </Box>
      <Quote source="EXP-9406 事故复盘 · 建议书 · 1994-06-30" kind="原文">
        建议停止一切试图从项目样本上切片进行 DNA 测序的尝试。上次尝试使用激光切割时，激光束产生的微小阴影导致显微镜镜头瞬间气化。
        我们必须承认，这片羽毛原本所属的生物（如果它存在的话），其生理机制完全违背了我们对光影物理学的理解。
      </Quote>

      <SubHead code="05.4" title="PRP-1677 · 2016 年被否决的提案" />
      <P>
        理论组提案：在深层矿井的受控全暗环境中短时激发项目，测定作用半径与反应速率的真实上限（现有 200 m 数据来自事故观测，置信度不足）。
        技术评审通过；在研究负责人与安全负责人联签阶段，安全负责人行使否决权。否决批注为手写，影印存档：
      </P>
      <div className="my-7 rounded-[4px] border border-dashed border-[var(--danger-border)] bg-[var(--danger-bg)] px-6 py-5">
        <div className="microlabel mb-3 text-[var(--danger)]!">批注影印件 · PRP-1677 末页</div>
        <span className="handwrite text-[18px] leading-[2]">
          否决。我们不需要知道它的上限。<br />
          知道上限的那一天，上限就成了别人的问题。
        </span>
        <div className="mono mt-3 text-[10px] tracking-[0.15em] text-[var(--subtle)]">
          —— ST-11 安全负责人 · <Elide reason="人员隐私" /> · 2016-07-22
        </div>
      </div>
      <Box kind="minority">
        理论组少数意见（随否决决定保存）：不测量上限，等于把 R2 等级建立在一次 1963 年的事故外推上。
        《手册》要求资料不足时增加保护余量并注明不确定性——我们做到了前半句，但「注明不确定性」不应成为永远不去消除它的理由。
      </Box>

      <DocEnd id="FR-O-0007 / §05 / v3.2" />
    </div>
  );
}

import { SectionHeading, SubHead, Box, P, Fields, Figure, Quote, DocEnd, Elide, Table } from "../components/ui";
import EntryChecklist from "../components/EntryChecklist";
import LightingBudget from "../components/LightingBudget";
import containmentImg from "../assets/img/containment.jpg";
import gogglesImg from "../assets/img/goggles.jpg";
import sectionImg from "../assets/img/section.jpg";
import checklistPhoto from "../assets/img/checklist-photo.jpg";

export default function Custody() {
  return (
    <div>
      <SectionHeading index="01" title="保管条件与安全措施" en="CUSTODY CONDITIONS & SAFETY" access="L2" />

      <P>
        本节为《手册》「受托保管」决定所要求的保管条件、检查周期与返还条件记录。
        保管单元位于 ST-11（内利斯空军基地第<Elide reason="设施安全" bar />号地下实验室）地下 87 m，
        为半径 9 m 的圆形腔室，墙面、地面与顶面覆硫酸钡高反射涂层（实测反射率 0.96），
        腔内无内角几何。1968 年启用时镌于入口的说明牌保留至今：
      </P>
      <Quote source="ST-11 保管单元入口说明牌 · 1968" kind="原文">
        <span className="text-[16px] tracking-[0.08em]">
          此处之内，不设阴影。<br />
          <span className="mono text-[11px] text-[var(--subtle)]">WITHIN THESE WALLS, NO SHADOW IS KEPT.</span>
        </span>
      </Quote>

      <Figure
        src={containmentImg}
        alt="保管单元内部：被泛光灯阵完全照亮的圆形腔室，中央基座上为透明样本罩"
        code="图版 01-A · 保管单元"
        cond="2019-03 检修期 · 数码 · 曝光 −3EV 以保留细节 · 未作局部修饰 · 画面中无阴影为验收指标而非后期结果"
        caption={<>保管单元内部。中央基座上为常开式透明样本罩（无盖、无底托阴影）。</>}
      />

      <SubHead code="01.1" title="单元构型" />
      <Figure
        src={sectionImg}
        alt="1968 年工程剖面图：地下圆形腔室、灯阵、通风竖井与中央基座"
        code="图版 01-C · 工程剖面"
        cond="1968 年建工组制图 · 描图纸墨线 + 淡彩 · 1987 年缩微胶片翻拍 · 图中光束为制图表达，非实测照度分布"
        caption={
          <>
            保管单元 LF-<Elide reason="设施安全" bar /> 剖面与平面（1968）。腔室顶部距地表 87 m；通风竖井与电缆桥架为仅有的两条暗通路，1963 年事件后均加装常明照明。
            按《手册》文书规范：<strong className="font-semibold text-[var(--text)]">图示不是建筑施工图，示意尺度不能当作真实距离</strong>。
          </>
        }
      />

      <SubHead code="01.2" title="光照维持" />
      <P>
        收容单元内部必须保持全天候高强度照明，<strong className="font-semibold text-[var(--text)]">中心光照强度不得低于 80,000 lx</strong>（相当于直射阳光）。
        系统需配备三路独立备用电源。只要环境光强度维持在阈值以上，项目将保持惰性物理状态。
      </P>
      <Fields
        cols={4}
        items={[
          { k: "中心照度下限", v: <span className="mono">80,000 lx</span> },
          { k: "实际运行区间", v: <span className="mono">82,000 – 96,000 lx</span> },
          { k: "光源构成", v: "216 盏金卤灯 + 固态光源混合阵列 · N+2 冗余" },
          { k: "电源", v: "A 市电 · B 柴油机组 · C 飞轮 UPS · 切换 ≤ 40 ms" },
        ]}
      />
      <Box kind="plain" label="检查周期">
        照度：连续遥测，任一探头低于 85,000 lx 即告警；灯具：逐盏热替换，禁止分区断电；电源：A/B/C 每月带载切换演练一次；
        涂层反射率：每 12 个月复测。1971 年起执行「双重覆盖」原则——腔内任一平方厘米在任一时刻至少被两个独立光源直接照射。
      </Box>

      <SubHead code="01.3" title="照明预算推演" />
      <P>
        照明是本项目最主要、也最容易被忽略的保管成本。下方推演把「一道下限」翻译成可核对的工程量：
        拖动滑块改变中心照度设定，观察灯具数量、电功率、散热负荷与年度电费的联动。默认值 80,000 lx 即《手册》下限。
      </P>
      <LightingBudget />
      <p className="mt-2 text-[11px] leading-[1.8] text-[var(--subtle)]">
        模型假设：单个灯位（整灯 + 驱动 + 就地整流）总输入 5.2 kW，对 9 m 半径腔室中心的有效贡献约 750 lx；
        双重覆盖 ×2，另加 N+2 冗余；散热含冷冻水循环泵组，系数 1.07；电价按 0.11 USD/kWh。
        校验点：80,000 lx → 216 个灯位、约 1.12 MW 电功率、1.20 MW 散热，与本节前文的运行记录一致。
        其余数值为估算，用于说明量级，不作为采购依据。
      </p>

      <SubHead code="01.4" title="视觉防护" />
      <P>
        进入收容单元的人员必须佩戴定制的 MK-IV 偏光护目镜。严禁在未佩戴防护具的情况下直视处于「激活态」的项目。
      </P>
      <P>
        需说明防护依据：历次激活期间未记录到任何光学性视网膜损伤（§06 病例均视力正常）；
        MK-IV（叠层偏振 + 液晶快门，OD 8+，失电默认全黑）的设定目标是<strong className="font-semibold text-[var(--text)]">降低目视激活态的累计时长</strong>——
        这是 §03.5 神经影像学发现中唯一与结果相关的变量。护目镜不能消除暴露，只能缩短它。
      </P>
      <Figure
        src={gogglesImg}
        alt="MK-IV 偏光护目镜：厚重的叠层暗色镜片与帆布束带"
        code="图版 01-B · MK-IV"
        maxH={380}
        cond="2017-11 装备部登记照 · 棚拍 · 色彩校正至 D65 · 镜片第 7 层技术来源受外部协议约束，不在本记录说明"
        caption={<>MK-IV 偏光护目镜，第 4 代（1987 年定型）。镜片共 11 层。</>}
      />

      <SubHead code="01.5" title="进入前核查（演示）" />
      <Figure
        src={checklistPhoto}
        alt="走廊中一名身着白色防尘服、佩戴黑色叠层护目镜的技术人员，门口溢出强烈的白光"
        code="图版 01-D · B-3 走廊"
        cond="1986-04-14 · 彩色负片 · 2009 年扫描 · 闪光灯关闭 · 门内白光为现场光源，地面无投影（未作修饰）"
        caption={
          <>
            B-3 走廊，进入前最后一道门。门框标牌：「POLARIZED GOGGLES MANDATORY」。注意地面——
            <strong className="font-semibold text-[var(--text)]">如此强度的门口光源本应投下人影，画面里没有</strong>。摄影组在冲洗记录中写下：「不是曝光问题，是当时就没有。」
          </>
        }
      />
      <P>
        下列四项为每次进入前的固定核查。演示一遍，帮助记住顺序——在单元门口，你不会有时间回忆文档。
      </P>
      <EntryChecklist />

      <SubHead code="01.6" title="黑暗禁令" />
      <Box kind="safety" label="禁止事项 · 无例外条款">
        严禁将项目置于任何形式的封闭黑暗容器中。任何试图通过物理遮盖（如在此项目上覆盖黑布）来制造阴影的行为，都将导致瞬间的高能反应。
        <span className="mt-2 block text-[12px] text-[var(--muted)]">
          依据：1944-11-21 军毯事件、1951-08-14 保险柜事件、1994-06 激光切片事件（§05）。本条自 1951 年设立，无批准中的例外申请。
        </span>
      </Box>

      <SubHead code="01.7" title="转运" />
      <P>
        历史上共两次转运（1945、1963），均使用敞开或全透明正压容器，仅在晴天正午时段进行，随行移动照明总功率 ≥ 400 kW。
        1963 年由洛斯阿拉莫斯附属库至内利斯的 14 小时陆路转运，车队在沙漠中维持半径约 60 m 的持续照明区。
        现行安排：除非接收方具备满足本节全部条件的设施，否则不再转运。这也是返还条件至今无法满足的原因（§00）。
      </P>

      <SubHead code="01.8" title="人员安排" />
      <Table
        head={["项目", "限值", "依据"]}
        rows={[
          ["单次驻留", <span className="mono">≤ 20 min</span>, "照度与热负荷职业限值"],
          ["月累计驻留", <span className="mono">≤ 3 h</span>, "§03.5 剂量—无关、时长—相关的发现"],
          ["激活态环境驻留", <span className="mono">0</span>, "安全负责人否决权"],
          ["心理评估", "每周问卷 · 每季度结构化访谈", "《手册》培训与人员保障"],
          ["轮岗", "连续在岗 24 个月后调离 ≥ 12 个月", "ST-11 研究与安全负责人共同批准"],
        ]}
      />
      <P>
        季度评估中设「凝视倾向」项。以下任一情形触发强制休整：主动申请延长驻留；作业中面向样本静立 ≥ 30 s；
        在「你是否对黑暗感到不安」一栏填写「黑暗应当感到不安」或语义等价表述。
        最后一项自 2003 年至今在问卷中出现 <span className="mono">17</span> 次，来自 17 名互不相识的人员。
        该统计按事实保存，不作成因推断。
      </P>

      <Box kind="minority">
        设施与保障部（2022 年复核意见）：现行照明功率 1.2 MW，年耗电约相当于一座 3,000 人的小镇。
        「只要黑暗不存在，它就只是一根羽毛」是成立的，但《手册》要求长期任务按周期复核必要性，而不是因为已有预算与设施而永久延续。
        本意见随正式结论保存；正式结论见 §08。
      </Box>

      <DocEnd id="FR-O-0007 / §01 / v3.2" />
    </div>
  );
}

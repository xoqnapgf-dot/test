import { SectionHeading, SubHead, Box, P, Fields, Figure, DocEnd, Elide, Table } from "../components/ui";
import semImg from "../assets/img/sem.jpg";
import micrographImg from "../assets/img/micrograph.jpg";

export default function ObjectObs() {
  return (
    <div>
      <SectionHeading index="02" title="实际观测 · 物品本体" en="OBSERVATIONS · THE OBJECT" access="L2" />

      <P>
        项目外观表现为一根长度约 45 厘米的白色羽毛，具有典型的鸟类飞羽特征，但经 1982 年劳伦斯利弗莫尔国家实验室（LLNL）的电子显微镜分析，
        其微观结构不属于地球已知的任何生物纲目。
      </P>
      <Fields
        cols={4}
        items={[
          { k: "全长 / 最大宽", v: <span className="mono">445 mm / 62 mm</span> },
          { k: "质量", v: <span className="mono">9.0712 g（1947–2025 共 61 次称量，无变化）</span> },
          { k: "表观反照率", v: <span className="mono">&gt; 0.9993（积分球测量上限）</span> },
          { k: "表面温度", v: "与环境温度差 ≤ 0.01 K（全部记录）" },
        ]}
      />

      <SubHead code="02.1" title="材质构成（LLNL 合作分析 · 1982）" />
      <P>
        其主要成分并非角蛋白，而是一种类似于结晶硅与未知高分子聚合物的混合体。该物质具有极高的抗损性，自 1944 年发现至今，
        未表现出任何氧化、腐烂或物理磨损迹象。
      </P>
      <P>
        电镜下，有机纤维束在约 400 nm 尺度上无过渡地接续为六方晶格，未观察到界面层或缺陷带；结构呈自相似，在仪器分辨极限内至少重复 11 级。
        LLNL 执笔人在非正式附页中写道：「它在每一个放大倍数下都长得一样。」该句按原文保存，不构成结论。
      </P>
      <Figure
        src={semImg}
        alt="扫描电镜照片：有机纤维无过渡地接续为六方晶格的分形结构"
        code="图版 02-A · SEM ×47,000"
        cond="LLNL 1982-03 · 样品编号 LL-82-〔略·外部协议〕· 二次电子像 · 加速电压 15 kV · 原始底片扫描，未增强"
        caption={<>羽小枝「断面」电镜像。箭头处为有机—晶体接续带。注：所谓断面并非切割所得（本物品无法切割，见 §05），而是该处结构本身呈开放形态。</>}
      />

      <SubHead code="02.2" title="偏光显微观察" />
      <P>
        与 SEM 的灰度结构像不同，偏光显微给出的是材料在可见光下的行为：羽小枝呈半透明片层，边缘出现窄带虹彩。
        该类干涉色在 2011 年之前一直被归因于镀膜或污染；清洗与刮擦后仍在下一次观察中复现，且色序固定、不随观察角度漂移。
        光学组据此在 2016 年删去「表面处理」这一替代解释——这是本项目少数被<strong className="font-semibold text-[var(--text)]">主动排除</strong>的替代解释之一。
      </P>
      <Figure
        src={micrographImg}
        alt="偏光显微照片：半透明羽小枝片层与边缘虹彩干涉色"
        code="图版 02-B · 偏光显微 ×240"
        cond="2013-09 · 正交偏振 + 云母补偿器 · 透射光 · 视场直径 1.4 mm · 色彩未调整"
        caption={
          <>
            羽小枝片层与钩连结构。边缘彩虹带为干涉色。登记员注：<strong className="font-semibold text-[var(--text)]">「像羽毛」与「是羽毛」是两件事</strong>——
            本图支持前者，形态数据支持后者，材料数据同时反对两者。三者并列保存，不予合并。
          </>
        }
      />

      <SubHead code="02.3" title="抗损性测试汇总" />
      <Table
        head={["年份", "方法", "结果", "备注"]}
        rows={[
          ["1948", "金刚石划痕", "无痕", "AEC 特殊材料处"],
          ["1958", "10 kN 持续压载 72 h", "无应变读数", "—"],
          ["1965", "3,200 °C 电弧", "表面温度不变", "热电偶复核两次"],
          ["1976", "氢氟酸浸泡 720 h", "无变化", "酸液纯度上升，原因未定"],
          ["1988", "超高压水刀", "无变形", "—"],
          ["1994", "50 W 切割激光", <span className="text-[var(--danger)]">事故中止</span>, "见 §05.3 · 此后停止损伤性测试"],
        ]}
      />

      <SubHead code="02.4" title="光学性质" />
      <P>
        需澄清：<strong className="font-semibold text-[var(--text)]">项目本身并不发光，也不产生热辐射</strong>。
        红外波段与背景不可分辨；可见光下的反照率曲线在全谱上平直，贴近理论上限。
        光学组 1988 年报告的措辞：「『白』是对它的行为所能给出的最大近似。」
      </P>
      <P>
        样本表面不积尘。高速摄影（2011）显示落上的颗粒在 2–6 s 内离开表面，未检出静电或气流作用。
        <strong className="font-semibold text-[var(--text)]">观测与解释分列</strong>：观测为「颗粒离开」；
        机制一栏登记为「未取得」。
      </P>

      <SubHead code="02.5" title="分类学备注" />
      <P>
        研究部将本项目登记为「单体生物样本」而非一般材料，依据是结构中存在羽髓腔与羽轴营养孔的解剖学对应物，
        且羽根断面呈换羽期的典型吸收形态——即它<strong className="font-semibold text-[var(--text)]">曾附着于某一生物体，并自然脱落</strong>。
        类型字段仍按《手册》登记为 O · 物品：研究以可移动的物品本身为核心，「生物样本」作为标签保存。
      </P>
      <Box kind="alt">
        对「自然脱落」的替代解释：（a）羽根形态为人工加工模仿；（b）该形态在本材料中为固有生长结构而非换羽痕迹。
        1982 年与 2009 年两次复核均未能在（a）（b）与主解释之间作出区分。当前登记：<span className="mono">尚不能区分</span>。
      </Box>
      <Box kind="minority">
        研究部材料组少数意见（2009）：既然物品的材料学归属已无法用地球生物学说明，「换羽」一词隐含了一个我们没有证据的主体。
        建议记录为「根部呈吸收形态」，不写「换羽」。多数意见认为保留解剖学术语有助于检索。两种写法同时保存。
      </Box>

      <p className="text-[12px] leading-[1.9] text-[var(--subtle)]">
        字段「原生物体」：<span className="mono">未取得</span>。字段「同类样本」：<span className="mono">未取得</span>（跨区域检索 ZZ-O 类目，无匹配）。
        责任复核人：研究部 · <Elide reason="人员隐私" />。
      </p>

      <DocEnd id="FR-O-0007 / §02 / v3.2" />
    </div>
  );
}

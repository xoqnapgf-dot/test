# RESEARCH_NOTES.md（考据底稿 · 不进入成品构建）

> 原则：每条一行，写清事实或数字与来源链接；未核实标「待核」；文本推论标「推论」。成品中的所有定理、年份、人名、典籍出处与评级规则均从此底稿提取。

## 一、集合论与大基数定理

- **康托尔定理（Cantor's Theorem, 1891）**：对任意集合 $X$，不存在满射 $f: X \to \mathcal{P}(X)$，故 $|X| < |\mathcal{P}(X)| = 2^{|X|}$；对角集构造为 $D = \{x \in X : x \notin f(x)\}$。 | 经典基础定理；参见 https://arxiv.org/html/2401.07346v1
- **连续统基数 $\mathfrak{c} = 2^{\aleph_0} = \beth_1$**：自然数集幂集的基数等于实数集基数；$\beth_0 = \aleph_0$，$\beth_{\alpha+1} = 2^{\beth_\alpha}$；在 ZFC 中 CH（$2^{\aleph_0} = \aleph_1$）与 GCH 均独立不可判定。 | 来源：https://arxiv.org/html/2401.07346v1
- **弱不可达基数（Weakly inaccessible cardinal）**：不可数、正则（$\mathrm{cf}(\kappa)=\kappa$）且为弱极限基数（$\forall \lambda < \kappa, \lambda^+ < \kappa$）；由 Felix Hausdorff 于 **1908 年**引入。 | 来源：https://en.wikipedia.org/wiki/Inaccessible_cardinal ；https://arxiv.org/html/1010.1956
- **强不可达基数（Strongly inaccessible cardinal）**：不可数、正则且为强极限基数（$\forall \lambda < \kappa, 2^\lambda < \kappa$）；由 Wacław Sierpiński & Alfred Tarski（**1930**）与 Ernst Zermelo（**1930**，称 *Grenzzahlen*）引入。自约 1950 年起"不可达基数"通常默认指强不可达基数。若 $\kappa$ 强不可达，则 $V_\kappa$ 是 ZFC 的标准模型（对应格罗滕迪克宇宙 Grothendieck universe）。 | 来源：https://en.wikipedia.org/wiki/Inaccessible_cardinal ；https://arxiv.org/html/1010.1956
- **马洛基数（Mahlo cardinal）**：Paul Mahlo 于 **1911–1913 年**研究。弱马洛指正则基数且其下正则基数构成驻集（stationary set，与每个闭无界集 club 相交）；（强）马洛指强不可达基数且其下强不可达基数构成驻集。每个马洛基数都是不可达、超不可达的极限。 | 来源：https://arxiv.org/html/1010.1956 ；https://en.wikipedia.org/wiki/Inaccessible_cardinal
- **弱紧致基数（Weakly compact cardinal）**：由 Paul Erdős & Alfred Tarski（**1961**，*Essays on the foundations of mathematics*, pp. 50–82）系统研究并奠基（早期 1943 年涉及无穷逻辑与划分性质，1961/1962 年 Tarski 与 Hanf 正式发展）。 | 来源：https://www.wikiwand.com/en/articles/Weakly_compact_cardinal ；https://neugierde.github.io/cantors-attic/Weakly_compact
- **弱紧致基数的等价刻画（对不可数基数 $\kappa$）**：
  1. **二染色划分性质（Ramsey 推广）**：$\kappa \to (\kappa)^2_2$，即对任意 $f: [\kappa]^2 \to \{0,1\}$，存在大小为 $\kappa$ 的齐次集 $H \subseteq \kappa$ 使得 $f \upharpoonright [H]^2$ 为常数。
  2. **$\Pi^1_1$-不可描述性（$\Pi^1_1$-indescribable）**：对任意 $\Pi^1_1$ 句子 $\varphi$ 与任意参数 $A \subseteq V_\kappa$，若 $\langle V_\kappa, \in, A \rangle \models \varphi$，则存在 $\alpha < \kappa$ 使得 $\langle V_\alpha, \in, A \cap V_\alpha \rangle \models \varphi$（事实上这样的 $\alpha$ 构成 $\kappa$ 的驻集，且反射到不可达基数上）。
  3. **树性质 + 不可达**：$\kappa$ 强不可达，且每棵 $\kappa$-树（高度 $\kappa$、每层大小 $<\kappa$）必有长度为 $\kappa$ 的共尾支路。
  4. **无穷逻辑 $\mathcal{L}_{\kappa,\kappa}$ 弱紧致性**：对强不可达 $\kappa$，大小 $\le \kappa$ 且每个大小 $<\kappa$ 的子集都可满足的 $\mathcal{L}_{\kappa,\kappa}$ 理论可满足。
  5. **扩张性质（Extension property）**：对任意 $A \subseteq V_\kappa$，存在真扩张 $V_\kappa$ 的传递结构 $W$ 与 $A^* \subseteq W$ 使 $\langle V_\kappa, \in, A \rangle \prec \langle W, \in, A^* \rangle$。
  6. **滤子判定**：对任意大小为 $\kappa$ 的 $\mathcal{P}(\kappa)$ 子族 $S$，存在非平凡 $\kappa$-完备滤子 $F$ 判定 $S$ 中每个集合。 | 来源：https://neugierde.github.io/cantors-attic/Weakly_compact ；https://www.wikiwand.com/en/articles/Weakly_compact_cardinal
- **不可描述基数（Indescribable cardinals）**：由 William P. Hanf & Dana S. Scott 于 **1961 年**引入（*Notices of the AMS*, 8: 445）。$\Pi^0_n$-不可描述（对所有正整数 $n$）$\iff$ $\Sigma^1_1$-不可描述 $\iff$ 强不可达；$\Pi^1_1$-不可描述 $\iff$ 弱紧致；$\Sigma^1_{n+1}$-不可描述 $\iff$ $\Pi^1_n$-不可描述。对所有正整数 $m, n$ 均 $\Pi^n_m$-不可描述者称为**完全不可描述基数（totally indescribable）**。 | 来源：https://en.wikipedia.org/wiki/Totally_indescribable_cardinal
- **弱紧致基数的下界性质**：每个弱紧致基数都是马洛基数，且其下方马洛基数（以及强不可达基数）构成驻集；也是极大马洛（greatly Mahlo）基数的极限。 | 来源：https://www.wikiwand.com/en/articles/Weakly_compact_cardinal ；https://mathoverflow.net/questions/219132/ordering-of-large-cardinals-by-cardinality
- **微妙基数（Subtle cardinal）**：由 Ronald Jensen & Kenneth Kunen 于 **1969 年**（未刊手稿 *Some Combinatorial Properties of L and V*）引入。不可数正则基数 $\kappa$ 是微妙基数，当且仅当对任意序列 $\langle A_\alpha : \alpha < \kappa \rangle$（其中 $A_\alpha \subseteq \alpha$）与任意闭无界集（club）$C \subseteq \kappa$，存在 $\alpha < \beta$ 在 $C$ 中使得 $A_\beta \cap \alpha = A_\alpha$。 | 来源：https://neugierde.github.io/cantors-attic/Ineffable ；https://arxiv.org/pdf/2210.07120
- **微妙基数的关键反直觉事实**：
  1. 每个微妙基数都是强不可达基数，且其下方的**完全不可描述基数（totally indescribable）构成驻集**（从而弱紧致基数也构成驻集），相容性强度严格高于完全不可描述基数（Baumgartner 1975）。
  2. **但最小的微妙基数本身不是弱紧致基数**！因为"是微妙基数"的反面可被 $\Pi^1_1$ 句子刻画，故最小微妙基数是 $\Pi^1_1$-可描述的。
  3. 每个微妙基数都满足菱形原理 $\diamondsuit_\kappa$（Jensen–Kunen 1969）。 | 来源：https://neugierde.github.io/cantors-attic/Ineffable ；https://ar5iv.labs.arxiv.org/html/1907.13540 ；https://arxiv.org/pdf/2210.07120
- **殆不可言说基数 / 弱不可言说基数（Almost ineffable / Weakly ineffable cardinal）**：Jensen & Kunen（1969）引入。不可数正则基数 $\kappa$ 殆不可言说，当且仅当对任意序列 $\langle A_\alpha \subseteq \alpha : \alpha < \kappa \rangle$，存在 $A \subseteq \kappa$ 使得 $\{\alpha < \kappa : A \cap \alpha = A_\alpha\}$ 大小为 $\kappa$（等价于存在大小 $\kappa$ 的相干集 $S \subseteq \kappa$ 使对 $\delta_1 < \delta_2 \in S$ 有 $A_{\delta_1} = A_{\delta_2} \cap \delta_1$）。每个殆不可言说基数都是微妙基数，且其下微妙基数构成驻集；但最小殆不可言说基数是 $\Pi^1_2$-可描述的。 | 来源：https://en.wikipedia.org/wiki/Almost_ineffable_cardinal ；https://neugierde.github.io/cantors-attic/Ineffable
- **不可言说基数（Ineffable cardinal）**：Jensen & Kunen（1969）引入。对不可数正则基数 $\kappa$，以下等价：
  1. **相干序列 / 全书刻画**：对任意序列 $\langle A_\alpha \subseteq \alpha : \alpha < \kappa \rangle$，存在 $A \subseteq \kappa$ 使得 $\{\alpha < \kappa : A \cap \alpha = A_\alpha\}$ 是 $\kappa$ 的**驻集（stationary set）**。
  2. **驻齐次二染色刻画**：对任意 $f: [\kappa]^2 \to \{0,1\}$，存在**驻的**齐次集 $H \subseteq \kappa$ 使 $f \upharpoonright [H]^2$ 为常数。（直接强化弱紧致基数只要求 $|H|=\kappa$ 的条件！）
  3. **正规滤子判定**：对任意大小为 $\kappa$ 的 $\mathcal{P}(\kappa)$ 子族 $S$，存在**正规（对角交封闭）**非平凡 $\kappa$-完备滤子 $F$ 判定 $S$。 | 来源：https://en.wikipedia.org/wiki/Almost_ineffable_cardinal ；https://neugierde.github.io/cantors-attic/Ineffable
- **不可言说基数的强度与性质**：
  1. 不可言说基数是 **$\Pi^1_2$-不可描述基数**（Jensen–Kunen 1969），从而也是 $\Pi^1_1$-不可描述（弱紧致）的。
  2. 其下方**殆不可言说基数、微妙基数、完全不可描述基数、弱紧致基数均构成驻集**。
  3. 不可言说 $\equiv 2$-不可言说，严格弱于 $3$-不可言说（Baumgartner 1975）；对所有有限 $n \ge 2$ 成立为 totally ineffable；进一步为 completely ineffable（Abramson et al. 1977）。
  4. **不可言说基数（乃至 completely ineffable）均向下绝对到哥德尔可构造宇宙 $L$**，因此**与 $V = L$ 相容**（Jensen–Kunen 1969；Abramson et al. 1977）！在 $V=L$ 下，不可达基数 $\kappa$ 不可言说 $\iff$ 不存在 slim $\kappa$-Kurepa 树。
  5. 若 $0^\#$（zero sharp）存在，则每个不可数基数（Silver indiscernible）在 $L$ 中都是不可言说乃至 totally ineffable 的。 | 来源：https://neugierde.github.io/cantors-attic/Ineffable ；http://cantorsattic.info/Constructible_universe
- **更高大基数参照系与 $V = L$ 悬崖**：
  - Gödel 于 **1938 年**提出可构造宇宙 $L$（$L \models \text{ZFC + GCH}$）。
  - $0^\#$（Silver 不可辨元）打破 $V = L$；$\omega_1$-Erdős 基数、Ramsey 基数、可测基数均蕴含 $0^\#$ 存在（故与 $V=L$ 不相容）。注意：最小 Ramsey 基数虽相容性远强于不可言说基数且是 completely ineffable 的驻极限，但它本身不是不可言说的（因"是 Ramsey"是 $\Pi^1_2$ 性质，最小 Ramsey 是 $\Pi^1_2$-可描述的！）。
  - **Dana Scott 定理（1961）**：若存在可测基数（measurable cardinal），则 $V \neq L$。可测基数是 $\Pi^2_1$-不可描述的，且是不可言说基数的驻极限。
  - 再往上依次（按相容性强度）：强基数（strong）、伍丁基数（Woodin）、超强基数（superstrong）、强紧致（strongly compact）、超紧致（supercompact）、可扩张（extendible）、沃彭卡原理（Vopěnka's Principle）、几乎巨大/巨大/超巨大（almost huge / huge / superhuge）、秩入秩 $I_3, I_2, I_1, I_0$；而在 **ZF（舍弃选择公理 AC）** 下还有被 Kunen 不可能性定理（1971，ZFC 下不成立）排除的 Reinhardt 基数与 Berkeley 基数。 | 来源：https://neugierde.github.io/cantors-attic/Ineffable ；https://ar5iv.labs.arxiv.org/html/1907.13540 ；https://en.wikipedia.org/wiki/Silver_cardinal ；https://andreas-lietz.github.io/blog/NoMeasurablesInL.html ；https://en.wikipedia.org/wiki/Totally_indescribable_cardinal

## 二、道教典籍与典故核实

- **《周易·系辞上》引文**：「大衍之数五十，其用四十有九。」原文准确。
- **《灵宝无量度人上品妙经》卷二（玉宸大道品）引文**：「元始天尊初降清微，示现珠瑞，纳无鞅众，天真大神，上圣高尊，妙行真人，俱入珠中。」与原文逐字一致！ | 来源：https://zh.wikisource.org/zh-hans/%E9%9D%88%E5%AF%B6%E7%84%A1%E9%87%8F%E5%BA%A6%E4%BA%BA%E4%B8%8A%E5%93%81%E5%A6%99%E7%B6%93/2
- **《灵宝无量度人上品妙经》卷一典故**：元始天尊「悬坐空浮五色狮子之上」，说经十遍召十方众，「无鞅之众，迮国一半遍土皆偏陷……于是元始，悬一宝珠，大如黍米，在空玄之中，去地五丈……俱入宝珠之中……既入珠口，不知所在……地还平正」。作者对清微天讲经与黍米珠的化用高度忠实道藏原典！ | 来源：https://zh.wikisource.org/zh-hans/%E9%9D%88%E5%AF%B6%E7%84%A1%E9%87%8F%E5%BA%A6%E4%BA%BA%E4%B8%8A%E5%93%81%E5%A6%99%E7%B6%93/1 ；https://www.daorenjia.com/daozang9-300
- **五劫顺序考据**：文本列最早四劫为「延康、龙汉、赤明、开皇」。此序见于**《隋书·经籍志四》**（「故有延康、龙汉、赤明、开皇，是其年号」——另本或作延康、赤明、龙汉、开皇）；而在早期《灵宝经》与陆修静《灵宝经目序》中为「龙汉 → 延康 → 赤明 → 开皇 → 上皇」；明代《双槐岁钞》为「龙汉 → 赤明 → 上皇 → 开皇 → 延康」。 | 来源：https://www.52lishi.com/article/66847.html ；https://baike.baidu.com/item/%E9%BE%99%E6%B1%89%E5%88%9D%E5%8A%AB/498580
- **三清境传统名号对照**：传统道教三清境为玉清**清微天**（元始天尊）、上清**禹余天**（灵宝天尊）、太清**大赤天**（道德天尊）。本文保留了清微天与禹余天，而将太清道场改称**自在天**（与碑背诗末句「大罗无量自在天」呼应；需注意与佛教色究竟天「大自在天」及欲界第六天「他化自在天」区分）。 | 来源：https://zh.wikipedia.org/zh-cn/%E5%A4%A7%E8%87%AA%E5%9C%A8%E5%A4%A9

## 三、主流虚构战力量级体系核实

- **VS Battles Wiki（VSBW）现行体系（2024 改版后）**：明确区分「量的扩张（Quantitative / 集合论基数）」与「质的超越（Qualitative Superiority）」。根据官方 Tiering System 页面，纯集合论基数（哪怕是不可达基数个时空）仍属组合/并集范畴，落在 **High 1-B+**（High Hyperverse level+，不可数及以上维度空间）；涵盖完整冯·诺依曼宇宙 $V$（所有可能维度空间的汇集）定级 **Low 1-A**（Low Outerverse level）。必须证明「质的超越（不可由低阶任何并集/排列/求和构成）」方能入 **1-A** 及以上（**High 1-A** 为元质超越，**Tier 0** 为无分化不可分割的绝对超越）。 | 来源：https://vsbattles.fandom.com/wiki/Tiering_System?so=search
- **VSBW 旧版体系（2024 改版前，仍常被中文圈引用）**：以基数对应维度层级：$\aleph_0$ ≈ High 1-B，$\aleph_1$ ≈ Low 1-A，$\aleph_2 \dots \aleph_\omega$ ≈ 1-A / 1-A+，**强不可达基数 ≈ 基准 High 1-A**，**马洛基数及更高大基数 ≈ 旧版 Tier 0（Boundless）**（当时社区常将弱紧致/不可言说视为深入旧版 Tier 0）。 | 来源：https://vsbattles.com/threads/what-does-exceeding-number-cardinals-aleph-etc-give.138729/ ；https://anime-battles.fandom.com/wiki/Tiering_System
- **CSAP（Character Stats and Profiles Wiki）体系**：不以集合论大基数直接划线，High 1-B 涵盖无限维乃至超可数维度，**1-A** 要求超越「维度」概念本身（进入形而上学无维境界），**High 1-A** 与 **1-S（Extraverse）** 依质性层级阶梯递进。因此仅凭纯集合论空间量级，在 CSAP 严判下仅在高阶 **High 1-B**；若按文本中「从下面靠一切构造上不去 + 不可描述/全书超脱」赋以质性超越语境，才可能讨论 **1-A / High 1-A** 乃至 **1-S**（属解释前提争议，需明确注明）。 | 来源：https://www.scribd.com/document/574068719/Tiering-System-character-stats-and-profiles-fandom-com
- **中文论战 / 叠盒子圈（ZFC 大基数直标）**：直接以 Cantor's Attic 大基数阶梯计量，不混同维度论。按此直标：洞天 = **强不可达基数（$I$ / Grothendieck 宇宙）**；自在天 = **弱紧致基数（Weakly Compact / $\Pi^1_1$-不可描述）**；禹余天 = **弱紧致基数（$\kappa \to (\kappa)^2_2$）**；清微天 = **不可言说基数（Ineffable，且内含驻多个微妙/弱紧致基数）**。在整个大基数谱系中属于**「中小大基数（Small Large Cardinals）的中上段 · $V=L$ 可构造宇宙相容区」**——远超所有初等阿列夫/贝斯数、不可达与马洛基数，但仍低于 $0^\#$、Ramsey、可测、伍丁、超紧致、秩入秩 $I_0$ 以及非 AC 的 Reinhardt/Berkeley 基数。

## 四、需标注为「推论 / 文本未明言」的条目

- 原文「方位：高处，比自在天、禹余天还高，仍在崖上」中的「崖」：推测指作者宏大世界观中与 **$V=L$ 相容区 / 零井号 $0^\#$ 分界线**（或大基数谱系中的某一结构性断崖），**属推论，文本未明言**。
- 原文考察队、金身罗汉、大胖球的具体精确基数：
  - 考察队：至少涉及 $\aleph_0$ 与稠密序/连续统 $\mathbb{R}$ 或超穷序数（文本称"标了无限个，又无限个无限个，外面还有空间，任意两个坐标之间也还有没标上的"），精确上限未锁定。
  - 金身罗汉（大无量）："一手托住小无量个世界，看穿其中一切灯火明灭的组合"明确是幂集运算 $2^{\kappa}$；若小无量=$\aleph_0$，则大无量=$2^{\aleph_0}=\beth_1$（若小无量为更高基数，则相应上移，属条件性标定）。
  - 大胖球（老师）：能叠加（取并/替换）并把自身一切可能凝成外壳往外长（迭代幂集 $\beth_\alpha$），但摸不到最小洞天的边 → 处于**强不可达基数 $\theta_0$ 之下的 ZFC 可达领域**（精确序数高度未定）。
- 禹余天「诛仙阵」的严格反例条件：最小弱紧致基数确实不是微妙基数（因此能构造反相干序列 $A_\beta \cap \alpha \neq A_\alpha$，布严诛仙阵）；但**并非所有**弱紧致基数都不是微妙基数（例如清微天作为不可言说基数，本身也是弱紧致的，却布不严诛仙阵！）。文本说「禹余天和自在天一样高……诛仙阵布得满禹余天」，因此**精确锚定的是「非微妙的弱紧致基数」（最典型即最小弱紧致基数）**！
- 人物战力 ≠ 道场量级：骑青牛的老人、通天、元始天尊在文本中分别是道场之主（老子踏洞天而行，通天截术需「够得着对方的全部」，元始悬黍米珠纳法会），但文本**刻意回避**了「一拳打爆道场」式的破坏力表现（Feats），故在严格论战体系中需区分「世界观/道场架构量级（Cosmology）」与「个体表现战力（AP/Feats）」。

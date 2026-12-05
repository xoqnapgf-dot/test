# 论战圈战力体系档案（纯静态站）

把论战圈「无限」这一整套口径拆成三段区间来查：**ℵ₀**（论内全部盒子 / 指数塔）、**ℵ₁ / ℶ₁**（第一个不可数）、**ℵ₂…ℶ_n**（没有词汇的区间），外加圈子本身的地图。

**纯静态、零外部依赖**：不引 CDN、不引 Web Font、不发任何网络请求。**双击 `index.html` 就能看。**

## 怎么打开

1. **直接双击** `index.html`（Chrome / Edge / Firefox 任意现代浏览器）。
2. 本地服务器：在 `site/` 目录执行 `python -m http.server 8080`，访问 http://localhost:8080/ 。
3. 静态托管：把 `site/` 整个目录传上去即可，`.nojekyll` 已就位。

不需要 Node、不需要构建、不需要联网。数据全写进 HTML 本体，禁用 JavaScript 也能读到全部内容（只有筛选和主题切换会失效）。

## 十二区结构（共 56 页）

导航是十二区：**ℵ₀ / ℵ₁·ℶ₁ / ℵ₂…ℶ_n / ℵ_ω…ℶ_ω / 不动点→不可达 / 强不可达→马洛 / 马洛→可测 / 可测→I0/I1 / 莱因哈特·伯克利 / 深度资料 / 原文库 / 圈层与索引**。每页顶部还有一条「区内页签」，直接跳到同区其它页。

### 总入口

| 文件 | 用途 |
| --- | --- |
| `index.html` | **总入口**：一句话总纲 + 三段区间卡（定义了啥 / 圈内有词吗 / 一句话结论）+ 圈层索引 |

### 区一 · ℵ₀（可数序数）

| 文件 | 用途 |
| --- | --- |
| `a0.html` | 区首页：一句话 → 定性（盒子=ℵ₀ 序数的别称）→ 十张牌 → 真序数表 → 自供 → 懂不懂数学 → 一张图 |
| `tiers.html` | 量级表：默认只显示 ℵ₀ 及以上（27 档），低量级 1–15 折叠，可搜索可筛选 |
| `ordinals.html` | 序数谱系：0 → ω₁ 逐级展开，每级标序数值 / 档位 / 基数是否变化 |
| `ordinals-full.html` | 完整序数表 57 行：HCO=φ(ω,0) 只是第 6 行，末行 FUO=ω₁；附三张原图 |
| `stacking.html` | 叠法全书：46 套自创叠法 + 16 种机制 + 五段式模板与 17 条自查 |
| `settings.html` | 自创设定 36 篇全文（3.4 万字），逐篇折叠 |
| `audit.html` | 18 档逐条审计：对 8 / 写大 3 / 写小 3 / 无对应 3 / 记号歧义 1 |
| `estandard.html` | E标与自创标准：三线全文 + S1 赛季 + 崩三拆盒子 |

### 区二 · ℵ₁ / ℶ₁（第一个不可数）

| 文件 | 用途 |
| --- | --- |
| `aleph1.html` | 区首页：一句话（ℵ₁ 有稳定叫法、ℶ₁ 几乎没有）+ 词频 + 三大混淆 + 幂集迭代 vs 不可达 |
| `aleph1-verdicts.html` | 断言审计：✅⚠❌🚫 四色，可按判决筛选，文末按帖折叠明细 |

### 区三 · ℵ₂…ℶ_n（有限下标）

| 文件 | 用途 |
| --- | --- |
| `alewn.html` | 区首页：为什么这一段没有词汇（词频、真空白、边界在 ℵ_ω） |
| `alewn-verdicts.html` | 断言审计：同上四色标记 |
| `alewn-gap.html` | 空白考古：数词、省略号的解剖、社群原因 |

### 区四 · ℵ_ω…ℶ_ω（无限下标）

| 文件 | 用途 |
| --- | --- |
| `aleom.html` | 区首页：下标跑进无限；ℵ_ω 有记号没名字，不动点是「数不动了」 |
| `aleom-verdicts.html` | 断言审计：四色标记 + 筛选，顶部附「✅ 率是三篇真材料撑起来的」说明 |
| `aleom-glossary.html` | 叫法分析：为什么没有档位名（28 行叫法全表在术语总表） |

### 区五 · 不动点 → 强不可达（第三道墙）

| 文件 | 用途 |
| --- | --- |
| `alefix.html` | 区首页：中间有四张脸，圈内只认出两张——四级阶梯（强极限 ⊋ ℶ不动点 ⊋ 世界基数 ⊋ 不可达）+ 三个反例；ℶ不动点全库 0 篇 |
| `alefix-verdicts.html` | 断言审计：71 条（✅48 / ⚠12 / ❌8 / 🚫3），四色 + 筛选，顶部说明 ✅ 率来源 |
| `alefix-glossary.html` | 叫法词典：「中间那几级」逐词清查 + power-admissible 之谜（读 data/alefix-glossary.md） |

### 区六 · 强不可达 → 马洛系列

| 文件 | 用途 |
| --- | --- |
| `alemahlo.html` | 区首页：六级阶梯、驻集三档、三条最硬发现、圆城塔的弱马洛、两套坐标 |
| `alemahlo-verdicts.html` | 断言审计：34 条（✅19 / ⚠9 / ❌2 / 🚫4，⚠+🚫 六轮最高），四色 + 筛选 |
| `alemahlo-glossary.html` | 叫法词典：不可达侧 9 行 / 马洛侧 13 行 / 平稳侧 6 行 + 两套坐标对照 |

### 区七 · 马洛 → 可测（含初等嵌入）

| 文件 | 用途 |
| --- | --- |
| `aleram.html` | 区首页：五级阶梯与两次换工具、四条最硬发现（假朋友 / R(3,3)=6 / 两条等价路 / I3 吞并） |
| `aleram-verdicts.html` | 断言审计：38 条（✅10 / ⚠14 / ❌5 / 🚫9——✅ 七轮最低，🚫 与 ⚠ 最高） |
| `aleram-glossary.html` | 叫法词典：弱紧致 / 不可描述 / 拉姆齐 / 可测 / 初等嵌入 |

### 区八 · 可测 → I0/I1（大基数主干）

| 文件 | 用途 |
| --- | --- |
| `alegig.html` | 区首页：12 级阶梯（6 级零命中）、四条最硬发现、公理三分段、为什么不能按大小排 |
| `alegig-verdicts.html` | 断言审计：52 条（✅18 / ⚠19 / ❌6 / 🚫9，⚠ 36.5% 七轮最高） |
| `alegig-glossary.html` | 叫法词典：强 / 伍丁 / 紧致（一词四指）/ 可扩 / 巨大（全是形容词）/ rank-into-rank |

### 区九 · 莱因哈特 / 伯克利 / 超越数学

| 文件 | 用途 |
| --- | --- |
| `alerien.html` | 区首页：词频（七个变体六个只在一篇）、Kunen 0 命中、一个人的六档表、「超越数学」四种用法、增幅规则 |
| `alerien-verdicts.html` | 断言判决：44 条（✅16 / ⚠16 / ❌4 / 🚫8） |
| `alerien-glossary.html` | 叫法词典：莱因哈特 6 个词 / 伯克利 9 个变体 / 超越数学 6 篇 / ZFC 边界实测 |

### 区十 · 深度资料（19 份未上站资料按类别合并成 7 页）

| 文件 | 合并自 |
| --- | --- |
| `anatomy.html` | 吵架解剖 + 内部争论实录 + 争点对账 |
| `naming.html` | 序数记号全谱 + 同义映射 + 反向词典 + 日常语言比喻 |
| `works.html` | 作品 × ℵ₀ 段位定级档案 |
| `newbie.html` | 新人自创世界观 + 自创设定套路 + 论外天花板三档 |
| `standards.html` | 标准体系 T0–T4 + 38 条口诀 + 高阶盒子全谱 + 逐条判决 |
| `people.html` | 时间线 + 关键人物谱 + 派系图 |
| `quotes.html` | ℵ₀ 论断引用大全（48 篇原文逐字） |

### 区十一 · 原文库（134 篇贴吧原文全文）

**这里是原文的唯一归宿**：每篇都是完整正文，逐字不截断（含楼主全文、全部楼层），只剥离页脚（吧信息 / 广告 / 版权声明）。每篇锚点 `#t-<tid>`。

| 文件 | 收录 |
| --- | --- |
| `raw.html` | 原文库总入口，10 册卡片 + 用法说明 |
| `raw-a0.html` | ℵ₀ 相关（81 篇） |
| `raw-a1.html` | ℵ₁ / ℶ₁（21 篇） |
| `raw-an.html` | ℵ₂…ℶ_n（3 篇） |
| `raw-om.html` | ℵ_ω…ℶ_ω（7 篇） |
| `raw-fix.html` | 不动点→不可达（5 篇） |
| `raw-mah.html` | 强不可达→马洛（1 篇） |
| `raw-ram.html` | 马洛→可测（3 篇） |
| `raw-gig.html` | 可测→I0/I1（2 篇） |
| `raw-rien.html` | 莱因哈特/伯克利（5 篇，含六档体系 / 超数盒 / 四种无条件大于 / AI 术语表 / 鬼扯散文） |
| `raw-misc.html` | 其它（6 篇） |

### 区十二 · 圈层与索引

| 文件 | 用途 |
| --- | --- |
| `ecosystem.html` | 论战圈地图：13 个吧的规模 / 定位 / 五层分工 / 崩三「茧」七吧七个数 |
| `threads.html` | 帖子索引：tid / 来源吧 / 标题 / 楼主 / 日期 / 相关度 / 阅读状态 / 摘要，可搜 |
| `crossforum.html` | 跨吧对比：同一作品在四个吧的四个档位 |
| `ai-samples.html` | AI 生成样本：5 篇典型 + 判定依据 + 技术错误 |
| `glossary.html` | **术语总表**：九段合一张表——ℵ₀ / ℵ₁·ℶ₁ / ℵ₂·ℶ_n / ℵ_ω·不动点 / 不动点→不可达 / 强不可达→马洛 / 马洛→可测 / 可测→I0/I1 / 莱因哈特·伯克利，可按区筛选 |
| `404.html` | 404 页 |

## 目录结构

```
site/
├── index.html            总入口（三段区间）
├── a0.html               ℵ₀ 区首页
├── tiers.html            量级表
├── ordinals.html         序数谱系
├── ordinals-full.html    完整序数表 57 行
├── stacking.html         叠法全书
├── settings.html         自创设定
├── audit.html            18 档审计
├── estandard.html        E标
├── aleph1.html           ℵ₁ / ℶ₁ 区首页
├── aleph1-verdicts.html  判决
├── alewn.html            ℵ₂…ℶ_n 区首页
├── alewn-verdicts.html   判决
├── alewn-gap.html        空白考古
├── aleom.html            ℵ_ω…ℶ_ω 区首页
├── aleom-verdicts.html   判决
├── aleom-glossary.html   叫法分析
├── alefix.html           不动点→不可达 区首页
├── alefix-verdicts.html  判决（71 条）
├── alefix-glossary.html  叫法盘点
├── alemahlo.html         强不可达→马洛 区首页
├── alemahlo-verdicts.html 判决（34 条）
├── alemahlo-glossary.html 叫法词典
├── aleram.html           马洛→可测 区首页
├── aleram-verdicts.html  判决（38 条）
├── aleram-glossary.html  叫法词典
├── alegig.html           可测→I0/I1 区首页
├── alegig-verdicts.html  判决（52 条）
├── alegig-glossary.html  叫法词典
├── alerien.html          莱因哈特·伯克利 区首页
├── alerien-verdicts.html 判决（44 条）
├── alerien-glossary.html 叫法词典
├── anatomy.html          深度资料 · 吵架解剖
├── naming.html           深度资料 · 记号与同义
├── works.html            深度资料 · 作品定级
├── newbie.html           深度资料 · 自创世界观
├── standards.html        深度资料 · 标准与口诀
├── people.html           深度资料 · 时间与人物
├── quotes.html           深度资料 · 原文大全
├── raw.html              原文库 · 总入口
├── raw-a0.html           原文库 · ℵ₀（81 篇）
├── raw-a1.html           原文库 · ℵ₁/ℶ₁（21 篇）
├── raw-an.html           原文库 · ℵ₂…ℶ_n（3 篇）
├── raw-om.html           原文库 · ℵ_ω…ℶ_ω（7 篇）
├── raw-fix.html          原文库 · 不动点→不可达（5 篇）
├── raw-mah.html          原文库 · →马洛（1 篇）
├── raw-ram.html          原文库 · →可测（3 篇）
├── raw-gig.html          原文库 · →I0/I1（2 篇）
├── raw-rien.html         原文库 · 伯克利（5 篇）
├── raw-misc.html         原文库 · 其它（6 篇）
├── ecosystem.html        论战圈地图
├── threads.html          帖子索引
├── crossforum.html       跨吧对比
├── ai-samples.html       AI 样本
├── glossary.html         术语总表
├── 404.html              404 页
├── .nojekyll             关闭 GitHub Pages 的 Jekyll 处理
├── README.md             本文件
└── assets/
    ├── style.css         全部样式（亮 / 暗双主题、四区导航、审计配色）
    ├── app.js            主题切换（localStorage 记忆）+ 表格筛选
    └── img/              序数表三张原图
```

## 数据从哪来

| 源文件 | 用到哪里 |
| --- | --- |
| `data/FRONTLINE.md` | `a0.html`（ℵ₀ 前台版） |
| `data/wangba-tier-table-v3.md` | `tiers.html` |
| `notes/07-阿列夫零内部序数谱系.md` | `ordinals.html` |
| `notes/17-完整序数表.md` | `ordinals-full.html` |
| `data/stacking-manual.md` | `stacking.html` |
| `data/selfmade-settings.md` | `settings.html` |
| `data/box-audit.md` | `audit.html` |
| `notes/04-E标与自创标准.md` | `estandard.html` |
| `data/FRONTLINE-aleph1.md` | `aleph1.html` |
| `data/aleph1-verdicts.md` | `aleph1-verdicts.html` |
| `data/*-math-base.md` | **不上站**，仅作内部核对参考（用户要求：站点只放贴吧内容） |
| `data/FRONTLINE-alerien.md` | `alerien.html` |
| `data/alerien-verdicts.md` | `alerien-verdicts.html`（44 条） |
| `data/alerien-glossary.md` | `alerien-glossary.html` + `glossary.html`（#g-rie） |
| `data/FRONTLINE-alewn.md` | `alewn.html` |
| `data/alewn-verdicts.md` | `alewn-verdicts.html` |
| `data/alewn-gap-analysis.md` | `alewn-gap.html` |
| `data/FRONTLINE-aleom.md` | `aleom.html` |
| `data/aleom-verdicts.md` | `aleom-verdicts.html` |
| `data/aleom-glossary.md` | `aleom-glossary.html` + `glossary.html`（33 行） |
| `data/FRONTLINE-alefix.md` | `alefix.html` |
| `data/alefix-verdicts.md` | `alefix-verdicts.html`（71 条） |
| `data/alefix-glossary.md` | `alefix-glossary.html` + `glossary.html`（#g-afx） |
| `data/FRONTLINE-alemahlo.md` | `alemahlo.html` |
| `data/alemahlo-verdicts.md` | `alemahlo-verdicts.html`（34 条） |
| `data/alemahlo-glossary.md` | `alemahlo-glossary.html` + `glossary.html`（#g-mah） |
| `data/FRONTLINE-aleram.md` | `aleram.html` |
| `data/aleram-verdicts.md` | `aleram-verdicts.html`（38 条） |
| `data/aleram-glossary.md` | `aleram-glossary.html` + `glossary.html`（#g-ram） |
| `data/FRONTLINE-alegig.md` | `alegig.html` |
| `data/alegig-verdicts.md` | `alegig-verdicts.html`（52 条） |
| `data/alegig-glossary.md` | `alegig-glossary.html` + `glossary.html`（#g-gig） |
| `data/forum-ecosystem.md` | `ecosystem.html` |
| `data/aleph-thread-map.md` | `threads.html` |
| `data/cross-forum-works.md` | `crossforum.html` |
| `data/ai-samples.md` | `ai-samples.html` |
| `data/glossary-aleph.md` / `data/aleph1-glossary.md` / `data/alewn-glossary.md` | `glossary.html`（三段合并） |

圈内原话一律逐字引、附 tid 可回 `tieba.baidu.com/p/<tid>` 核对；数学定义按标准集合论，不替圈内补。

## 怎么重新生成

需要 Node 18+：

```
cd workspace/tieba-zhanli
node tools/site/build.mjs
```

- `tools/site/build.mjs` — 读 `data/` 与 `notes/`，生成全部页面到 `site/`
- `tools/site/mdlib.mjs` — 极简 markdown 解析
- `tools/site/readme.mjs` — 生成这份 README
- `tools/site/aleph1-index-fragment.html` — ℵ₁ 区首页的正文片段（源 md 缺失时的留存副本）

改文字优先改源 md，别直接改 `site/*.html`（下次生成会被覆盖）。`assets/` 下手写文件脚本不覆盖。

## 特性

- **四区导航**：一级 4 区 + 每页一条「区内页签」，不跨区乱跳。
- **中文优先**：正文 16px / 行高 1.75，表格 14.5px；标题用衬线字族。
- **亮 / 暗双主题**：右上角切换，写入 `localStorage`，跨页保留；首次跟随系统。
- **移动端可用**：viewport meta + 1024 / 760px 两档断点；宽表格横向滚动。
- **四色判决**：✅ 对 / ⚠ 部分对 / ❌ 错 / 🚫 非数学，全站统一。
- **零依赖**：CSS 与 JS 都是本地文件，字体用系统字体栈。

## 数据边界

- 圈内原话含错别字、乱码与表情，一律原样保留，不做润色。
- 判决是审计意见，与原文分开放，不混进转录正文。
- 各页统计数字只在该页出现一次；重复的引用只在主页面放全文，别处给链接。

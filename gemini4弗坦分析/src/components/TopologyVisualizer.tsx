import React, { useState } from "react";
import { Layers, Compass, Sparkles, AlertTriangle } from "lucide-react";

interface LayerNode {
  id: string;
  mode: "low" | "high";
  title: string;
  tag: string;
  chapters: string;
  metrics: string;
  description: string;
  quote: string;
  color: string;
}

const LAYER_NODES: LayerNode[] = [
  {
    id: "surface",
    mode: "low",
    title: "外层：真实地球地表与印度洋海床",
    tag: "现实基准 ×1 · 时间逆向 -10年/地海1天",
    chapters: "第 218、751、771、844、894–895 章",
    metrics: "地球半径 R = 6,371 km ｜ 引力结合能 U = 2.24×10³² J（星○）",
    description:
      "人类原初文明与地表 IMF 所在世界。内陆区域受地壳屏障隔绝无法感应沉睡弗坦（第844章）；唯独印度洋正下方直通倒挂地海的深渊海沟，第895章安娜在印度洋午夜血祭可直接穿透海床引动沉睡弗坦的气息与凝视。",
    quote: "“真正的地表难道就不可以在海水的下面吗？……地表在海水下面？那也就是这片诡秘地海它整个都是倒挂着的！”（第771章）",
    color: "#38bdf8"
  },
  {
    id: "trench",
    mode: "low",
    title: "夹层：深渊海沟 · 非欧绿石巨城 · 画背后的时空",
    tag: "003 低维投影栖息处 · 生死模糊领域",
    chapters: "第 218、476、479、483、729–730、927 章",
    metrics: "三维投影高 2,000–3,500 km ｜ 半年呼吸地震 Mw 5.0–6.5 ｜ 鱼雷未近即碎",
    description:
      "位于倒挂地海最深处（贴近真实地表印度洋壳内侧）。海沟内生死界限彻底模糊，脑心碎离亦不死；底部非欧几何绿石巨城在开门仪式下会「变成一幅画卷起」，露出画背后的深层时空——沉睡弗坦的低维投影一呼一吸间持续撕裂并愈合周边时空。所谓封印仅是旧神替祂搭的防蚊「蚊帐」。",
    quote: "“整个城市在这一瞬间变成了一幅画，这幅慢慢的卷起，露出了画背后的时空……伴随着祂的一呼一吸，祂四周的时间跟空间不断撕裂跟愈合。”（第483章）",
    color: "#2dd4bf"
  },
  {
    id: "searing",
    mode: "low",
    title: "中层：001 诡秘地海（球形圆环倒挂海域）",
    tag: "四大海域 · 岛屿文明与两代基金会",
    chapters: "第 151、243、487、704、751 章",
    metrics: "希望岛 63×42 km（城△）｜ 主岛数倍之（城☆）｜ 球壳总面积 ~10⁸ km²",
    description:
      "地球内侧的球形圆环倒挂空间：海水在「下」（朝向地壳外侧），凹凸岩层穹顶在「上」（朝向地心）。千年前沉睡 003 仅短暂睁眼便瞬灭遍布全地海的初代基金会并沉没主岛；第729章呼吸微停数秒即令全地海所有人类同步倒地崩溃惨叫。",
    quote: "“001不是实体，它是一块球形属于地球内侧的圆环形空间……每当我们在这里度过一天，地表的时间就会后推进十年。”（第751章）",
    color: "#60a5fa"
  },
  {
    id: "core",
    mode: "low",
    title: "内层：地心失重暗紫荒原（002 辐射域）",
    tag: "重力 g → 0 · 全地海遗物与魔法源头",
    chapters: "第 500、550、645、665–666、771 章",
    metrics: "球壳定理趋零重力 ｜ 007 光明神陨落地 ｜ 002 低维紫光投影",
    description:
      "地海角色前 770 章误以为的「上方地表」。向上攀升时氧气不稀薄而重力消失（第645章）；漫天紫光来自被弗坦侵蚀但仍辐射地心的 002，任何靠近的普通物质都会遗物化，神血造物 007（光明神）误入此地当场重创崩灭。",
    quote: "“002并不是趴在大气层上面！它在的那片空间根本就是地心！！”（第771章）",
    color: "#a78bfa"
  },
  {
    id: "futan_void",
    mode: "high",
    title: "高维本体：003 弗坦（无色界黑色山塔 / 空间缺失）",
    tag: "天生高维神明 · 跨全位面绝对唯一 · 永恒不灭",
    chapters: "第 975、1109、1117–1118、1125、1129 章",
    metrics: "1v1 胜 002 ｜ 1v1 险吞终极查尔斯 ｜ 2v1 被分法则仍不灭",
    description:
      "在没有时间、没有空间、物质世界之外的虚无中，弗坦褪去低维感官脑补出的「有翼触手怪物」幻象，显露为无色界的黑色山塔或一大片空间的缺失。祂无自我意识，无需位面触手融合，天生唯一，凭本源法则本能即可同化整条平行时空触手。",
    quote: "“那是一座像塔又像山的黑色物质，黑暗融入四周虚无的一切，黑暗没有色界……它是唯一的而且只能是唯一的。”（第1109章）",
    color: "#d4a853"
  },
  {
    id: "entity002_void",
    mode: "high",
    title: "高维被侵蚀者 / 复活盟友：002（时空连续体）",
    tag: "远古战败被弗坦吞噬 · 终章借壳复活反戈",
    chapters: "第 810、1109、1129 章",
    metrics: "单挑负于弗坦 ｜ 复活后与查尔斯 2v1 瓜分生死法则",
    description:
      "地球诞生前与弗坦交战落败，被侵蚀成黏附在弗坦背后的紫色网状黑球（导致 L3 博士误判二者同体）。终章靠神选图巴（拉普拉斯之妖）掀起大西洋风暴指引查尔斯互换躯壳复活，拽出濒死查尔斯并合力瓜分弗坦生死法则，离去时躯壳包裹整个世界。",
    quote: "“遥远的过去，地球没有诞生的时候，弗坦跟祂曾经交过手，但是最终弗坦胜了，祂开始侵蚀002，让002迫成为了祂的一部分”（第1109章）",
    color: "#c084fc"
  },
  {
    id: "charles_void",
    mode: "high",
    title: "终极高维查尔斯（诸位面意迪克合一 · 时空触手体）",
    tag: "每根白触手 = 一条含完整星球与历史的平行时间线",
    chapters: "第 1108–1109、1117–1118、1125、1129 章",
    metrics: "可修改宇宙法则、倒转全位面时间 ｜ 颈部仍锁死弗坦黑线",
    description:
      "所有平行位面的意迪克穿过屏障在高维虚无凝聚为一，随意挥动触手即可改写历史与未来，与弗坦法则碰撞的脉动余波在四周创生含外层空间的瞬灭世界；但单挑仍无法抹除弗坦黑线且险些被弗坦吞噬。",
    quote: "“由物质时间跟空间形成的白色触手开始旋转起来……包括完全一致的星球，完全一致的时间，完全一致的人类。”（第1118章）",
    color: "#2dd4bf"
  },
  {
    id: "tawil_void",
    mode: "high",
    title: "外部跨宇宙观察者：005 塔薇尔真身（星系文明集合体）",
    tag: "大型星系集合体（河▽～河○） · 尚未跨入高维层",
    chapters: "第 927–928、1102–1104、1129 章",
    metrics: "每片黑雪花 = 一颗星球 ｜ 剁成上千块投往不同宇宙",
    description:
      "由无数星球级独立意识黑雪花组成的大型星系飞升集合体，具概念级逆模因。但第1104章真身亲口向查尔斯坦白自己「还不是更高维存在」，向不同宇宙投放碎片正是为了寻找升维路径，并在终章交易获取查尔斯的成神经验。",
    quote: "“不，我还不是，你已经找到了你的办法，而我正在寻找我的，这也是为什么我向不同宇宙投放自己的一部分。”（第1104章）",
    color: "#94a3b8"
  }
];

export const TopologyVisualizer: React.FC = () => {
  const [mode, setMode] = useState<"low" | "high">("low");
  const [selectedId, setSelectedId] = useState<string>("trench");

  const currentNodes = LAYER_NODES.filter((n) => n.mode === mode);
  const activeNode =
    currentNodes.find((n) => n.id === selectedId) || currentNodes[0];

  const handleModeSwitch = (nextMode: "low" | "high") => {
    setMode(nextMode);
    setSelectedId(nextMode === "low" ? "trench" : "futan_void");
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-[#0b121e] p-5 md:p-7 shadow-2xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#d4a853] mb-1">
            <Compass className="w-3.5 h-3.5" />
            Spatial & Dimensional Topology · 空间与高维拓扑解构
          </div>
          <h3 className="text-xl md:text-2xl font-serif-sc font-bold text-slate-100">
            从「倒挂球壳地海」到「物质界外无时空虚无」
          </h3>
        </div>

        <div className="inline-flex rounded-xl bg-[#070b12] p-1 border border-slate-800 self-start">
          <button
            type="button"
            onClick={() => handleModeSwitch("low")}
            className={`px-3.5 py-2 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              mode === "low"
                ? "bg-[#162338] text-[#2dd4bf] border border-[#2dd4bf]/30 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            三维倒挂球壳剖面（Ch.218–895）
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch("high")}
            className={`px-3.5 py-2 rounded-lg text-xs md:text-sm font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
              mode === "high"
                ? "bg-[#1f1930] text-[#d4a853] border border-[#d4a853]/30 shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            高维无时空虚无层（Ch.1104–1129）
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-center">
        {/* Interactive SVG Canvas */}
        <div className="lg:col-span-6 bg-[#070b12] rounded-xl border border-slate-800/70 p-4 flex flex-col items-center justify-center">
          {mode === "low" ? (
            <svg
              viewBox="0 0 420 420"
              className="w-full max-w-[380px] h-auto select-none"
              role="img"
              aria-label="诡秘地海三维球壳倒挂剖面示意图"
            >
              <defs>
                <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.55" />
                  <stop offset="70%" stopColor="#6d28d9" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#070b12" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="trenchGlow" cx="50%" cy="85%" r="35%">
                  <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#070b12" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Outer Ring: Real Earth Surface */}
              <g
                onClick={() => setSelectedId("surface")}
                className="cursor-pointer transition-opacity hover:opacity-95"
              >
                <circle
                  cx="210"
                  cy="210"
                  r="190"
                  fill="#0b192c"
                  stroke={activeNode.id === "surface" ? "#38bdf8" : "#1e3a5f"}
                  strokeWidth={activeNode.id === "surface" ? "4" : "2"}
                />
                <path
                  d="M 125 380 A 190 190 0 0 0 295 380"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="6"
                  strokeDasharray="6 3"
                />
                <text
                  x="210"
                  y="36"
                  textAnchor="middle"
                  fill="#7dd3fc"
                  fontSize="11"
                  fontWeight="600"
                >
                  外层：真实地球地表（R=6,371km · 时间逆流 -10年/天）
                </text>
                <text
                  x="210"
                  y="409"
                  textAnchor="middle"
                  fill="#38bdf8"
                  fontSize="10.5"
                  fontWeight="600"
                >
                  真实地表印度洋（Ch.895 血祭穿透海床点）
                </text>
              </g>

              {/* Middle Ring: Inverted Subterranean Sea */}
              <g
                onClick={() => setSelectedId("searing")}
                className="cursor-pointer"
              >
                <circle
                  cx="210"
                  cy="210"
                  r="146"
                  fill="#071521"
                  stroke={activeNode.id === "searing" ? "#60a5fa" : "#1e293b"}
                  strokeWidth={activeNode.id === "searing" ? "3.5" : "1.8"}
                />
                <circle
                  cx="210"
                  cy="210"
                  r="116"
                  fill="none"
                  stroke="#334155"
                  strokeDasharray="4 4"
                  strokeWidth="1.2"
                />
                <text
                  x="210"
                  y="82"
                  textAnchor="middle"
                  fill="#93c5fd"
                  fontSize="11"
                  fontWeight="600"
                >
                  中层：001 倒挂诡秘地海（海水朝外 · 穹顶朝内）
                </text>
                {/* Hope Island & Main Island markers */}
                <rect
                  x="82"
                  y="196"
                  width="36"
                  height="16"
                  rx="4"
                  fill="#1e3a5f"
                  stroke="#60a5fa"
                  strokeWidth="1"
                />
                <text x="100" y="207" textAnchor="middle" fill="#dbeafe" fontSize="8.5">
                  希望岛
                </text>
                <rect
                  x="300"
                  y="196"
                  width="42"
                  height="16"
                  rx="4"
                  fill="#1e293b"
                  stroke="#64748b"
                  strokeWidth="1"
                />
                <text x="321" y="207" textAnchor="middle" fill="#cbd5e1" fontSize="8.5">
                  沉没主岛
                </text>
              </g>

              {/* Abyssal Trench & Behind-the-Painting Spacetime */}
              <g
                onClick={() => setSelectedId("trench")}
                className="cursor-pointer"
              >
                <ellipse cx="210" cy="340" rx="88" ry="38" fill="url(#trenchGlow)" />
                <path
                  d="M 142 332 L 165 368 L 255 368 L 278 332 Z"
                  fill="#0c2928"
                  stroke={activeNode.id === "trench" ? "#2dd4bf" : "#115e59"}
                  strokeWidth={activeNode.id === "trench" ? "3" : "1.6"}
                />
                <rect
                  x="170"
                  y="340"
                  width="80"
                  height="20"
                  rx="3"
                  fill="#042f2e"
                  stroke="#2dd4bf"
                  strokeDasharray="3 2"
                  strokeWidth="1.2"
                />
                <text
                  x="210"
                  y="353"
                  textAnchor="middle"
                  fill="#5eead4"
                  fontSize="9.5"
                  fontWeight="700"
                >
                  画后时空 · 003投影(2000-3500km)
                </text>
                <text
                  x="210"
                  y="325"
                  textAnchor="middle"
                  fill="#2dd4bf"
                  fontSize="9.5"
                >
                  ▼ 深渊海沟 · 绿石巨城（生死模糊域）
                </text>
              </g>

              {/* Inner Sphere: Earth's Core & 002 */}
              <g
                onClick={() => setSelectedId("core")}
                className="cursor-pointer"
              >
                <circle cx="210" cy="210" r="88" fill="url(#coreGlow)" />
                <circle
                  cx="210"
                  cy="210"
                  r="72"
                  fill="#170f2e"
                  stroke={activeNode.id === "core" ? "#a78bfa" : "#4c1d95"}
                  strokeWidth={activeNode.id === "core" ? "3.5" : "2"}
                />
                <circle cx="210" cy="210" r="24" fill="#7c3aed" fillOpacity="0.35" />
                <text
                  x="210"
                  y="198"
                  textAnchor="middle"
                  fill="#ddd6fe"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  内层：地心（002 紫光）
                </text>
                <text
                  x="210"
                  y="215"
                  textAnchor="middle"
                  fill="#c4b5fd"
                  fontSize="9.5"
                >
                  重力 g→0 · 遗物与魔法源头
                </text>
                <text
                  x="210"
                  y="231"
                  textAnchor="middle"
                  fill="#f472b6"
                  fontSize="8.5"
                >
                  （007 光明神误闯陨落处）
                </text>
              </g>
            </svg>
          ) : (
            <svg
              viewBox="0 0 420 420"
              className="w-full max-w-[380px] h-auto select-none"
              role="img"
              aria-label="物质世界外无时空高维虚无博弈拓扑图"
            >
              <defs>
                <radialGradient id="voidBg" cx="50%" cy="50%" r="60%">
                  <stop offset="0%" stopColor="#161b28" />
                  <stop offset="100%" stopColor="#05070c" />
                </radialGradient>
              </defs>
              <rect x="8" y="8" width="404" height="404" rx="16" fill="url(#voidBg)" stroke="#1e293b" />
              <text x="210" y="30" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
                物质世界之外 · 无时间无空间高维虚无层（Ch.1108–1129）
              </text>

              {/* Ephemeral outer-space worlds from law collision */}
              <circle cx="210" cy="215" r="32" fill="none" stroke="#fb7185" strokeDasharray="3 3" strokeOpacity="0.6" />
              <text x="210" y="218" textAnchor="middle" fill="#fda4af" fontSize="8.5">
                法则对撞脉动：创生瞬灭世界
              </text>

              {/* Futan Black Mountain / Spatial Absence */}
              <g onClick={() => setSelectedId("futan_void")} className="cursor-pointer">
                <polygon
                  points="75,305 135,120 195,305"
                  fill="#030407"
                  stroke={activeNode.id === "futan_void" ? "#d4a853" : "#64748b"}
                  strokeWidth={activeNode.id === "futan_void" ? "3.2" : "1.8"}
                />
                <text x="135" y="255" textAnchor="middle" fill="#f8e7c1" fontSize="11" fontWeight="700">
                  003 弗坦真身
                </text>
                <text x="135" y="272" textAnchor="middle" fill="#d4a853" fontSize="9">
                  无色界黑山 / 空间缺失
                </text>
                <text x="135" y="287" textAnchor="middle" fill="#94a3b8" fontSize="8.5">
                  天生唯一 · 永恒不灭
                </text>
              </g>

              {/* Eroded 002 Purple Mesh Sphere attached behind Futan */}
              <g onClick={() => setSelectedId("entity002_void")} className="cursor-pointer">
                <circle
                  cx="82"
                  cy="168"
                  r="34"
                  fill="#1f1137"
                  stroke={activeNode.id === "entity002_void" ? "#c084fc" : "#6b21a8"}
                  strokeWidth={activeNode.id === "entity002_void" ? "3" : "1.6"}
                />
                <circle cx="82" cy="168" r="24" fill="none" stroke="#a855f7" strokeDasharray="3 2" />
                <text x="82" y="165" textAnchor="middle" fill="#e9d5ff" fontSize="10" fontWeight="700">
                  002 网状球
                </text>
                <text x="82" y="179" textAnchor="middle" fill="#c084fc" fontSize="8">
                  战败被侵蚀→复活
                </text>
              </g>

              {/* High-Dim Charles + Timeline Tentacles */}
              <g onClick={() => setSelectedId("charles_void")} className="cursor-pointer">
                {/* White timeline tentacles */}
                <path d="M 305 190 Q 250 155 185 180" fill="none" stroke="#e2e8f0" strokeWidth="2.2" />
                <path d="M 305 205 Q 255 205 192 225" fill="none" stroke="#e2e8f0" strokeWidth="2.2" />
                <path d="M 305 220 Q 255 250 185 268" fill="none" stroke="#1e293b" strokeWidth="3.5" />
                {/* Black causal thread from Futan */}
                <path d="M 162 210 Q 235 192 300 202" fill="none" stroke="#d4a853" strokeDasharray="4 2" strokeWidth="1.6" />
                <circle
                  cx="322"
                  cy="205"
                  r="44"
                  fill="#0b292a"
                  stroke={activeNode.id === "charles_void" ? "#2dd4bf" : "#0f766e"}
                  strokeWidth={activeNode.id === "charles_void" ? "3.2" : "1.8"}
                />
                <text x="322" y="198" textAnchor="middle" fill="#99f6e4" fontSize="10.5" fontWeight="700">
                  终极高维查尔斯
                </text>
                <text x="322" y="213" textAnchor="middle" fill="#5eead4" fontSize="8.5">
                  诸位面意迪克合一
                </text>
                <text x="322" y="227" textAnchor="middle" fill="#cbd5e1" fontSize="8">
                  白触手=平行时空线
                </text>
              </g>

              {/* 005 External Galactic Collective */}
              <g onClick={() => setSelectedId("tawil_void")} className="cursor-pointer">
                <rect
                  x="115"
                  y="336"
                  width="210"
                  height="54"
                  rx="10"
                  fill="#0f172a"
                  stroke={activeNode.id === "tawil_void" ? "#cbd5e1" : "#334155"}
                  strokeWidth={activeNode.id === "tawil_void" ? "2.8" : "1.5"}
                />
                <text x="220" y="357" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">
                  外部宇宙层：005 塔薇尔真身（星系集合体）
                </text>
                <text x="220" y="374" textAnchor="middle" fill="#94a3b8" fontSize="8.5">
                  黑雪花=星球 · 尚未达高维层 · 交易查尔斯升维经验
                </text>
              </g>
            </svg>
          )}

          <p className="text-xs text-slate-400 mt-2 text-center">
            点击图中任意层级/实体节点，右侧实时调阅原文章号、物理参数与衡天判定
          </p>
        </div>

        {/* Node Detail Inspector */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            {currentNodes.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                className={`text-left px-3 py-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                  activeNode.id === n.id
                    ? "bg-[#131f33] border-[#d4a853]/60 text-slate-100 shadow"
                    : "bg-[#090e17] border-slate-800/80 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                <div className="font-semibold truncate" style={{ color: activeNode.id === n.id ? n.color : undefined }}>
                  {n.title}
                </div>
                <div className="text-[11px] text-slate-500 truncate mt-0.5">{n.chapters}</div>
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#090f1a] p-5 mt-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span
                className="text-xs font-mono-num px-2.5 py-0.5 rounded-full border"
                style={{
                  color: activeNode.color,
                  borderColor: `${activeNode.color}44`,
                  backgroundColor: `${activeNode.color}12`
                }}
              >
                {activeNode.tag}
              </span>
              <span className="text-xs font-mono-num text-slate-400">{activeNode.chapters}</span>
            </div>

            <h4 className="text-lg font-serif-sc font-bold text-slate-100 mb-2">
              {activeNode.title}
            </h4>

            <div className="text-xs font-mono-num text-[#d4a853] bg-[#d4a853]/10 border border-[#d4a853]/20 rounded-lg px-3 py-2 mb-3">
              {activeNode.metrics}
            </div>

            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              {activeNode.description}
            </p>

            <blockquote className="border-l-2 border-[#2dd4bf] pl-3.5 py-1 text-xs md:text-sm text-slate-300/90 italic bg-slate-900/50 rounded-r-lg">
              {activeNode.quote}
            </blockquote>
          </div>

          <div className="rounded-xl border border-amber-500/20 bg-amber-950/15 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200/90">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-300">衡天 7.2 / 7.3 位面跃迁核验：</strong>
              进入“画后时空”或“高维虚无”不凭名义自动加档，而是因为高维本体确实把下层整个复数叠加时空的每一条时间线当成实体触手揉捏、同化，完全满足<strong>乙类·绝对上下压制</strong>。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

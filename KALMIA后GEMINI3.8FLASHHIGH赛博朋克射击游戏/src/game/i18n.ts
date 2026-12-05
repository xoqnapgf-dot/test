/* ============================================================
   NEON REQUIEM // 霓虹安魂曲 — 本地化系统 (i18n)
   深度还原《赛博朋克 2077》官方中文俚语与风格
   ============================================================ */

export type Lang = "zh" | "en";

export const I18N = {
  zh: {
    // 标题与主页
    title: "霓虹安魂曲",
    subtitle: "夜之城 // 赛博朋克 2077",
    lore: "夜之城没有活着的传奇。荒坂与暴恐机动队的清道夫已将你的街区全面封锁——你的义体在过载轰鸣，手中握着改装智能枪。今夜，战至生命尽头，让整座城市记住你的名字。",
    jackIn: "接入神谕 // 开始作战",
    combatProtocol: "作战协议 // 控制指南",
    move: "战术移动",
    aimShoot: "准星瞄准 · 按住左键开火",
    dash: "克伦齐科夫突进 (无敌帧 / 撕裂碰撞)",
    sande: "斯安威斯坦 (时空减速 / 子弹时间)",
    hack: "快速破解「短路」(范围电磁过载)",
    switchWep: "切换武器",
    pauseMute: "战术暂停 · 静音",
    touchTip: "移动端支持：左半屏移动轮盘，右半屏瞄准开火，右侧快捷触发义体能力。",
    legendScore: "街头声望最高纪录",
    enterTip: "按回车键接入系统 · 所有音效与光影均由浏览器实时程序化演算",

    // 武器
    wep_smg: "应龙 // 智能冲锋枪",
    wep_smg_desc: "高射速微型自寻导弹药，倾泻风暴",
    wep_shotgun: "刽子手 // 技术霰弹枪",
    wep_shotgun_desc: "毁灭性八方重弹轰击，近距撕裂与强力击退",
    wep_railgun: "守望 // 贯穿电磁狙",
    wep_railgun_desc: "贯穿整条弹道的高能激光，引爆轨迹所有目标",

    // 义体能力
    sande_ready: "斯安威斯坦 就绪 [E]",
    sande_active: "斯安威斯坦 // 超频运转",
    sande_charging: "斯安威斯坦 冷却中",
    hack_ready: "快速破解「短路」就绪 [Q]",
    hack_charging: "RAM 缓冲重载中",
    dash_ready: "克伦齐科夫 就绪 [空格]",
    dash_charging: "突进伺服储能中",

    // HUD
    integrity: "生理机能 / 护甲完整度",
    wave: "波次",
    hostiles: "威胁目标",
    eddies: "欧罗储备",
    score: "街头声望",
    combo: "连杀倍率",
    secClear: "区域清空 // 威胁解除",
    secClearSub: "波次清剿奖励 +€$",
    ripperOpen: "老维的义体改装间通道已开启",
    bossWarning: "⚠ 暴恐机动队「曼提柯尔」空降拦截",
    bossSub: "最高威胁等级 — 逮捕或击毙，不死不休",
    bossName: "暴恐机动队 // 曼提柯尔特装重甲兵",
    waveInbound: "荒坂巡逻队逼近 — 今夜夜之城不眠",

    // 义体医生商店
    ripperTitle: "老维的地下义体改装间",
    ripperSub: "维克多诊所 // VIKTOR'S CLINIC",
    chromeUp: "改装",
    chromeUpAccent: "义体",
    spendTip: "把欧罗换成战斗力，V。下一个路口他们带了重家伙。",
    installed: "已植入",
    maxInstalled: "已达义体承载上限",
    installBtn: "植入义体",
    nanoRepair: "纳米修复药剂",
    deployNext: "重返街头 // 迎战波次",
    rarity_street: "街头流浪者",
    rarity_militech: "军用科技",
    rarity_legendary: "荒坂机密 // 传奇",

    // 暂停
    paused: "战术暂停",
    systemStandby: "神经义体待机",
    resume: "重返战斗",
    soundOn: "音效开启",
    soundOff: "静音模式",
    abort: "终止任务 // 返回主页",
    settings: "作战设置",
    langToggle: "切换语言 (EN)",

    // 游戏结束
    flatlined: "生物信号终止",
    flatlinedSub: "创伤小组白金会员 // 救援超时拒绝响应",
    newLegend: "★ 夜之城新传奇诞生 ★",
    finalScore: "最终声望",
    waveReached: "生还波次",
    kills: "击杀记录",
    bankedEddies: "获取欧罗",
    timeSurvived: "生还时间",
    streetLegend: "历史最高声望",
    reboot: "神经重启 // 再战一次",
    mainMenu: "返回主界面",
    rebootTip: "按 ENTER 键重新接入",

    // 升级详细信息
    upg_dmg_name: "超频武器核心",
    upg_dmg_desc: "+25% 枪械弹药杀伤力。发热严重，但拳拳到肉。",
    upg_rate_name: "神经突触触发器",
    upg_rate_desc: "+22% 武器射速。越过生物反射阈值，神经超频。",
    upg_multi_name: "多核分流弹仓",
    upg_multi_desc: "每次射击发射 +1 枚扩散弹头。",
    upg_pierce_name: "钨芯穿甲套件",
    upg_pierce_desc: "子弹穿透 +1 名敌对目标，穿甲不衰减。",
    upg_hp_name: "皮下装甲",
    upg_hp_desc: "+30 生理机能上限，同时立即注入 30 修复液。",
    upg_speed_name: "强化肌腱",
    upg_speed_desc: "+14% 战术移动速度。脚下如生风暴。",
    upg_dash_name: "克伦齐科夫助推器",
    upg_dash_desc: "突进冷却时间 -22%，闪避距离与灵活性大增。",
    upg_vamp_name: "吸血纳米虫群",
    upg_vamp_desc: "造成伤害的 5% 逆向转化为生理机能修复。",
    upg_magnet_name: "重力吸附线圈",
    upg_magnet_desc: "+75% 欧罗自动拾取距离，战利品自动飞入怀中。",
    upg_crit_name: "歧路司「光学义眼」",
    upg_crit_desc: "+10% 致命弱点暴击率，暴击造成 250% 毁灭伤害。",
    upg_second_heart_name: "副心脏 // 应急起搏",
    upg_second_heart_desc: "受到致命伤时立即抵消致死，爆发出全屏电磁波并恢复 60% 机能 (每局一次)。",
    upg_microgen_name: "微型高压发电机",
    upg_microgen_desc: "机能低于 35% 时，持续对周围敌人释放高压连锁电弧 (40伤害/秒)。",
  },
  en: {
    title: "NEON REQUIEM",
    subtitle: "NIGHT CITY // CYBERPUNK 2077",
    lore: "No living legends in Night City. Arasaka death squads locked down your sector — your cyberware is screaming, your smartgun is loaded. Tonight, you go out in a blaze of glory.",
    jackIn: "JACK IN // INITIATE COMBAT",
    combatProtocol: "COMBAT PROTOCOL // CONTROLS",
    move: "Move",
    aimShoot: "Aim · Hold LMB to Fire",
    dash: "Kerenzikov Dash (i-frames / shred)",
    sande: "Sandevistan (Slow-Mo Matrix)",
    hack: "Quickhack: Short Circuit (EMP Blast)",
    switchWep: "Switch Weapon",
    pauseMute: "Tactical Pause · Mute",
    touchTip: "Mobile controls: Left thumb moves, right thumb aims/fires, right buttons trigger cyberware abilities.",
    legendScore: "STREET LEGEND RECORD",
    enterTip: "PRESS ENTER TO JACK IN · PROCEDURAL GRAPHICS & AUDIO SYNTHESIZED IN-BROWSER",

    // weapons
    wep_smg: "YINGLONG // SMART SMG",
    wep_smg_desc: "High ROF homing micro-darts, bullet storm",
    wep_shotgun: "CARNAGE // TECH SHOTGUN",
    wep_shotgun_desc: "Devastating 8-pellet spread with heavy knockback",
    wep_railgun: "OVERWATCH // PIERCING RAILGUN",
    wep_railgun_desc: "Full-line penetrating laser beam that detonates targets",

    // abilities
    sande_ready: "SANDEVISTAN READY [E]",
    sande_active: "SANDEVISTAN // DILATING TIME",
    sande_charging: "SANDEVISTAN COOLING",
    hack_ready: "QUICKHACK READY [Q]",
    hack_charging: "RAM BUFFER RELOADING",
    dash_ready: "KERENZIKOV READY [SPACE]",
    dash_charging: "DASH SERVO RECHARGING",

    // HUD
    integrity: "INTEGRITY",
    wave: "WAVE",
    hostiles: "HOSTILES",
    eddies: "EDDIES",
    score: "SCORE",
    combo: "COMBO",
    secClear: "SECTOR CLEAR",
    secClearSub: "WAVE BONUS +€$",
    ripperOpen: "RIPPERDOC UPLINK READY",
    bossWarning: "⚠ MAXTAC MANTICORE INBOUND",
    bossSub: "MAXIMUM THREAT LEVEL — SURVIVE OR DIE",
    bossName: "MAXTAC // MANTICORE UNIT",
    waveInbound: "ARASAKA SQUADS INBOUND — NIGHT CITY NEVER SLEEPS",

    // shop
    ripperTitle: "VIKTOR'S BACKROOM CLINIC",
    ripperSub: "RIPPERDOC UPLINK // NC MEDICAL",
    chromeUp: "CHROME",
    chromeUpAccent: "UP",
    spendTip: "Spend your eddies, V. The next squad is coming with heavy military chrome.",
    installed: "INSTALLED",
    maxInstalled: "MAX CHROME REACHED",
    installBtn: "INSTALL",
    nanoRepair: "NANO-REPAIR STIM",
    deployNext: "DEPLOY // WAVE",
    rarity_street: "STREET",
    rarity_militech: "MILITECH",
    rarity_legendary: "ARASAKA // LEGENDARY",

    // pause
    paused: "PAUSED",
    systemStandby: "SYSTEM STANDBY",
    resume: "RESUME",
    soundOn: "SOUND ON",
    soundOff: "MUTED",
    abort: "ABORT RUN",
    settings: "SETTINGS",
    langToggle: "LANGUAGE: 中文",

    // gameover
    flatlined: "FLATLINED",
    flatlinedSub: "TRAUMA TEAM PLATINUM // RESPONSE TIMED OUT",
    newLegend: "★ NEW STREET LEGEND RECORD ★",
    finalScore: "FINAL SCORE",
    waveReached: "WAVE REACHED",
    kills: "CONFIRMED KILLS",
    bankedEddies: "EDDIES BANKED",
    timeSurvived: "TIME SURVIVED",
    streetLegend: "STREET LEGEND",
    reboot: "REBOOT // RUN IT BACK",
    mainMenu: "MAIN MENU",
    rebootTip: "PRESS ENTER TO REBOOT",

    // upgrades
    upg_dmg_name: "OVERCLOCKED BARRELS",
    upg_dmg_desc: "+25% projectile damage. Runs hot, hits like a truck.",
    upg_rate_name: "TRIGGER SYNAPSE",
    upg_rate_desc: "+22% fire rate. Bypasses your natural reflex threshold.",
    upg_multi_name: "SPLIT-CORE LOADER",
    upg_multi_desc: "+1 projectile per shot with spread coverage.",
    upg_pierce_name: "RAILGUN TIPS",
    upg_pierce_desc: "Shots pierce +1 enemy without damage falloff.",
    upg_hp_name: "DERMAL PLATING",
    upg_hp_desc: "+30 max integrity and immediately restores 30 now.",
    upg_speed_name: "REINFORCED TENDONS",
    upg_speed_desc: "+14% tactical movement speed.",
    upg_dash_name: "REFLEX BOOSTER",
    upg_dash_desc: "Dash cooldown reduced by 22%. Blink through fire.",
    upg_vamp_name: "VAMPIRIC NANITES",
    upg_vamp_desc: "Heal 5% of all damage dealt directly to your core.",
    upg_magnet_name: "GRAV COIL",
    upg_magnet_desc: "+75% eddie magnet radius. Loot flies to you.",
    upg_crit_name: "KIROSHI OPTICS",
    upg_crit_desc: "+10% crit chance. Crits deal 250% catastrophic damage.",
    upg_second_heart_name: "SECOND HEART // DEFIB",
    upg_second_heart_desc: "Prevents fatal damage once per run, emits an EMP blast and heals 60%.",
    upg_microgen_name: "MICROGENERATOR",
    upg_microgen_desc: "While under 35% HP, continuously zaps nearby enemies for 40 shock damage/s.",
  },
};

const LANG_KEY = "neon-requiem-lang-v1";

export function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "zh" || saved === "en") return saved;
    // detect browser locale
    const nav = navigator.language || "";
    if (nav.toLowerCase().startsWith("zh")) return "zh";
  } catch {
    /* ignore */
  }
  return "zh"; // default to Chinese as requested!
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }
}

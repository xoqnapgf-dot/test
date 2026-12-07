/**
 * 《铸魂者》70 行逐句电影级动态字体分镜表 (Kinetic Typography Storyboard)
 * 不来自 Suno JSON — 依据三语歌词的哲学张力、88 BPM 节拍与真实定音鼓滚奏逐句编排。
 * 16 种全画幅动态排版构图，确保全曲 4:13 绝不出现连续三句雷同的底栏字幕模板。
 */

export type KineticLayout =
  | 'monument-whisper'    // 序幕双段停顿：雾幕浮现 + 宽字距呼吸 + 德语命题停顿分拍
  | 'broadside-hero'      // 马克思宣言大字报：超大主词 + 铁印压线 + 流动从句
  | 'callout-book'        // 门前蓝书：斜向引线锚定画面真实蓝皮书
  | 'fracture-prism'      // 彼得堡寒冰：水平玻璃冰带折射错位字形
  | 'stone-drop'          // 物质在先：重铅字块从天砸落 + 弹簧回弹
  | 'blade-cleave'        // 自己的刀：刀光沿画面铁刃将 MESSER 物理劈成错位两半
  | 'negation-contrast'   // 二元否定对峙：镂空划除旧词 vs 炽亮实体新词
  | 'pillar-forest'       // 具象诗·孤立树林：词汇竖立在 7 棵真实孤树树干之上
  | 'triptych-slam'       // 三栏人名砸屏：Proudhon / Bakunin / Dühring 逐个铁红斩杀
  | 'squeeze-corner'      // 无容身之地：蓝图铁墙自右推进，物理挤压马克思字块
  | 'chorus-monument'     // 副歌四幕连拍：德文叠影 / 三联柱 / 碎裂准星 / 众王星图
  | 'axiom-plate'         // 德米特里蓝图公理：圣彼得堡建筑图纸级非对称精排
  | 'ark-prow'            // 钢铁方舟船首：V 形对称龙骨构图（冷蓝/怒琥珀双态）
  | 'constructivist-rage' // 马克思暴怒构成主义：反白铁印 / 满屏 SEELENHÄNDLER / 重压 ATLAS
  | 'duel-interrogation'  // 间奏双声法庭：活体对角刀锋甩切，尾句归零合一「ВЫ И Я」
  | 'intimate-flood'      // 终段低语至洪流：极简暗场 / 上升水线倒影 / 三联定格卡片
  | 'cathedral-finale';   // 终章半速圣殿：5.5秒超长呼吸双阶段揭示 + 众王星海

export type EntryDir = 'up' | 'down' | 'left' | 'right' | 'zoom' | 'split' | 'fade';

export interface LineStoryboard {
  layout: KineticLayout;
  /** 本句视觉锚点大词（用于构图层级与背景巨型景深水印） */
  hero: string;
  /** 副对比词（用于否定/分裂/天平/三联构图） */
  counter?: string;
  /** 镜头进入方向（与前一句退出方向形成连续动势） */
  entry: EntryDir;
  /** 导演镜头微偏 (-1..1) */
  camX?: number;
  camY?: number;
  camTilt?: number; // degrees
  /** 词谱抽屉中显示的中文导演手记 */
  note: string;
}

const s = (
  layout: KineticLayout,
  hero: string,
  entry: EntryDir,
  note: string,
  extra?: Partial<Pick<LineStoryboard, 'counter' | 'camX' | 'camY' | 'camTilt'>>
): LineStoryboard => ({ layout, hero, entry, note, ...extra });

export const LINE_STORYBOARD: LineStoryboard[] = [
  // ── 序幕 INTRO · 德语旁白 (0–1) ──
  s('monument-whisper', 'GESPENST', 'fade', '两拍呼吸：先出「Ein neues Gespenst」，1.8s 雾中静默后再亮「geht um in Europa」。'),
  s('monument-whisper', 'INDIVIDUALISMUS', 'zoom', '冷蓝雾潮横向漫过字身，1.5s 静默后核心命题「Individualismus」凝霜定格，引入 11.9s 定音鼓序奏。'),

  // ── 第一乐章 VERSE 1 · 马克思 德语 (2–11) ──
  s('broadside-hero', 'LONDON', 'left', '鼓点骤落，重铅字「LONDON」携煤气灯暖光压入左中景，铁红竖线砸地。', { camX: -0.015 }),
  s('callout-book', 'BLAUES BUCH', 'right', '两条普鲁士蓝细引线自台阶真实蓝皮书射出，将字块锚定为无名证物档案。', { camX: 0.01 }),
  s('fracture-prism', 'EIS', 'left', '唱至「Petersburger Eis」时，冻结涅瓦河冰带横切中屏，折射错位内部字形。', { camTilt: -0.6 }),
  s('broadside-hero', 'PROPHET', 'right', '高位右倾铁印宣言，「der glaubt, dass er die Welt beweist」冷嘲展开。', { camX: 0.018 }),
  s('stone-drop', 'MATERIE ZUERST', 'down', '「MATERIE」「ZUERST」如两块刻字基石砸落中轴，伴随镜头弹簧回弹与煤尘。', { counter: 'STEIN' }),
  s('blade-cleave', 'MESSER', 'split', '46.18s 唱到「Messer」瞬间，银蓝刀光沿画面铁刃劈落，字身物理裂为暖冷错位两半。', { camTilt: 0.9 }),
  s('negation-contrast', 'KLASSE', 'left', '镂空失色的「KLASSE」与「STAAT」并置：阶级不会思考，国家没有面孔。', { counter: 'STAAT' }),
  s('pillar-forest', 'BÄUME', 'up', '具象诗初现：书房双重曝光浮出孤树剪影，字词逐一立于树干之间。', { counter: 'WALD' }),
  s('triptych-slam', 'PROUDHON', 'zoom', '全屏三栏大字报砸屏：随口型毫秒级打出 Proudhon / Bakunin / Dühring 并铁红斜斩。', { counter: 'BAKUNIN|DÜHRING' }),
  s('squeeze-corner', 'KEIN PLATZ', 'left', '普鲁士蓝算术网格墙自右逼近，物理挤压马克思字块，在 2.41s 静默真空中定格「KEIN PLATZ.」。', { camX: -0.025 }),

  // ── 第一副歌 CHORUS 1 · 英语合唱 ×2 (12–19) ──
  s('chorus-monument', 'NEW GHOST', 'zoom', '巨幅德文原句叠影横贯尖塔上空，主标题「A NEW GHOST」携极光推进。', { counter: '0' }),
  s('chorus-monument', 'ONLY PROOF', 'up', '三联竖柱连切：NO ARMY（暗划）→ NO ANTHEM（暗划）→ 炽亮「ONLY PROOF.」。', { counter: '1' }),
  s('chorus-monument', 'THEOREM', 'split', '巨型「THEOREM」与「AXIOM」双层对峙，精密准星锁定后在拍点碎为冰尘。', { counter: '2' }),
  s('chorus-monument', 'KINGDOM?', 'fade', '高空拉远，欧洲夜空逐一点亮彼此独立的霜金王冠坐标星环。', { counter: '3' }),
  s('chorus-monument', 'NEW GHOST', 'zoom', '第二遍副歌景别推近、双层 3D 浑天仪展开，霜金辉光升温。', { counter: '0b' }),
  s('chorus-monument', 'ONLY PROOF', 'up', '三联柱以更快弹跳节奏再临，金线贯穿地平。', { counter: '1b' }),
  s('chorus-monument', 'THEOREM', 'split', '第二次准星狙击再度落空，几何证明纹丝不动。', { counter: '2b' }),
  s('chorus-monument', 'KINGDOM?', 'fade', '星环扩展覆盖整座大陆，随即圆规虹膜切入圣彼得堡。', { counter: '3b' }),

  // ── 第二乐章 VERSE 2 · 德米特里 俄语 (20–31) ──
  s('axiom-plate', 'СЧИТАЮ.', 'right', '圆规虹膜展开涅瓦寒冰，冷峻公理版式：先退「Я не стреляю」，再亮「СЧИТАЮ.」。', { counter: '01' }),
  s('negation-contrast', 'КЛАСС', 'left', '巨型空心「КЛАСС」被冷蓝细线划除，下方实体冰白「ЛЮДИ」骤然点亮。', { counter: 'ЛЮДИ' }),
  s('pillar-forest', 'ДЕРЕВЬЯ', 'up', '7 条发光蓝图轴线精准锚定画面 7 棵真实孤树，词汇按「по одному」逐棵点名。', { counter: 'ЛЕС' }),
  s('negation-contrast', 'ИСТОРИЯ', 'right', '冷冽数学不等式构图：「ИСТОРИЯ ≠ БОГ」，破除历史神明幻象。', { counter: 'БОГ' }),
  s('axiom-plate', 'ЖИВЫХ', 'left', '建筑图纸双栏对比：眼前活着的人 vs 尚未出生者。', { counter: '05' }),
  s('axiom-plate', 'ЗАКОНОМ', 'right', '冷静如判决书的斜体西里尔大字，游标尺随踩镲步进。', { counter: '06' }),
  s('axiom-plate', 'СОБОЙ', 'left', '逻辑推演箭头展开：以自由之名施暴即自我矛盾。', { counter: '07' }),
  s('negation-contrast', 'НЕ БОЙ', 'split', '105.26s 唱到「сбой」（故障）瞬间触发微幅扫描线色散错位，随即冷静复位。', { counter: 'СБОЙ' }),
  s('axiom-plate', 'ДИАГНОЗ', 'right', '聚焦钢制圆规与游标卡尺微距，精密标尺框住「ДИАГНОЗ ≡ ПРИГОВОР」。', { counter: '09' }),
  s('axiom-plate', 'ЦЕПЬ', 'up', '两条竖向蓝图铁栏升起，框住「ЦЕПЬ → НОВЫЙ ЗАБОР」。', { counter: '10' }),
  s('axiom-plate', 'НЕ ВОЮЮ', 'left', '退入深蓝留白，将旧世界的战争归入历史脚注。', { counter: '11' }),
  s('ark-prow', 'КОВЧЕГ', 'zoom', '钢铁方舟首次劈浪现身，对称 V 形船首龙骨线托起「КОВЧЕГ」。', { counter: 'cold' }),

  // ── 第二副歌 CHORUS 2 · 英语合唱 单遍 (32–35) ──
  s('chorus-monument', 'NEW GHOST', 'zoom', '冷蓝幽灵第三次掠过欧洲，镜头稳步推近。', { counter: '0' }),
  s('chorus-monument', 'ONLY PROOF', 'up', '无军队，无颂歌，唯余铁证。', { counter: '1' }),
  s('chorus-monument', 'THEOREM', 'split', '底部地平线开始渗出焦灼铁红——暴怒前兆。', { counter: '2' }),
  s('chorus-monument', 'KINGDOM?', 'fade', '熔炉热浪迅速抬升，无缝炸裂切入马克思第三乐章。', { counter: '3' }),

  // ── 第三乐章 VERSE 3 · 马克思 暴怒德语 (36–45) ──
  s('constructivist-rage', 'FREIHEIT', 'down', '反白铁印「FREIHEIT」巨幅砸下，将「饥饿者签字」压缩在狭小底栏。', { counter: 'stamp', camTilt: -1.1 }),
  s('constructivist-rage', 'FREIWILLIG', 'left', '对角跷跷板构图：高悬「FREIWILLIG」↔ 坠落「STERBEN」。', { counter: 'seesaw', camTilt: 1.0 }),
  s('constructivist-rage', 'WECHSEL', 'right', '冷白干净汇票版式被碎裂火漆红环打断。', { counter: 'clean' }),
  s('constructivist-rage', 'KAUFT', 'zoom', '焦灼红光脉冲，重复重音「KAUFT」刺穿羊皮纸。', { counter: 'pulse' }),
  s('ark-prow', 'NACH WESTEN', 'left', '怒火琥珀滤镜重塑方舟船首，化作载满双手的西行铁船。', { counter: 'warm' }),
  s('ark-prow', 'NEBRASKA', 'right', '铆钉航运模板大字：「NEBRASKA · DAKOTA — NEUE ERDE, ALTE WÄNDE」。', { counter: 'warm2' }),
  s('constructivist-rage', 'SEELENHÄNDLER!', 'zoom', '全曲最具冲击力的满屏爆裂：双行巨字「SEELEN / HÄNDLER!」横贯 92% 银幕并剧烈震颤！', { counter: 'blast' }),
  s('constructivist-rage', 'DIE FABRIK?', 'split', '双极镜像质问随弦乐劈砍闪现：「DIE FABRIK?」↔「DAS LICHT?」。', { counter: 'mirror' }),
  s('constructivist-rage', 'ATLAS', 'up', '「ATLAS」顶天立地高悬上沿，青铜浑天仪沉重压顶。', { counter: 'atlas_top' }),
  s('constructivist-rage', 'ARBEITER', 'down', '「ARBEITER」被物理纵向压扁于画面底端，随后在「FLUCH.」中反弹，引入定音鼓轰鸣。', { counter: 'atlas_crush' }),

  // ── 桥段 BRIDGE · 德俄双声法庭对决 (46–53) ──
  s('duel-interrogation', 'PRODUKTIONSMITTEL?', 'left', '对角铁刃向右扩张至 64%，马克思在熔炉烈焰中抛出第一问。', { camX: -0.02 }),
  s('duel-interrogation', 'СОЗДАЛ ИХ.', 'right', '铁刃猛然左甩，德米特里冷峻截断：不归阶级，不归国家。', { camX: 0.02 }),
  s('duel-interrogation', 'MÄRCHEN!', 'left', '铁刃再度右倾，火光四溅：那是富人的童话！', { camX: -0.022 }),
  s('duel-interrogation', 'СКАЗКА.', 'right', '寒冰反击：而你们的是编给战火中人的寓言。', { camX: 0.022 }),
  s('duel-interrogation', 'GESCHICHTE!', 'left', '压迫感拉满：历史会判我正确！', { camX: -0.026 }),
  s('duel-interrogation', 'НЕ СУДЬЯ.', 'right', '1.38s 极寒法庭静默：历史不是法官。', { camX: 0.026 }),
  s('duel-interrogation', 'WER RICHTET?', 'left', '仅 0.95s 短促质问悬于刀锋：那由谁来审判？', { camX: -0.016 }),
  s('duel-interrogation', 'ВЫ И Я.', 'split', '随 7 连击定音鼓滚奏，倾斜铁刃归零锁直 50/50，暖金「ВЫ」与冰蓝「Я」在白光中合一！'),

  // ── 第四乐章 VERSE 4 · 德米特里 低语至高潮 (54–61) ──
  s('intimate-flood', 'БОЛЕН.', 'fade', '硝烟散尽，极简暗蓝静场，近乎耳语的宽字距低吟。', { counter: 'whisper' }),
  s('intimate-flood', 'СПОКОЕН.', 'fade', '孤光缓缓亮起：我不医治它，我建造新的世界。', { counter: 'calm' }),
  s('ark-prow', 'РАСЧЁТ', 'up', '诺亚之子与精密演算：钢铁龙骨随弦乐攀升。', { counter: 'noah' }),
  s('intimate-flood', 'ПОТОП', 'up', '动态正弦海平线自下而上物理漫过「ПОТОП」，水面上下呈现明暗倒影折射！', { counter: 'flood' }),
  s('intimate-flood', 'В ОГНЕ', 'left', '左舷短暂腾起旧世界旗帜的余烬烈焰。', { counter: 'fire' }),
  s('intimate-flood', 'НА ВОСТОК', 'right', '镜头掠过破晓海面，虚线蓝图航线引向东方长城（090° E）。', { counter: 'east' }),
  s('intimate-flood', 'ИТОГ', 'zoom', '情绪蓄势收束：我不过是推演的终局。', { counter: 'sum' }),
  s('intimate-flood', 'Я ОТВЕТ.', 'zoom', '2.5 秒三联震撼定格卡片：「ВОПРОС.」→ 巨型「Я ОТВЕТ.」→ 冰冷「Я НЕ БОГ.」，引爆终章！', { counter: 'triad' }),

  // ── 终章副歌 FINAL CHORUS · 英语全合唱 (62–69) ──
  s('chorus-monument', 'NEW GHOST', 'zoom', '最大能量爆发：全合唱 + 浑天仪 + 暖金冰蓝交融极光。', { counter: '0b' }),
  s('chorus-monument', 'ONLY PROOF', 'up', '三联巨柱高速推进，全频段能量拉满。', { counter: '1b' }),
  s('chorus-monument', 'THEOREM', 'split', '熔炉阿特拉斯记忆残影一闪而过，定理依旧屹立。', { counter: '2b' }),
  s('chorus-monument', 'KINGDOM?', 'fade', '209.84s 吊镲轰鸣，跃入半速圣殿终章。', { counter: '3b' }),
  s('cathedral-finale', 'COLD & BLUE', 'zoom', '半速 5.5 秒圣殿呼吸：方舟残影叠印，「COLD & BLUE」在 2.8s 回响中弥散。', { counter: '0' }),
  s('cathedral-finale', 'ONLY PROOF', 'up', '半速 5.3 秒三座圣殿石碑：NO ARMY / NO ANTHEM / ONLY PROOF.。', { counter: '1' }),
  s('cathedral-finale', 'THEOREM', 'split', '半速 5.4 秒双拱门证明：准星化作漫天冰尘消散于极光。', { counter: '2' }),
  s('cathedral-finale', 'KINGDOM?', 'fade', '2.82s 史诗静默停顿后亮出「EVERY MAN\'S A KINGDOM?」，24 颗独立星环升入破晓雾笛尾声。', { counter: '3' }),
];

if (LINE_STORYBOARD.length !== 70) {
  throw new Error(`LINE_STORYBOARD must contain 70 entries, found ${LINE_STORYBOARD.length}`);
}

export function getLineStoryboard(id: number): LineStoryboard {
  return LINE_STORYBOARD[Math.max(0, Math.min(LINE_STORYBOARD.length - 1, id))];
}

export const LAYOUT_LABELS: Record<KineticLayout, string> = {
  'monument-whisper': '雾幕分拍',
  'broadside-hero': '铅字宣言',
  'callout-book': '证物引线',
  'fracture-prism': '冰带折射',
  'stone-drop': '基石砸落',
  'blade-cleave': '刀锋劈字',
  'negation-contrast': '二元对峙',
  'pillar-forest': '孤树具象诗',
  'triptych-slam': '三栏斩名',
  'squeeze-corner': '蓝墙挤压',
  'chorus-monument': '副歌连拍',
  'axiom-plate': '公理图纸',
  'ark-prow': '方舟龙骨',
  'constructivist-rage': '构成主义铁印',
  'duel-interrogation': '刀锋法庭',
  'intimate-flood': '暗场与洪流',
  'cathedral-finale': '圣殿半速终章',
};

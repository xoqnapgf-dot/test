export interface CrossRef {
  targetId: string;
  targetLabel: string;
  relation: string;
}

export interface MarginalNote {
  tag: string;
  category: 'axiom' | 'physical' | 'construct' | 'critique' | 'restoration';
  summary: string;
  crossRef?: CrossRef;
}

export type MovementId =
  | 'prologue'
  | 'origin'
  | 'post-freedom'
  | 'history'
  | 'critique'
  | 'restoration';

export interface EssayParagraph {
  id: string;
  sectionNum: string; // §01 - §23
  sourceLine: number; // Exact line number in original .txt (1-33)
  movementId: MovementId;
  role:
    | 'axiom-quote'
    | 'manifesto-lead'
    | 'body'
    | 'body-core'
    | 'gate-motive'
    | 'gate-capacity'
    | 'ontology-verdict'
    | 'history-thesis'
    | 'dilemma'
    | 'bridge-thesis'
    | 'camp-critique'
    | 'lexical-clarification'
    | 'final-resolve';
  text: string;
  keyPhrases?: string[]; // Exact substrings inside `text` for subtle typographic emphasis in study mode
  marginalNote?: MarginalNote;
}

export interface MovementMeta {
  id: MovementId;
  roman: string;
  code: string;
  editorialTitle: string;
  editorialSubtitle: string;
  sourceLinesRange: string;
  tone: 'obsidian' | 'limestone' | 'slate' | 'parchment' | 'ivory';
}

export const ESSAY_HEADER = {
  collection: '适之选集',
  title: '《自由不绝对，即绝对不自由》',
  author: '—适之—',
} as const;

export const MOVEMENTS: MovementMeta[] = [
  {
    id: 'prologue',
    roman: '00',
    code: 'AXIOM · 纲领',
    editorialTitle: '公理立界：不妥协的方向',
    editorialSubtitle: '对待自由、恢复自由，审视自由与秩序的隐秘张力',
    sourceLinesRange: '原文第 6–7 行',
    tone: 'obsidian',
  },
  {
    id: 'origin',
    roman: 'I',
    code: 'PHYSIS · 本源',
    editorialTitle: '原始自然状态与绝对自由的物理实然',
    editorialSubtitle: '自由边界等同于物理能力边界 · 起跑点主客观统一与自然演化后果的切分',
    sourceLinesRange: '原文第 9–13 行',
    tone: 'limestone',
  },
  {
    id: 'post-freedom',
    roman: 'II',
    code: 'NOMOS · 规训',
    editorialTitle: '“后自由时代”的双重扼杀与抽象嫁接',
    editorialSubtitle: '动机起点的思想预检 × 能力施展的规则断路 × 物理执行实体的强行嫁接',
    sourceLinesRange: '原文第 15–19 行',
    tone: 'slate',
  },
  {
    id: 'history',
    roman: 'III',
    code: 'ENTROPY · 演化',
    editorialTitle: '文明史逆转：自由递减与“新锁链”',
    editorialSubtitle: '源于恐惧的自我分割 · 缓痛保障机制仅放缓自由消失的斜率',
    sourceLinesRange: '原文第 21–23 行',
    tone: 'parchment',
  },
  {
    id: 'critique',
    roman: 'IV',
    code: 'FRACTURE · 批判',
    editorialTitle: '秩序二难、双向瓦解与自由阵营的逻辑断裂',
    editorialSubtitle: '物理与构念的交错难题 · 奥地利学派及安那其资本主义“互不侵犯原则”批判',
    sourceLinesRange: '原文第 25–28 行',
    tone: 'ivory',
  },
  {
    id: 'restoration',
    roman: 'V',
    code: 'ANAMNESIS · 复归',
    editorialTitle: '不是“追求”赐予，而是“恢复”实然',
    editorialSubtitle: '词义前提的根本澄清 · 在现存构念夹缝中以原始逻辑撕裂樊笼',
    sourceLinesRange: '原文第 30–33 行',
    tone: 'obsidian',
  },
];

export const PARAGRAPHS: EssayParagraph[] = [
  {
    id: 'sec-01',
    sectionNum: '§01',
    sourceLine: 6,
    movementId: 'prologue',
    role: 'axiom-quote',
    text: '“自由不绝对，就是绝对不自由。”',
    marginalNote: {
      tag: '全篇第一公理',
      category: 'axiom',
      summary: '首尾闭合的非妥协性母命题，在终章原句重申以完成论证回环。',
      crossRef: {
        targetId: 'sec-20',
        targetLabel: '§20 终章重申处',
        relation: '首尾回环印证',
      },
    },
  },
  {
    id: 'sec-02',
    sectionNum: '§02',
    sourceLine: 7,
    movementId: 'prologue',
    role: 'manifesto-lead',
    text: '这并非一句空洞的口号，亦非某种特定的情境，更不是刻板的教条。它代表着一种根本性的东西、一种不妥协的态度，以及一种方向，指引人类应当如何去对待自由、恢复自由，并认识自由与秩序之间复杂而隐秘的关系。',
    keyPhrases: ['一种根本性的东西、一种不妥协的态度，以及一种方向', '对待自由、恢复自由'],
    marginalNote: {
      tag: '三重定性与方向',
      category: 'axiom',
      summary: '开篇即埋下“恢复自由”而非“追求自由”的伏笔，并在终章完成语义清算。',
      crossRef: {
        targetId: 'sec-22',
        targetLabel: '§22 “恢复”词义澄清',
        relation: '伏笔与终极展开',
      },
    },
  },
  {
    id: 'sec-03',
    sectionNum: '§03',
    sourceLine: 9,
    movementId: 'origin',
    role: 'body',
    text: '若要真正洞悉何为“绝对的自由”，必须将目光投向人类文明最深处的源头——那段尚未被社会契约与后天构念污染的原始时代，甚至是前部落时期的自然状态。在人类刚刚从人猿时代蜕变而来的漫长岁月里，社会处于一种绝对混沌的无秩序状态。那是一段极其黑暗、野蛮、放纵，却在客观上保障了“绝对自由”的历史时期。在这段岁月里，个体的行为不受任何抽象规则的约束，其自由的边界完全等同于自身物理能力的边界。',
    keyPhrases: ['尚未被社会契约与后天构念污染的原始时代', '其自由的边界完全等同于自身物理能力的边界'],
    marginalNote: {
      tag: '本体等式确立',
      category: 'physical',
      summary: '自由边界 ≡ 物理能力边界。去除一切后天规范评价，还原自由的客观尺度。',
      crossRef: {
        targetId: 'sec-11',
        targetLabel: '§11 现代规则切断物理能力',
        relation: '古今对照',
      },
    },
  },
  {
    id: 'sec-04',
    sectionNum: '§04',
    sourceLine: 10,
    movementId: 'origin',
    role: 'body',
    text: '在原始状态下，一个原始人可以去行使任何他想要做、且在物理上能够做到的事情。这种对本能的释放是赤裸而直接的，无论是杀人、掠夺、裸奔、强奸，只要是个体的意愿所致，且其力量足以支撑这一意愿的达成，他便可以毫无阻碍地去执行。当然，这并不意味着个体可以脱离客观物理现实去为所欲为，因为所谓的“想做”，其物理结果必然会受到个体自身生理机能与自然环境的限制。',
    keyPhrases: ['任何他想要做、且在物理上能够做到的事情', '受到个体自身生理机能与自然环境的限制'],
  },
  {
    id: 'sec-05',
    sectionNum: '§05',
    sourceLine: 11,
    movementId: 'origin',
    role: 'body-core',
    text: '但只要是能力所及，个体的本能意志就能够在客观现实中得到最直接的贯彻。这种状态表明，真正的“绝对自由”在远古时期不仅存在，而且是作为一种客观的物理事实普遍存在于早期的人类社会结构之中。',
    keyPhrases: ['作为一种客观的物理事实普遍存在于早期的人类社会结构之中'],
    marginalNote: {
      tag: '实然性证明',
      category: 'physical',
      summary: '绝对自由并非乌托邦空想，而是人类早期曾普遍存在的客观物理事实。',
    },
  },
  {
    id: 'sec-06',
    sectionNum: '§06',
    sourceLine: 12,
    movementId: 'origin',
    role: 'body',
    text: '值得厘清的是，原始人的绝对自由并不意味着他的行为不会带来任何物理后果。一个原始人行使自由去杀死另一个原始人，被杀者的同类同样拥有行使绝对自由进行反杀与复仇的权利。这种随之而来的暴力反馈、甚至被大自然反噬的结果，属于物理世界规律在人类互动中的直接映射，而非对自由本身的逻辑否定。结果导向的论调并不能在逻辑和事实上否定一个人是否具备绝对自由。一个原始人当然可以按照自己的意愿去杀人放火，他也必然需要承受自然界或其他人类实体带来的物理后果。',
    keyPhrases: ['属于物理世界规律在人类互动中的直接映射，而非对自由本身的逻辑否定', '结果导向的论调并不能在逻辑和事实上否定一个人是否具备绝对自由'],
    marginalNote: {
      tag: '驳斥结果导向论',
      category: 'physical',
      summary: '他人的反杀与大自然的反噬同属物理互动映射，不构成对施动者起初自由的逻辑否定。',
    },
  },
  {
    id: 'sec-07',
    sectionNum: '§07',
    sourceLine: 13,
    movementId: 'origin',
    role: 'body-core',
    text: '就如同现代社会，一个人想要去跑一千米，并且他也有相应的体力去跑，但在奔跑的过程中，他可能因为意外摔跤，或者突发心脏病而未能完成目标；又或者他在跑完之后，因为被查出使用了兴奋剂等客观原因，导致最终的结局与他最初的目的产生了巨大的偏差。但这些后续的“结果”与“意外”，完全无法用来否定他在起跑时所拥有的、主观目的与客观现实相统一的绝对自由。绝对自由的核心在于“确实可以做到，并且也想要去做”。至于随之而来的物理或生理后果，那属于自然规律演化的范畴，而非对自由的剥夺。如果要求一种连自然规律都可以无视、连物理后果都可以豁免的“自由”，那就不再是探讨现实人类的自由，而是陷入了纯粹的超现实幻想，哪怕是对于原始人来说，也不可能产生这种违背最基本认知和逻辑的荒诞想法。',
    keyPhrases: [
      '起跑时所拥有的、主观目的与客观现实相统一的绝对自由',
      '绝对自由的核心在于“确实可以做到，并且也想要去做”',
    ],
    marginalNote: {
      tag: '核心定义锚点',
      category: 'axiom',
      summary: '起跑瞬间的主客观统一即绝对自由；苛求豁免自然规律后果则是超现实荒诞幻想。',
    },
  },
  {
    id: 'sec-08',
    sectionNum: '§08',
    sourceLine: 15,
    movementId: 'post-freedom',
    role: 'body',
    text: '当人类跨入现代社会，即步入“后自由时代”，绝对自由的物理统一性便在社会建构的蚕食下不复存在。现代人在践行自身意志时，不再仅仅面对物理规律的制约，而是面临着人类后天繁衍出的法律秩序与内化在文明血脉中的道德的双重审判。',
    keyPhrases: ['步入“后自由时代”', '法律秩序与内化在文明血脉中的道德的双重审判'],
    marginalNote: {
      tag: '时代断代',
      category: 'construct',
      summary: '现代社会被重新界定为“后自由时代”：主客观物理统一性遭法律与道德双重瓦解。',
      crossRef: {
        targetId: 'sec-21',
        targetLabel: '§21 后自由时代的边界探索',
        relation: '概念呼应',
      },
    },
  },
  {
    id: 'sec-09',
    sectionNum: '§09',
    sourceLine: 16,
    movementId: 'post-freedom',
    role: 'bridge-thesis',
    text: '这种后天社会构念对绝对自由的抹杀，是全方位且极具隐蔽性的，它分别从“动机产生”与“能力施展”这两个维度对个体进行了深度的规训。',
    keyPhrases: ['“动机产生”与“能力施展”这两个维度'],
  },
  {
    id: 'sec-10',
    sectionNum: '§10',
    sourceLine: 17,
    movementId: 'post-freedom',
    role: 'gate-motive',
    text: '首先，在动机产生的起点上，后天构念完成了对个体的思想预检与自我阉割。在现代社会中，当一个个体产生某种偏离社会轨道的原始冲动（例如杀人或夺取他人财产）时，他首先迎头撞上的便是法律的威慑、道德的谴责以及自我良心的拷问。在权衡利弊——诸如对稳定生活的依恋、对漫长刑期的恐惧、不愿亡命天涯的理性计算之下，个体的原始动机往往在萌芽阶段就达成了自我否定。这种自我否定并非源于物理客观条件的不允许，而是因为人类后天建构的、抽象的规则已经深度内化为个体的心理机制，迫使个体在最开始的起因处就将自由的欲望彻底抹杀。这与原始时代那种纯粹出自本能和随性喜好、仅受自然物理规律考验的决定，有着本质的区别。',
    keyPhrases: ['思想预检与自我阉割', '在最开始的起因处就将自由的欲望彻底抹杀'],
    marginalNote: {
      tag: '第一道闸门 · 起点内化',
      category: 'construct',
      summary: '抽象规则内化为心理利弊计算，使自由意志在萌芽起因处即完成自我阉割。',
    },
  },
  {
    id: 'sec-11',
    sectionNum: '§11',
    sourceLine: 18,
    movementId: 'post-freedom',
    role: 'gate-capacity',
    text: '其次，在能力施展的环节上，抽象的秩序建构强行切断了物理能力与现实结果之间的联系。在现代社会中，即便一个个体在主观意愿上冲破了道德防线，且在物理能力上完全具备执行某项行为的条件，社会建构也会通过无形的规则网络剥夺其施展能力的条件。例如，在某些实施严格管制的地区，一个个体即便拥有充足的资金和健全的四肢，也无法在商店里直接购买到一把普通的菜刀。阻碍他买到菜刀的，不是他的物理行走能力，也不是他的语言沟通能力，而是人类后天凭空捏造出的抽象法律秩序。',
    keyPhrases: ['强行切断了物理能力与现实结果之间的联系', '无法在商店里直接购买到一把普通的菜刀'],
    marginalNote: {
      tag: '第二道闸门 · 外部断路',
      category: 'construct',
      summary: '以“管制区买菜刀”为例证：物理机能完备，却被无形规则网络剥夺施展条件。',
      crossRef: {
        targetId: 'sec-03',
        targetLabel: '§03 原始物理能力边界',
        relation: '反向对照',
      },
    },
  },
  {
    id: 'sec-12',
    sectionNum: '§12',
    sourceLine: 19,
    movementId: 'post-freedom',
    role: 'ontology-verdict',
    text: '法律、道德和伦理观念，本质上并非物理世界天然存在的实体，而是基于统治阶级的需要、特定群体的偏好以及人类整体在理性互动中妥协产出的后天抽象构念。然而，为了让这些非切实的抽象概念干预真实的物理世界，人类不得不创造出警察、法院、监狱等切实的物理执行实体。这相当于人类用一套抽象的、主观的规则，强行嫁接在真实的物理事件与人类整体之上，直接否定了作为客观规律存在的人类最初的绝对自由。这种双重扼杀不仅使人类在行动上寸步难行，更严重的是，经过数千年的演变，这些后天构念已经深深侵蚀了人类自身的理性，导致人类在面对绝对自由时产生本能的恐惧、质疑和自我否定，从而将这种抽象的、压迫性的力量扭曲为一种天经地义的真理。这正是集体主义和人类建构中最具压迫性的一面。',
    keyPhrases: [
      '创造出警察、法院、监狱等切实的物理执行实体',
      '用一套抽象的、主观的规则，强行嫁接在真实的物理事件与人类整体之上',
      '将这种抽象的、压迫性的力量扭曲为一种天经地义的真理',
    ],
    marginalNote: {
      tag: '抽象构念的物理嫁接',
      category: 'construct',
      summary: '非实体的法律伦理借警察、法院、监狱介入物理世界，并进一步篡改人类理性认知。',
      crossRef: {
        targetId: 'sec-19',
        targetLabel: '§19 主观原则与强权同构',
        relation: '深层同构批判',
      },
    },
  },
  {
    id: 'sec-13',
    sectionNum: '§13',
    sourceLine: 21,
    movementId: 'history',
    role: 'history-thesis',
    text: '从历史演化的宏观视角来看，人类的文明史实际上就是一部个体不断交出自由、不断失去自由的历史。人类并没有通过文明的进步获得更多的自由，相反，我们只是在不断失去那个在原始时代曾拥有的、完整的绝对自由。',
    keyPhrases: ['人类的文明史实际上就是一部个体不断交出自由、不断失去自由的历史'],
    marginalNote: {
      tag: '逆进步主义史观',
      category: 'critique',
      summary: '彻底翻转“文明演进带来更多自由”的世俗叙事，指出文明史实为自由单向流失史。',
    },
  },
  {
    id: 'sec-14',
    sectionNum: '§14',
    sourceLine: 22,
    movementId: 'history',
    role: 'body',
    text: '人类在原始时代，恰恰是出于对绝对自由（也就是伴随绝对自由而来的绝对混乱与不确定性）的极度恐惧，才主动进行了各种社会建构，开始自我分割、压制并抹杀自由。然而，当人类的理性高度发达，终于察觉到自身处境的荒谬与窒息时，他们却并未尝试去摧毁樊笼、恢复本原，而是走上了一条用理性的逻辑兜圈子、创造新锁链的道路。为了缓和绝对奴役的痛苦，人类发明了法条、宗教教义、工会组织、民主投票以及自然法学说。',
    keyPhrases: ['出于对绝对自由（也就是伴随绝对自由而来的绝对混乱与不确定性）的极度恐惧', '用理性的逻辑兜圈子、创造新锁链的道路'],
    marginalNote: {
      tag: '恐惧起源与新锁链',
      category: 'critique',
      summary: '源于对混乱的恐惧而作茧自缚；理性觉醒后发明的五大制度仅是用逻辑编织新锁链。',
      crossRef: {
        targetId: 'sec-22',
        targetLabel: '§22 恢复本原之辩',
        relation: '概念呼应',
      },
    },
  },
  {
    id: 'sec-15',
    sectionNum: '§15',
    sourceLine: 23,
    movementId: 'history',
    role: 'body-core',
    text: '然而，这些所谓的保障机制在本质上只是在放缓人类自由彻底消失的进度，它们无一例外，都是为了否定和禁锢绝对自由而量身定制的，人类绝不可能从中获取到真正的、无边界的自由。',
    keyPhrases: ['只是在放缓人类自由彻底消失的进度', '都是为了否定和禁锢绝对自由而量身定制的'],
  },
  {
    id: 'sec-16',
    sectionNum: '§16',
    sourceLine: 25,
    movementId: 'critique',
    role: 'dilemma',
    text: '一个社会如果想要维持最低限度的秩序，在逻辑与实操上面临着极大的挑战。它要么必须像原始社会那样，彻底抛弃后天的人类构念，纯粹遵循物理原理进行赤裸裸的掠夺与防卫；要么，它就必须包含一套能够完美处理自然物理世界与人类主观构念相互交错的机制。而这种处理机制，必须起始于客观的物理现实，建立在人类建构之上，并且在任何时候都具备绝对的普适性与一致性。',
    keyPhrases: ['起始于客观的物理现实，建立在人类建构之上，并且在任何时候都具备绝对的普适性与一致性'],
    marginalNote: {
      tag: '秩序维持的二难命题',
      category: 'critique',
      summary: '非原始秩序若要成立，其底层机制必须以客观物理现实为起点并保持绝对普适一致。',
    },
  },
  {
    id: 'sec-17',
    sectionNum: '§17',
    sourceLine: 26,
    movementId: 'critique',
    role: 'body',
    text: '如果一件在物理上切实发生的行为，可以在社会运行中直接被某种凭空构建的“权利观念”或“法定规则”所全盘否定，那么反过来，一切契约、权利与法律也同样可以在物理上被直接暴力的物理行为所无情否定。这种逻辑的双向瓦解如果得不到解决，整个“社会”的存在基础就会彻底消失。',
    keyPhrases: ['这种逻辑的双向瓦解如果得不到解决，整个“社会”的存在基础就会彻底消失'],
    marginalNote: {
      tag: '双向瓦解悖论',
      category: 'critique',
      summary: '抽象规则否定物理事实 ⇄ 物理暴力否定抽象契约：不自洽将导致社会根基自我湮灭。',
    },
  },
  {
    id: 'sec-18',
    sectionNum: '§18',
    sourceLine: 27,
    movementId: 'critique',
    role: 'bridge-thesis',
    text: '因此，任何关于自由社会的理论，其底层框架必须能够对人与人之间发生物理接触的具体内容，做出清晰、一致界定。',
    keyPhrases: ['对人与人之间发生物理接触的具体内容，做出清晰、一致界定'],
  },
  {
    id: 'sec-19',
    sectionNum: '§19',
    sourceLine: 28,
    movementId: 'critique',
    role: 'camp-critique',
    text: '在这一问题上，即使是以逻辑缜密、具备一致性的奥地利经济学派，以及安那其资本主义阵营，也都展现出了逻辑断裂与不一致性：它们一方面激烈地承认物理实在性，抗拒任何公权力的强制干预；另一方面，它们却又强行引入了带有强烈主观偏好和人类后天构念的规则——最典型代表便是“互不侵犯原则”。然而，一个承认物理实在性、且以个体的自由为核心的社会，显然不可能也不应该以某些人的特定主观喜好去确立全社会的运行原则——即使这看似挽回了些许自由——否则，“自我所有权”以及“互不侵犯”本身，就会沦为一种私人口味与道德偏见的强加，其在实质上与他们所猛烈批判的国家主义强权别无二致，同样是以抽象概念对个人物理自由的变相侵害。',
    keyPhrases: [
      '奥地利经济学派，以及安那其资本主义阵营，也都展现出了逻辑断裂与不一致性',
      '最典型代表便是“互不侵犯原则”',
      '与他们所猛烈批判的国家主义强权别无二致，同样是以抽象概念对个人物理自由的变相侵害',
    ],
    marginalNote: {
      tag: '奥派与安资的逻辑断裂',
      category: 'critique',
      summary: '“自我所有权”与“互不侵犯原则”实为特定主观偏好，强加于人即与国家主义强权同构。',
      crossRef: {
        targetId: 'sec-12',
        targetLabel: '§12 后天抽象构念批判',
        relation: '理论标尺回溯',
      },
    },
  },
  {
    id: 'sec-20',
    sectionNum: '§20',
    sourceLine: 30,
    movementId: 'restoration',
    role: 'axiom-quote',
    text: '“自由不绝对，就是绝对不自由。”',
    marginalNote: {
      tag: '母命题回环重申',
      category: 'restoration',
      summary: '经历源头考掘、现代规训解剖与学派批判后，母命题获得完整的本体论重量。',
      crossRef: {
        targetId: 'sec-01',
        targetLabel: '§01 开篇首句',
        relation: '回溯开篇总纲',
      },
    },
  },
  {
    id: 'sec-21',
    sectionNum: '§21',
    sourceLine: 31,
    movementId: 'restoration',
    role: 'body',
    text: '重申这一概念，在于确立一种非妥协性的方向与态度，在充满压迫与建构的后自由时代，探索出那条最大程度接近自由的物理边界线。',
    keyPhrases: ['探索出那条最大程度接近自由的物理边界线'],
  },
  {
    id: 'sec-22',
    sectionNum: '§22',
    sourceLine: 32,
    movementId: 'restoration',
    role: 'lexical-clarification',
    text: '在此，必须做出一个澄清：我们如今看似在漫长的黑暗中寻找自由的曙光，但实际上，我们并没有在“追求”或“寻找”某种虚无缥缈的新权利，我们仅仅是在“恢复”人类最初被夺走的绝对自由。追求与争取，在词义上暗示着自由是一种有待社会赐予、有待契约批准的后天建构物，这在无形中承认了统治与奴役的先在性；而“恢复”则是一种事实宣告，它表明绝对自由是每一个自然个体与生俱来的、最基本的物理实然状态。',
    keyPhrases: [
      '我们仅仅是在“恢复”人类最初被夺走的绝对自由',
      '承认了统治与奴役的先在性',
      '“恢复”则是一种事实宣告，它表明绝对自由是每一个自然个体与生俱来的、最基本的物理实然状态',
    ],
    marginalNote: {
      tag: '“追求” vs “恢复”',
      category: 'restoration',
      summary: '“追求”默认奴役先在、等待赐予；“恢复”宣告物理自由先在于一切统治契约。',
      crossRef: {
        targetId: 'sec-02',
        targetLabel: '§02 开篇“恢复自由”',
        relation: '首尾呼应',
      },
    },
  },
  {
    id: 'sec-23',
    sectionNum: '§23',
    sourceLine: 33,
    movementId: 'restoration',
    role: 'final-resolve',
    text: '人类是否能够在彻底回归绝对自由的状态下依然维持秩序的平稳运转？这是一个无法做出先验预测的命题。然而，我们并不应当将不可预测的秩序平衡作为阻碍探索的借口，而是应当将“自由不绝对，即绝对不自由”作为一个永不妥协的方向、立场与决断。在现存的人类构念与秩序夹缝中，用最原始、最基本的逻辑去撕裂那些虚妄的樊笼，一步一步恢复我们原本拥有的绝对自由。',
    keyPhrases: [
      '这是一个无法做出先验预测的命题',
      '用最原始、最基本的逻辑去撕裂那些虚妄的樊笼，一步一步恢复我们原本拥有的绝对自由',
    ],
    marginalNote: {
      tag: '终极决断',
      category: 'restoration',
      summary: '悬置不可先验预测的秩序平衡焦虑，在现存构念夹缝中以最原始逻辑拆解虚妄樊笼。',
    },
  },
];

export interface ConceptEntry {
  id: string;
  term: string;
  polarity: 'physical' | 'construct' | 'synthesis';
  definition: string;
  paragraphIds: string[];
}

export const CONCEPT_INDEX: ConceptEntry[] = [
  {
    id: 'c-absolute-freedom',
    term: '绝对自由（物理实然）',
    polarity: 'physical',
    definition: '核心在于“确实可以做到，并且也想要去做”，其边界严格等同于个体自身物理能力的边界。',
    paragraphIds: ['sec-01', 'sec-03', 'sec-05', 'sec-07', 'sec-20', 'sec-22'],
  },
  {
    id: 'c-consequence',
    term: '物理后果与自然演化',
    polarity: 'physical',
    definition: '反杀复仇、自然反噬或一千米途中的意外偏差，皆属自然规律演化，不能逆向否定起跑时的绝对自由。',
    paragraphIds: ['sec-04', 'sec-06', 'sec-07'],
  },
  {
    id: 'c-construct',
    term: '后天社会构念与物理嫁接',
    polarity: 'construct',
    definition: '法律、道德、伦理并非天然实体，而是借警察、法院、监狱等物理执行体强行嫁接于真实物理世界的抽象规则。',
    paragraphIds: ['sec-08', 'sec-09', 'sec-10', 'sec-11', 'sec-12'],
  },
  {
    id: 'c-new-chains',
    term: '缓痛机制与“新锁链”',
    polarity: 'construct',
    definition: '法条、宗教教义、工会组织、民主投票、自然法学说仅放缓自由消失的进度，本质仍是禁锢绝对自由。',
    paragraphIds: ['sec-13', 'sec-14', 'sec-15'],
  },
  {
    id: 'c-nap-fracture',
    term: '“互不侵犯原则”的逻辑断裂',
    polarity: 'synthesis',
    definition: '奥地利学派与安那其资本主义在承认物理实在性的同时强加主观道德偏好，与国家主义强权同构。',
    paragraphIds: ['sec-16', 'sec-17', 'sec-18', 'sec-19'],
  },
  {
    id: 'c-restoration',
    term: '“恢复”而非“追求”',
    polarity: 'synthesis',
    definition: '拒绝暗示统治先在性的“追求/争取”，宣告恢复自然个体与生俱来的物理实然状态。',
    paragraphIds: ['sec-02', 'sec-21', 'sec-22', 'sec-23'],
  },
];

export type Source = {
  id: number;
  category: 'study' | 'review' | 'philosophy';
  label: string;
  title: string;
  authors: string;
  year: string;
  journal: string;
  doi?: string;
  url: string;
  summary: string;
  finding: string;
  limit: string;
  keywords: string;
};

export const sources: Source[] = [
  {
    id: 1,
    category: 'study',
    label: '死后脑组织的细胞功能恢复',
    title: 'Restoration of brain circulation and cellular functions hours post-mortem',
    authors: 'Vrselja, Z., Daniele, S. G., et al.',
    year: '2019',
    journal: 'Nature 568, 336-343',
    doi: '10.1038/s41586-019-1099-1',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6844189/',
    summary: 'BrainEx 在猪死亡后 4 小时开始对离体脑进行灌流，持续 6 小时，观察到微循环、代谢及部分细胞功能的恢复。',
    finding: '细胞死亡并不是全脑在同一瞬间发生的开关事件。一部分神经元、胶质细胞和血管功能，可以在特定实验条件下被维持或恢复。',
    limit: '实验没有观察到与正常整合脑功能有关的有组织全局电活动，也没有测试原有记忆、人格或主观体验。灌流液含抑制神经活动的成分，因此结果也不能证明全局活动永远不可能恢复。猪脑细胞恢复不等于人类复活。',
    keywords: 'BrainEx 猪脑 灌流 缺血 细胞 死亡 复活 电活动',
  },
  {
    id: 2,
    category: 'study',
    label: '全身缺血后的部分器官恢复',
    title: 'Cellular recovery after prolonged warm ischaemia of the whole body',
    authors: 'Andrijevic, D., Vrselja, Z., et al.',
    year: '2022',
    journal: 'Nature 608, 405-412',
    doi: '10.1038/s41586-022-05016-1',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9518831/',
    summary: 'OrganEx 在猪全身温缺血 1 小时后进行 6 小时灌流，改善了循环，恢复了多个器官的部分分子和细胞过程。',
    finding: '供能、抗损伤和循环支持需要协同工作；让心脏局部出现电活动，与让动物作为一个完整个体恢复，是不同层次的结果。',
    limit: '这是非存活动物实验，动物处于麻醉条件下。实验未证明正常有组织脑电活动、意识、记忆或独立生存恢复。头颈部不自主运动也不能当作人格或意识回归的证据。',
    keywords: 'OrganEx 猪 器官 心脏 供血 灌流 复苏 缺血',
  },
  {
    id: 3,
    category: 'review',
    label: '记忆痕迹如何长期存在',
    title: 'A Synaptic Framework for the Persistence of Memory Engrams',
    authors: 'Rao-Ruiz, P., Visser, E., et al.',
    year: '2021',
    journal: 'Frontiers in Synaptic Neuroscience 13, 661476',
    doi: '10.3389/fnsyn.2021.661476',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8024575/',
    summary: '综述记忆印迹细胞、突触连接、树突棘与分子反馈等机制，讨论记忆在结构和蛋白质持续变化中怎样维持。',
    finding: '记忆与特定细胞群之间的连接、连接效能和分子调节密切相关；它不是刻在脑表面的一幅可直接读出的图。',
    limit: '长期记忆所需的全部物理条件仍未被完整确定。不能把“连接很重要”简化成“只保留一张静态连线图就足以恢复一个人”。综述中的许多机制仍是待检验模型。',
    keywords: '记忆 突触 神经元 印迹 engram 树突棘 连接 分子 人格',
  },
  {
    id: 4,
    category: 'study',
    label: '失忆不一定等于记忆被抹去',
    title: 'Engram Cells Retain Memory Under Retrograde Amnesia',
    authors: 'Ryan, T. J., Roy, D. S., et al.',
    year: '2015',
    journal: 'Science 348, 1007-1013',
    doi: '10.1126/science.aaa5542',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5583719/',
    summary: '在特定药物诱导失忆的活体小鼠模型中，定向光遗传激活记忆印迹细胞，能够引出与先前学习有关的行为。',
    finding: '“信息还在，但常规线索提取不出来”与“信息载体已经损毁”是两种不同情形。你的“重新点亮旧路径”直觉，在前一种情形中有实验上的相似物。',
    limit: '对象是活着的小鼠，激活的是经过标记的特定细胞群，结果是特定记忆相关行为。它没有从尸体中恢复人类自传记忆，也不支持用任意、持续电刺激重建被毁记忆。',
    keywords: '失忆 记忆 提取 光遗传 小鼠 激活 路径 Ryan',
  },
  {
    id: 5,
    category: 'review',
    label: '脑死亡不等于心脏刚刚停止',
    title: 'Pediatric and Adult Brain Death/Death by Neurologic Criteria Consensus Guideline',
    authors: 'Greer, D. M., Kirschen, M. P., Lewis, A., et al.',
    year: '2023',
    journal: 'Neurology 101, 1112-1132',
    doi: '10.1212/WNL.0000000000207740',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10791061/',
    summary: '美国多学会的成人及儿童神经学死亡判定共识指南，强调永久性全脑整体功能丧失、严格评估与排除混杂因素。',
    finding: '心搏骤停、无反应、单次未见脑电和规范判定的脑死亡，不是可以互换的词。脑死亡也不是要求每一个脑细胞都已经分解。',
    limit: '这是特定临床与法律语境中的专业指南，不是关于灵魂或个人同一性的实验，也不是全球统一的法律文本。网页不提供诊断方法，不能用于判断任何现实个体的生死。',
    keywords: '脑死亡 心搏骤停 判定 指南 AAN 临床 意识 EEG',
  },
  {
    id: 6,
    category: 'review',
    label: '标本保存的是什么',
    title: 'Technical Note on Fixatives',
    authors: 'Yi, L. / NICHD Microscopy and Imaging Core',
    year: '2023',
    journal: 'NIH / NICHD 技术资料，8 月',
    url: 'https://www.nichd.nih.gov/sites/default/files/inline-files/Using_Fixatives_for_Tissue_Preparation.pdf',
    summary: '说明固定剂如何通过蛋白交联等方式稳定组织形态，以及固定对组织和生物分子的影响。完整资料为 5 页 PDF。',
    finding: '形态被保存，不代表细胞的代谢、膜功能和神经传导仍活着。化学固定标本与未经固定、仍可能有部分活性的离体组织，必须区别讨论。',
    limit: '这是组织学技术说明，不是复苏研究。没有证据表明输血和电刺激能让常规固定或塑化的人体标本重新成为有认知功能的生命体。',
    keywords: '固定 标本 福尔马林 甲醛 塑化 蛋白 交联 保存',
  },
  {
    id: 7,
    category: 'philosophy',
    label: '相似的人，还是同一个人',
    title: 'Personal Identity',
    authors: 'Olson, E. T.',
    year: '持续更新',
    journal: 'Stanford Encyclopedia of Philosophy',
    url: 'https://plato.stanford.edu/entries/identity-personal/',
    summary: '区分人格特征、人格地位、跨时间的个人同一性、心理连续性、生物连续性，以及生存中究竟什么重要。',
    finding: '“他还记得过去”“他像过去的那个人”和“他在数值意义上就是原来的人”不是同一个命题。不同哲学立场会对同一复生情形给出不同解释。',
    limit: '没有一项已经达成共识的实验能判定“原来的第一人称是否回来了”。这也不等于科学证明原主体必然消失；把结果规定为新人，属于世界观选择。',
    keywords: '哲学 自我 意识 灵魂 身份 人格 同一性 心理连续性 Olson',
  },
  {
    id: 8,
    category: 'review',
    label: '脑褶皱与个人记忆不是一回事',
    title: 'Investigation of the Mechanisms Underlying the Development and Evolution of the Cerebral Cortex Using Gyrencephalic Ferrets',
    authors: 'Shinmyo, Y., Hamabe-Horiike, T., Saito, K., Kawasaki, H.',
    year: '2022',
    journal: 'Frontiers in Cell and Developmental Biology 10, 847159',
    doi: '10.3389/fcell.2022.847159',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8977464/',
    summary: '综述大脑皮层折叠、发育与演化，解释脑回、脑沟以及皮层组织几何结构的形成。',
    finding: '宏观褶皱与皮层的发育和空间组织有关。要讨论一个人的具体记忆，更关键的是微观网络与功能状态，而非表面纹路是否相似。',
    limit: '这不是死后记忆恢复实验，也不能用褶皱数量判断人格或记忆保存量。脑形状完整只是很粗的条件，不是足够的判据。',
    keywords: '褶皱 脑回 脑沟 皮层 发育 神经 结构 记忆',
  },
];

export const chapters = [
  { id: 'answer', title: '核心结论', en: 'THE ANSWER' },
  { id: 'science', title: '科学边界', en: 'THE SCIENCE' },
  { id: 'memory', title: '记忆与自我', en: 'MEMORY & SELF' },
  { id: 'experiment', title: '设定实验', en: 'THOUGHT LAB' },
  { id: 'world', title: '社会回声', en: 'THE AFTERMATH' },
  { id: 'sources', title: '资料索引', en: 'THE REFERENCES' },
];

export const worldPhases = [
  {
    label: '第一例归来',
    title: '首先被改变的，不是死亡，而是“证据”。',
    intro: '一个陌生的生命说出死者的私事，并不足以说明全部机制。最早的争论会围绕可重复性、记忆真实性与这个生命是否正在受苦。',
    points: [
      ['科学共同体', '独立核验细胞、网络与沟通能力，排除信息泄露、暗示和表演；即使证实旧记忆，也不宣称测到了灵魂。'],
      ['家属与归来者', '家属可能把相似当作重逢，归来者却可能不承认旧关系。既要支持哀伤，也不能要求他扮演死者。'],
      ['最先的底线', '先保障舒适、沟通与拒绝权。不能因为他外形像标本，就默认可以无麻醉地试验或展览。'],
    ],
  },
  {
    label: '稀缺与垄断',
    title: '只有一个施术者，意味着一条永远拥挤的队伍。',
    intro: '当每例都耗费大量时间和体力，技术不会自动变成廉价永生。真正稀缺的是施术者的能力、时间，以及复生后的照护。',
    points: [
      ['谁能排在前面', '财富、政治地位、亲缘、公共利益和个体意愿会竞争。收费与分配规则决定这是一种救助，还是身份特权。'],
      ['保护也可能是囚禁', '政府或组织可能寻求监管、独占或强迫施术；施术者也需要人身安全、拒绝权与不被无限索取的边界。'],
      ['遗体成为资源', '保存需求可能上升，也可能诱发盗取、走私、虚假保存与“代办复活”骗局。法阵若必须持续维持，还会出现新的依赖关系。'],
    ],
  },
  {
    label: '身份的重写',
    title: '一份死亡证明之后，可能出现两套互相冲突的权利。',
    intro: '若世界观规定原主体已死、归来的是新人，那么旧人的遗产与新人的自主权需要分别处理，不能只靠“他还记得”一条标准。',
    points: [
      ['婚姻、遗产与债务', '遗产可能已经分配、伴侣可能重新生活。是否恢复旧身份、设立新身份或给予继受权，必须是新制度的选择，不存在可直接套用的全球答案。'],
      ['秘密与证言', '残存记忆可能有价值，也可能混杂错记、暗示和编造。归来者不是天然可靠的证人，更不是可强制读取的数据库。'],
      ['同意的两道门', '死者生前是否授权，是第一道门；新主体醒来后是否愿意继续接受维持，是第二道门。家属付款不等于拥有这个人。'],
    ],
  },
  {
    label: '与新人共处',
    title: '最漫长的部分，是让他有一个不属于过去的未来。',
    intro: '复生只是一个开端。损伤不愈、身体缺失、沟通困难和对法阵的依赖，都会让长期生活与照护成为核心问题。',
    points: [
      ['照护，而不是收藏', '为可能有体验的生命建立可访问的沟通、教育、疼痛管理和独立权益代表；不能用记忆缺损作为剥夺尊严的理由。'],
      ['单点失效', '若维持依赖唯一施术者，他的衰老、拒绝或死亡会成为公共危机。若法阵可独立运行，瓶颈则转移到创建新个体的数量，而非所有既有生命的存续。'],
      ['不会自动发生的事', '没有再生就不等于不死；没有复制能力就没有无限军团；没有感染机制就不会凭空爆发丧尸瘟疫。宗教和公众的态度也不会只有一种。'],
    ],
  },
];

export const settingRules = [
  {
    title: '“肉体不变”与“脑能工作”，需要怎样兼容？',
    text: '如果不变指伤口、缺损和腐败外观不被修复，这个规则可以成立，但神经膜、离子梯度、递质释放与蛋白质维护仍必须能够动态变化。若每一个分子都永远冻结，就无法放电、学习或形成新记忆。更自洽的写法是：法阵维持必要的微观功能，却不修复宏观损伤；或者明确由魔法替代已失效的细胞过程。',
  },
  {
    title: '持续刺激，能代替一个大脑自行思考吗？',
    text: '不能把持续刺激等同于持续思考。神经网络依赖有选择的放电、抑制与反馈，而不是所有线路一直通电。若法阵强制重放同一活动，复生体可能只是在循环输出，而非自由学习的主体。若想写成新人，应规定：法阵只维持运行条件，具体活动由剩余网络自主产生。',
  },
  {
    title: '只剩大脑和神经的“树根生命”，会是什么状态？',
    text: '它可以在幻想设定中成立，但必须额外解决微循环、氧与营养、废物清除、胶质支持和组织的机械保护。现实中，把神经网络完整剥离出来而不损坏微血管和连接，本身就远超一般解剖的能力。没有肌肉就不能自行爬行，没有完好的眼耳和相应通路就不能自然看听。可为它设置有限的魔法或接口沟通，但不要从“会思考”直接跳到“会说话”。',
  },
  {
    title: '腐败的尸体和化学固定标本，也能走同一套逻辑吗？',
    text: '不能只把它们当作程度更差的新鲜组织。腐败可能破坏细胞、微血管和承载信息的细节；固定或塑化则以化学和物理方式改变组织。若仍能复生，法阵必须额外提供非生理的信号载体或功能代偿。若信息已经不可区分地丢失，只让残存结构重新运行，就没有依据准确找回那些具体经历。',
  },
  {
    title: '怎样判断他记得，而不是只产生了熟悉的反应？',
    text: '在设定中，可以通过多个彼此独立、未提前透露的经历核对、灵活迁移和新学习来加强证据，并区分语言、技能、情绪熟悉感与自传记忆。单次认人、一个动作或一句口头禅都不够。即使旧记忆得到核实，也只是支持心理上的连续性，不能据此把哲学上的“同一个主体”当成已经证明。',
  },
];

export const conclusionText = `余识 / AFTERMIND\n关于神经重启、记忆与个人同一性的研究笔记\n\n一、技术边界\n现实中，输血、电刺激或启动心脏不足以让死亡的人恢复为具有认知功能的生命。功能性神经组织还需要供氧、代谢、微循环、离子稳态和细胞维护。BrainEx 与 OrganEx 只证明了部分细胞或器官功能的恢复，未证明人类复活、意识或旧记忆恢复。\n\n二、记忆边界\n记忆与微观连接、突触效能、细胞和分子状态密切相关，不是记录在脑褶皱上的图案。若相关信息载体和网络功能仍保留，部分旧记忆在充分支持下可能被重新提取；这是条件性推测，不是死后人类研究的已证事实。已经失去的具体信息不能靠无差别刺激凭空补出。\n\n三、自我边界\n意识活动暂时中断，并不能证明原来的主体已被替换。科学尚无公认方法判定复生前后第一人称是否数值同一。“原主体已死、归来的是新人”可以是作者的世界观公理，而不是神经科学定论。没有原来的意识不等于没有任何意识，新的体验主体也可能出现。\n\n四、设定一致性\n不修复宏观伤损可以与魔法代偿兼容；但若分子状态绝对不变，就无法思考和学习。固定标本、腐败组织和仅存神经的个体，需要额外的功能代偿规则。复生不自动带来运动、言语、感官或不死。\n\n五、社会后果\n唯一而耗时的施术者会形成稀缺、排队、保护或控制、遗体保存市场和长期照护压力。身份、继承、婚姻和证言都需要新制度。生前授权不能取代归来者当前的自主意愿。若他具有感受能力，就不应被当作遗物、财产或可任意终止的工具。\n\n说明\n本文是科学资料分析与虚构设定推演，不是医疗建议、实验方案或生死判定工具。互动实验不提供临床概率。`;

export function completeResearchNote() {
  return `${conclusionText}\n\n资料索引\n${sources.map((s) => `[${s.id}] ${s.authors} (${s.year}). ${s.title}. ${s.journal}.\n${s.url}\n支持：${s.finding}\n边界：${s.limit}`).join('\n\n')}`;
}
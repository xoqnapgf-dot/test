export type Condition = 'fresh' | 'damaged' | 'roots' | 'decay' | 'fixed' | 'missing';
export type Support = 'stimulation' | 'physiology' | 'ritual';
export type Scenario = {
  condition: Condition;
  trace: number;
  support: Support;
  senses: number;
};

export const conditionNames: Record<Condition, string> = {
  fresh: '新近死亡，脑组织大体完整',
  damaged: '大脑或身体存在局部损伤',
  roots: '仅剩大脑与部分神经组织',
  decay: '已出现明显腐败',
  fixed: '经过化学固定的人体标本',
  missing: '大脑缺失，仅存外周神经',
};

export const supportNames: Record<Support, string> = {
  stimulation: '仅输血与持续刺激',
  physiology: '完整生理支持（假定）',
  ritual: '法阵持续代偿（虚构）',
};

export const traceNames = ['相关信息已丢失', '仅存部分痕迹', '相关微结构大多保留'];
export const senseNames = ['无可靠沟通通道', '有限输入与表达', '可用的感官与表达'];

export const presets: { id: Condition; label: string; scenario: Scenario }[] = [
  { id: 'fresh', label: '完整大脑', scenario: { condition: 'fresh', trace: 2, support: 'ritual', senses: 2 } },
  { id: 'damaged', label: '局部损伤', scenario: { condition: 'damaged', trace: 1, support: 'ritual', senses: 1 } },
  { id: 'roots', label: '神经树根', scenario: { condition: 'roots', trace: 1, support: 'ritual', senses: 1 } },
  { id: 'decay', label: '腐败遗体', scenario: { condition: 'decay', trace: 0, support: 'ritual', senses: 0 } },
  { id: 'fixed', label: '固定标本', scenario: { condition: 'fixed', trace: 1, support: 'stimulation', senses: 0 } },
  { id: 'missing', label: '大脑缺失', scenario: { condition: 'missing', trace: 0, support: 'ritual', senses: 0 } },
];

export const defaultScenario: Scenario = { ...presets[2].scenario };

export function evaluateScenario(s: Scenario) {
  const brainMissing = s.condition === 'missing';
  const magic = s.support === 'ritual';
  const fixed = s.condition === 'fixed';
  const decayed = s.condition === 'decay';
  const trace = brainMissing ? 0 : Math.max(0, Math.min(2, s.trace));
  let title = '让结构运行，不等于让死者归来。';
  let reality = '目前没有证据能用这种方式恢复死者的认知功能。';

  if (brainMissing) {
    title = '神经还在，不代表记忆的载体还在。';
    reality = '外周神经不能替代已失去的大脑记忆网络。若要恢复旧人格，需要加入超出“重启残存结构”的全新信息来源。';
  } else if (fixed) {
    title = magic ? '被保存的形状，需要另一种运行法则。' : '形态保存了，生命过程却没有。';
    reality = '化学固定改变蛋白与组织功能。输血、电刺激或普通生理支持不能把常规固定标本恢复成有认知功能的生命。';
  } else if (decayed) {
    title = trace === 0 ? '被腐败抹掉的，不只是一段时间。' : '能剩下多少，取决于微观信息。';
    reality = '明显腐败可能同时毁坏细胞功能与记忆信息。表面还能辨认出大脑，不能据此判断认知能力可恢复。';
  } else if (s.support === 'stimulation') {
    title = '信号不是燃料，刺激不是生命支持。';
    reality = '只有输血与刺激不足以维持脑功能：微循环、供氧、代谢、废物清除和细胞稳态都不能省略。';
  } else if (s.condition === 'roots') {
    title = '身体没有归来，新的生活仍可能开始。';
    reality = '无身体神经体的长期整合认知没有被这些研究证明。微血管、胶质与组织支持也不能在“剥出神经”时被一并省略。';
  } else if (s.support === 'physiology') {
    reality = '这更接近对尚存活组织的功能挽救；但“完整支持”是输入假设，不代表已能恢复死者的整合脑功能。';
  }

  let memory = trace === 2
    ? '若相关网络还能自主运行，可能保留较多旧记忆与思维倾向；仍不能保证全部、准确或随时可提取。'
    : trace === 1
      ? '可能出现片段记忆、熟悉感或部分技能。缺失的经历不能仅凭持续刺激准确补全。'
      : '没有可用的原记忆痕迹，就没有理由准确恢复原有经历。生成的新内容不等于找回旧记忆。';

  if (brainMissing) memory = '原脑记忆网络已不在。让残余外周神经活动，不会自行重建原主人的自传记忆。';
  else if (!magic && (fixed || decayed || s.support === 'stimulation')) memory = `不能先假定已恢复思考和提取。即使${traceNames[trace]}，信息仍可能因为功能失效而无法使用。`;

  const rule = !magic
    ? '尚未采用超自然代偿。请不要把现实中的细胞恢复研究，当作该个体能够醒来的保证。'
    : brainMissing
      ? '本实验中的法阵只代偿运行条件，不凭空重造大脑或召回丢失信息。因此“恢复原人格”仍不成立。'
      : fixed || decayed
        ? '除了供能与稳态，还必须规定法阵如何替代受损膜、失活蛋白和化学固定带来的功能障碍；这已不是通常的电刺激。'
        : '法阵维持必要微观功能，不修复宏观缺损，也不补回丢失的信息。网络须能自主变化，而非仅被强迫重放。';

  const embodiment = s.condition === 'roots'
    ? (s.senses === 0 ? '没有肌肉和可靠接口，不能自然行动、说话或把“无反应”解释成“无体验”。' : '通过假定的接口有限沟通；没有肌肉与眼耳，不会自然获得行走、言语和正常感官。')
    : s.senses === 0
      ? '无可靠表达时，不能仅凭沉默认定没有体验。需要谨慎的沟通与福利评估。'
      : s.senses === 1
        ? '有限表达可能掩盖真实认知能力。恢复输入输出仍需要正确通路与适应，不是简单接上线。'
        : '可用感官与表达是额外假定，损坏器官和断裂通路不会因大脑活动而自动修好。';

  const ethics = brainMissing || trace === 0
    ? '记忆缺失不是“可被拥有”的理由。若新的系统能形成感受，应保护其福利与自主性。'
    : '即使能说出死者的秘密，也不能要求他继承旧关系。身份争议不应暂停对其感受和意愿的保护。';

  return { title, reality, memory, rule, embodiment, ethics, trace, magic };
}

export function scenarioNote(s: Scenario) {
  const r = evaluateScenario(s);
  return `余识 / 思想实验档案\n\n注意：这是虚构设定的定性分析，不是实验方案、临床概率或生死判断。\n\n你的前提\n组织状态：${conditionNames[s.condition]}\n记忆痕迹：${traceNames[s.trace]}\n维持方式：${supportNames[s.support]}\n输入输出：${senseNames[s.senses]}\n主体规则：沿用作者公理，原主体不回归；这不是科学定论。\n\n${r.title}\n\n现实边界\n${r.reality}\n\n记忆推演\n${r.memory}\n\n必须补足的规则\n${r.rule}\n\n身体与表达\n${r.embodiment}\n\n伦理优先项\n${r.ethics}\n\n固定限制\n法阵不自动修复宏观身体损伤，不凭空补回已丢失的记忆。没有旧意识不代表不能出现新体验。\n\n证据入口\nBrainEx: https://pmc.ncbi.nlm.nih.gov/articles/PMC6844189/\nOrganEx: https://pmc.ncbi.nlm.nih.gov/articles/PMC9518831/\n记忆印迹: https://pmc.ncbi.nlm.nih.gov/articles/PMC8024575/\n个人同一性: https://plato.stanford.edu/entries/identity-personal/`;
}
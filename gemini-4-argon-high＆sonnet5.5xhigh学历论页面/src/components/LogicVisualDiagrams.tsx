import React from 'react';
import { Reveal, type Tone } from './ui';

interface FlowNode {
  tone: Tone;
  title: string;
  lines: string[];
  foot?: string;
}

interface FlowSpec {
  kicker: string;
  nodes: FlowNode[];
  links: string[];
  caption?: string;
}

// "一图读懂": short flow diagrams. They are plain HTML so they scale with the font-size control
// and re-stack vertically on narrow screens (no horizontal scrolling, no tiny SVG text).
const SPECS: Record<string, FlowSpec> = {
  'prop-1': {
    kicker: '一图读懂 · 筛选的是什么',
    nodes: [
      { tone: 'gold', title: '教育机构实际筛选', lines: ['基础教育：标准答案的机械记忆与练习', '高等教育：对既定学术范式与规则的服从、适应'], foot: '适应性与服从度' },
      { tone: 'blue', title: '得到的能力', lines: ['记忆力强、善于揣摩教育者的意图', '擅长对同类内容举一反三'], foot: '至多可称“技能”' },
      { tone: 'seal', title: '推不出', lines: ['“教育程度越高，智力越上乘”', '智力是宽泛、广义的概念'], foot: '二者并无必然联系' },
    ],
    links: ['→', '→'],
    caption: '另：智商测试与教育同构——越适应教育分数越高，分数越高越说明智商高，智商高则学历高（原文称之为循环论证）。',
  },
  'prop-2': {
    kicker: '一图读懂 · 两个不同的概念',
    nodes: [
      { tone: 'blue', title: '素质', lines: ['中性概念：对既定标准的践行程度', '职业素质、公共卫生意识、社交礼仪', '表面、即时可见'], foot: '高学历者常显得素质高，有一定理由' },
      { tone: 'seal', title: '道德', lines: ['更内敛：主动的善举与封闭的价值观', '需长时间相处或意外情景才能判断', '带有相当大的主观成分'], foot: '学历无法提供证明，结论不确定' },
    ],
    links: ['≠'],
  },
  'prop-3': {
    kicker: '一图读懂 · 知识的围墙',
    nodes: [
      { tone: 'seal', title: '封建时代', lines: ['存在对知识具备实际垄断的权威组织'] },
      { tone: 'gold', title: '早些时候', lines: ['有耐心与机遇，仍可寻觅能交流解答的人'] },
      { tone: 'green', title: '现在', lines: ['网络交流、自媒体视频、公开课录像、人工智能'], foot: '知识挣脱了束缚' },
    ],
    links: ['→', '→'],
    caption: '所以：这一观点通常在当下的现实里不成立（原文）。',
  },
  'prop-4': {
    kicker: '一图读懂 · 红利为何缩水',
    nodes: [
      { tone: 'gold', title: '社会共识与偏见', lines: ['招聘方、应聘者与大众据此以学历为准'], foot: '学历仍具决定性地位' },
      { tone: 'blue', title: '人口与企业需求', lines: ['高学历所获利益不断缩水', '含金量被稀释，本科有时已不够'], foot: '高低学历者同层竞争' },
      { tone: 'seal', title: '未来', lines: ['高学历是否一定带来好工作', '无法完全确定'] },
    ],
    links: ['→', '→'],
  },
  'prop-5': {
    kicker: '一图读懂 · 至少肯定其一',
    nodes: [
      { tone: 'blue', title: '具备适应的能力', lines: ['适应所得高学历所需的适应与学习能力'] },
      { tone: 'seal', title: '财富或权力', lines: ['足够规避本应拥有的能力'] },
      { tone: 'gold', title: '有底气', lines: ['展现自己的优越感'], foot: '原文：这一命题是正确的' },
    ],
    links: ['或', '⇒'],
  },
  'prop-6': {
    kicker: '一图读懂 · 一个动作，三重反证',
    nodes: [
      { tone: 'gold', title: '遇到异见', lines: ['不符合预设答案、主观认为有问题，或单纯不喜欢'] },
      { tone: 'seal', title: '先亮学历', lines: ['要求对方出示学历，或声明自己的学历', '按需要移动“学历”的门槛'] },
      { tone: 'blue', title: '反向自证', lines: ['智力与学历相符：存疑', '素质：低', '道德：低'] },
    ],
    links: ['→', '→'],
  },
};

export const ChapterLogicSvgDiagram: React.FC<{ sectionId: string }> = ({ sectionId }) => {
  const spec = SPECS[sectionId];
  if (!spec) return null;
  return (
    <div className="card !p-4 sm:!p-5">
      <div className="kicker mb-3">{spec.kicker}</div>
      <div className="flex flex-col items-stretch gap-2 md:flex-row md:gap-3">
        {spec.nodes.map((n, i) => (
          <React.Fragment key={n.title}>
            <Reveal delay={i * 110} className="min-w-0 flex-1">
              <div className={`flow-node tone-edge-${n.tone} h-full`}>
                <div className={`font-serif text-[1.02em] font-bold tone-text-${n.tone}`}>{n.title}</div>
                <ul className="mt-1.5 space-y-1 text-[0.84em] leading-relaxed text-[var(--text-primary)]">
                  {n.lines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
                {n.foot && <div className="mt-2 border-t border-[var(--border-subtle)] pt-2 text-[0.78em] font-semibold text-[var(--text-secondary)]">{n.foot}</div>}
              </div>
            </Reveal>
            {i < spec.nodes.length - 1 && (
              <div className="flow-link" aria-hidden="true">
                <span className="hidden md:inline">{spec.links[i] ?? '→'}</span>
                <span className="md:hidden">{{ '→': '↓', '⇒': '⇓' }[spec.links[i] ?? '→'] ?? spec.links[i]}</span>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
      {spec.caption && <p className="mt-3 text-[0.8em] leading-relaxed text-[var(--text-secondary)]">{spec.caption}</p>}
    </div>
  );
};

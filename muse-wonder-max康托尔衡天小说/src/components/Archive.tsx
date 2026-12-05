import { useState } from 'react';
import { Users, Scale, FileText, Library, CheckCircle2, PenLine, AlertCircle } from 'lucide-react';
import { PEOPLE, FACTS_ATTESTED, FACTS_INVENTED, SOURCES } from '../data/appendix';

type Tab = 'people' | 'facts' | 'about' | 'sources';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'people', label: '人物小传', icon: Users },
  { id: 'facts', label: '史实与虚构', icon: Scale },
  { id: 'about', label: '关于那份文本', icon: FileText },
  { id: 'sources', label: '资料来源', icon: Library },
];

const DIMS: [string, string, string][] = [
  ['破', '破坏', '一次作用实际造成的破坏（焦耳与覆盖模型）'],
  ['控', '掌控', '对一片范围的整体接管——物质与范围本身'],
  ['域', '影响范围', '特殊能力所及的范围 × 它压制过的最强目标'],
  ['御', '防御', '承受过什么攻击而未被摧毁'],
  ['速', '速度', '移动、反应、投送三项分开记，须注明机制'],
  ['算', '计算层级', '有限算力，或图灵跃迁 0′、0″、0⁽ω⁾……'],
  ['性', '特性', '不灭、复活、跨界、元叙事认知等，只标注不折算'],
];

const TAGS: [string, string][] = [
  ['〔实〕', '已确认：文本直接展示'],
  ['〔下〕', '下限：只能确认至少如此'],
  ['〔推〕', '推定：写明推定链推出'],
  ['〔隐〕', '未观测：规模被收束或隐藏'],
  ['〔缺〕', '缺：文本完全没有涉及'],
  ['〔若采信〕', '条件记录：来源未通过归因审查'],
];

const RULES: [string, string][] = [
  ['0.1', '不得编造数字。原文只写「很大的地震」，就不许替它指定震级。结论里每一位数字，都要能指回原文。'],
  ['0.2', '「无数」不等于 ℵ₀。「无限」「无穷无尽」默认是虚词，举证责任在主张方；战前动员式的发言，证据力最低。'],
  ['0.17', '已达到规模原则。「能一直增长」不携带任何强度信息：一秒长一米的东西，按它已经长到的尺寸定级。'],
  ['0.18', '两种无限不接同一条轴：∞ 焦耳不是 ℵ₀ 焦耳。数点无意义——任何线段都有连续统个点，「摧毁所有点」不构成计数证据。'],
  ['5.1', '广义无限区全部是有限数，只是大到要用幂塔、箭头、对角化才写得出。跨过 ℵ₀，才是真无限。'],
  ['8.3', '先比基数（个数），再比序数（结构与层级长度）。ω·2、ε₀、Γ₀ 的个数都还是 ℵ₀——序数不是可以攀爬的境界。'],
  ['8.3.3', '结构封闭性：用盒内的操作，无论多少次、多快，突破不了盒子。不是爬得不够快，是原理上出不去。'],
  ['8.4', '「超越数学」「在一切之外」是关系，不是规模——如同「我在房子外面」没说我有多高。'],
  ['8.5', '论外分档按集合论自己的三条分界切：ZFC 可证（三线至一线）、只能作公理（论天下至论天上）、与选择公理不相容（论天最上）。不设「超越一切档位」的位置。'],
  ['1.3', '「未定级」不是高于一切的位置，只是证据不足。能确认的部分照常定级，宣称另列「设定宣称」。'],
];

export default function Archive({ initial }: { initial: Tab }) {
  const [tab, setTab] = useState<Tab>(initial);

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-20 fade-in">
      <header className="mb-8">
        <div className="text-[11px] tracking-[0.5em] mb-2" style={{ color: 'var(--accent)' }}>DOSSIER</div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-wide">档案</h1>
        <p className="mt-3 max-w-[640px] text-[14px] leading-loose" style={{ color: 'var(--ink2)' }}>
          小说的外围卷宗：人物、考据、原文本的说明书与出处。原则与那份文稿相同——有出处的写出处，是拟作的标明是拟作，不确定处记〔缺〕。
        </p>
      </header>

      <div className="flex flex-wrap gap-2 mb-10 no-print">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] tracking-widest transition"
            style={
              tab === t.id
                ? { background: 'var(--accent)', color: '#f8efdb' }
                : { border: '1px solid var(--line2)', color: 'var(--ink2)' }
            }
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'people' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PEOPLE.map((p, i) => (
            <article
              key={p.name}
              className="rounded-sm p-6 transition hover:-translate-y-1 duration-300"
              style={{ background: 'var(--panel)', border: '1px solid var(--line)', boxShadow: '0 12px 30px -20px var(--shadow)' }}
            >
              {i === 0 && (
                <div className="mb-4 overflow-hidden rounded-sm" style={{ border: '1px solid var(--line2)' }}>
                  <img src="images/cantor.jpg" alt="康托尔（示意绘图）" className="w-full h-44 object-cover object-top sepia-img" loading="lazy" />
                </div>
              )}
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-black text-[17px] tracking-wide">{p.name}</h3>
                <span className="font-latin text-[12px]" style={{ color: 'var(--ink3)' }}>{p.years}</span>
              </div>
              <div className="text-[11px] tracking-[0.3em] mt-1" style={{ color: 'var(--accent)' }}>{p.role}</div>
              <p className="mt-3 text-[13.5px] leading-relaxed">{p.fact}</p>
              <div className="mt-3 pt-3 text-[13px] leading-relaxed" style={{ borderTop: '1px dashed var(--line2)', color: 'var(--ink2)' }}>
                <span className="text-[10px] tracking-[0.25em] block mb-1" style={{ color: 'var(--ink3)' }}>在小说中</span>
                {p.inNovel}
              </div>
            </article>
          ))}
          <p className="sm:col-span-2 lg:col-span-3 text-[12px] leading-relaxed" style={{ color: 'var(--ink3)' }}>
            康托尔肖像与各场景图均为 AI 绘图，按同时代学者的一般形象绘成，仅作氛围示意，并非历史照片，亦不保证与本人相像。
          </p>
        </div>
      )}

      {tab === 'facts' && (
        <div className="grid md:grid-cols-2 gap-6">
          <section>
            <h3 className="flex items-center gap-2 font-black tracking-widest mb-4">
              <CheckCircle2 size={17} style={{ color: '#4d7c4d' }} /> 史实锚点（有出处）
            </h3>
            <ul className="space-y-3">
              {FACTS_ATTESTED.map((f, i) => (
                <li key={i} className="rounded-sm px-4 py-3 text-[13.5px] leading-relaxed" style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}>
                  {f}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3 className="flex items-center gap-2 font-black tracking-widest mb-4">
              <PenLine size={17} style={{ color: 'var(--accent)' }} /> 虚构与拟作（在此声明）
            </h3>
            <ul className="space-y-3">
              {FACTS_INVENTED.map((f, i) => (
                <li key={i} className="rounded-sm px-4 py-3 text-[13.5px] leading-relaxed" style={{ background: 'var(--accent-soft)', border: '1px dashed var(--line2)' }}>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-4 rounded-sm px-4 py-3 flex gap-2.5 text-[13px] leading-relaxed" style={{ background: 'var(--panel2)', border: '1px solid var(--line)', color: 'var(--ink2)' }}>
              <AlertCircle size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
              <span>拿不准、查不到的细节（例如鲁道夫致死的确切病因），小说一律不写；文中若仍有错漏，责任在作者，不在引文。核查所用来源见「资料来源」页签。</span>
            </div>
          </section>
        </div>
      )}

      {tab === 'about' && (
        <div className="space-y-10">
          <section className="rounded-sm p-6 sm:p-8" style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}>
            <h3 className="font-black tracking-widest text-lg mb-3">《衡天量级体系》是什么</h3>
            <div className="text-[14px] leading-loose space-y-3" style={{ color: 'var(--ink2)' }}>
              <p>一套现行于中文网络的「战力论战」评定标准，2026 年 11 月发布第六版。「衡」是称量，「天」是从凡人一直量到天外；体系标记 ⊙ 是天文学的太阳符号，意为整套刻度由一颗恒星的基准通量推出、从一颗太阳向外量。它与同批的数十篇「衡天定级」文稿（对象包括孙悟空、犹格·索托斯乃至《圣经》的上帝）配套使用。</p>
              <p>它最不寻常的地方不在阶梯爬得多高，而在<b style={{ color: 'var(--ink)' }}>证据纪律</b>：每一档都要有文本证据，每一位数字要能指回原文；角色的自述要过归因与知情度审查；「无限」类宣称默认作虚词处理，举证责任在主张方。第六版修订说明特别写明，它花大力气的方向之一，是「取消不达标者的虚高定级」。</p>
              <p>小说选它作那份「误投」的文本，原因也正在于此：这套由游戏论战催生出来的规则，与康托尔为捍卫真正的无限而立下的规矩——基数与序数分开、量值与计数分开、总体不能自相包含——在多处独立地重合。一个在 1900 年读到它的人，会先愤怒，然后认出自己的影子，最后不安。</p>
            </div>
          </section>

          <section>
            <h3 className="font-black tracking-widest mb-4">七个维度（每个维度都带证据状态）</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DIMS.map((d) => (
                <div key={d[0]} className="rounded-sm px-4 py-3.5" style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}>
                  <span className="font-black text-lg" style={{ color: 'var(--accent)' }}>{d[0]}</span>
                  <span className="ml-2 font-bold tracking-widest text-[13px]">{d[1]}</span>
                  <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: 'var(--ink2)' }}>{d[2]}</p>
                </div>
              ))}
              <div className="rounded-sm px-4 py-3.5" style={{ background: 'var(--panel2)', border: '1px dashed var(--line2)' }}>
                <span className="font-bold tracking-widest text-[13px]">证据标记</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TAGS.map((t) => (
                    <span key={t[0]} className="text-[11px] px-2 py-1 rounded-sm" style={{ background: 'var(--panel)', border: '1px solid var(--line)' }} title={t[1]}>{t[0]} {t[1]}</span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-black tracking-widest mb-4">让康托尔停笔的十条规则（节录）</h3>
            <ul className="space-y-2.5">
              {RULES.map((r) => (
                <li key={r[0]} className="flex gap-4 rounded-sm px-4 py-3" style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}>
                  <span className="font-latin font-bold shrink-0 w-10" style={{ color: 'var(--accent)' }}>{r[0]}</span>
                  <span className="text-[13.5px] leading-relaxed">{r[1]}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[12.5px] leading-relaxed" style={{ color: 'var(--ink3)' }}>
              以上均据原体系条文意译浓缩；小说正文所引英文为作者译出并节录者（原文件是中文）。原体系全文及同批定级文稿，见所给仓库。
            </p>
          </section>
        </div>
      )}

      {tab === 'sources' && (
        <ul className="space-y-3">
          {SOURCES.map((s, i) => (
            <li key={i} className="rounded-sm px-5 py-4" style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}>
              <div className="font-bold tracking-wide text-[14.5px]">{s.label}</div>
              <p className="mt-1 text-[13px] leading-relaxed" style={{ color: 'var(--ink2)' }}>{s.detail}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

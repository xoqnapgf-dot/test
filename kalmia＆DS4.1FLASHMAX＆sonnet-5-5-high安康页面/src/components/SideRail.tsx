import { chapters } from '../content/structure';
import { scrollToId } from '../hooks';

interface Item { id: string; label: string; kind: 'ch' | 'sec' | 'end'; no: string }

const ITEMS: Item[] = [
  ...chapters.flatMap((c) => [
    { id: c.id, label: `${c.cn} · ${c.title}`, kind: 'ch' as const, no: c.no },
    ...c.sections.filter((s) => s.no !== '引').map((s) => ({ id: s.id, label: `${s.no} ${s.title}`, kind: 'sec' as const, no: s.no })),
  ]),
  { id: 'index', label: '概念索引', kind: 'end' as const, no: '#' },
  { id: 'finale', label: '最终宣言', kind: 'end' as const, no: '∎' },
];

/* Constellation-style progress rail: one star per chapter/section. */
export function SideRail({ active, order, visible }: { active: string; order: string[]; visible: boolean }) {
  const pos = (id: string) => order.indexOf(id);
  const here = pos(active);
  return (
    <nav
      aria-label="章节星轨"
      className={`side-rail hidden min-[1280px]:flex ${visible ? 'is-on' : ''}`}
    >
      <span className="side-rail-line" aria-hidden />
      {ITEMS.map((it) => {
        const passed = pos(it.id) <= here;
        return (
          <button
            key={it.id}
            onClick={() => scrollToId(it.id)}
            aria-label={it.label}
            aria-current={it.id === active ? 'true' : undefined}
            className={`rail-dot rail-${it.kind} ${passed ? 'passed' : ''} ${it.id === active ? 'current' : ''}`}
          >
            <span className="rail-tip">{it.label}</span>
            <span className="rail-star" />
          </button>
        );
      })}
    </nav>
  );
}

import { GitBranch, BookMarked, Sparkle } from 'lucide-react';
import { TIMELINE } from '../data/appendix';

export default function Timeline() {
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-20 fade-in">
      <header className="mb-10">
        <div className="text-[11px] tracking-[0.5em] mb-2" style={{ color: 'var(--accent)' }}>TWO TIMELINES</div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-wide">双时间线</h1>
        <p className="mt-4 max-w-[680px] text-[14.5px] leading-loose" style={{ color: 'var(--ink2)' }}>
          左列是记录在案的历史，右列是本世界线。四处带印记的分歧，全部发生在书桌抽屉与家信里；
          任何人拿这条时间线去和史书对，都对得上——这正是这次模拟克制的地方。
        </p>
        <div className="mt-5 overflow-hidden rounded-sm" style={{ border: '1px solid var(--line2)' }}>
          <img src="images/halle.jpg" alt="" className="w-full h-44 sm:h-56 object-cover sepia-img" loading="lazy" />
        </div>
        <div className="mt-5 flex flex-wrap gap-5 text-[12px] tracking-widest" style={{ color: 'var(--ink3)' }}>
          <span className="flex items-center gap-1.5"><BookMarked size={13} /> 记录历史</span>
          <span className="flex items-center gap-1.5" style={{ color: 'var(--accent)' }}><Sparkle size={13} /> 本世界线（分歧点）</span>
        </div>
      </header>

      <div className="relative">
        <span className="absolute left-[7px] sm:left-[9px] top-1 bottom-1 w-px" style={{ background: 'var(--line2)' }} />
        <ul className="space-y-6">
          {TIMELINE.map((e, i) => (
            <li key={i} className="relative pl-8 sm:pl-10">
              <span
                className="absolute left-0 top-1.5 w-[15px] h-[15px] rounded-full z-10"
                style={{
                  background: e.diverge ? 'var(--accent)' : 'var(--panel)',
                  border: `2px solid ${e.diverge ? 'var(--accent)' : 'var(--line2)'}`,
                  boxShadow: e.diverge ? '0 0 0 4px var(--accent-soft)' : undefined,
                }}
              />
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-latin font-bold tracking-wider text-[15px]">{e.year}</span>
                {e.diverge && (
                  <span className="text-[10px] tracking-[0.3em] px-2 py-0.5 rounded-full" style={{ background: 'var(--accent)', color: '#f8efdb' }}>
                    分歧点
                  </span>
                )}
              </div>
              <div className={`mt-2 grid gap-3 ${e.sim ? 'md:grid-cols-2' : ''}`}>
                <div className="rounded-sm px-4 py-3 text-[13.5px] leading-relaxed" style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}>
                  <div className="text-[10px] tracking-[0.3em] mb-1" style={{ color: 'var(--ink3)' }}>记录</div>
                  {e.real}
                </div>
                {e.sim && (
                  <div className="rounded-sm px-4 py-3 text-[13.5px] leading-relaxed" style={{ background: 'var(--accent-soft)', border: '1px dashed var(--line2)' }}>
                    <div className="text-[10px] tracking-[0.3em] mb-1 flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                      <GitBranch size={11} /> 本世界线
                    </div>
                    {e.sim}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-12 text-center text-[12px] tracking-[0.3em]" style={{ color: 'var(--ink3)' }}>
        分歧度终检：0 —— 私人纸面之外，历史未动
      </p>
    </div>
  );
}

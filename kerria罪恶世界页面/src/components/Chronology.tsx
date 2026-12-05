import { useState } from 'react';
import { ArrowRight, CalendarDays, Clock3 } from 'lucide-react';
import { OriginalText } from './OriginalText';

const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const days = Array.from({ length: 20 }, (_, i) => new Date(Date.UTC(2016, 4, 13 + i)));
export function Chronology() {
  const [selected, setSelected] = useState(0);
  const date = days[selected];
  return <div className="chronology">
    <div className="time-origin"><span className="micro-label">THE TWENTY DAYS</span><div className="time-year">2016<span>年</span></div><div className="time-duration"><span>20</span><div>天<br /><small>从第一瓶水开始</small></div></div><div className="time-endpoints"><span>05.13<small>星期五</small></span><ArrowRight size={21} /><span>06.01<small>星期三</small></span></div></div>
    <div className="time-calendar"><div className="calendar-heading flex items-center justify-between gap-3"><span className="flex items-center gap-2"><CalendarDays size={15} />主线日历</span><span>五月 — 六月</span></div>
      <div className="calendar-days">{days.map((day, i) => <button key={day.toISOString()} className={`${i === selected ? 'selected' : ''} ${i === 0 || i === 19 ? 'endpoint' : ''}`} onClick={() => setSelected(i)} aria-pressed={i === selected} aria-label={`主线第${i + 1}天，${day.getUTCFullYear()}年${day.getUTCMonth() + 1}月${day.getUTCDate()}日，${weekdays[day.getUTCDay()]}`} title={`${day.getUTCMonth() + 1}月${day.getUTCDate()}日 · ${weekdays[day.getUTCDay()]}`}><span>{String(day.getUTCDate()).padStart(2, '0')}</span><small>{i === 0 || i === 19 || day.getUTCDate() === 1 ? `${day.getUTCMonth() + 1}月` : weekdays[day.getUTCDay()].slice(2)}</small></button>)}</div>
      <div className="calendar-detail" aria-live="polite"><span className="status-dot" /><span>2016.{String(date.getUTCMonth() + 1).padStart(2, '0')}.{String(date.getUTCDate()).padStart(2, '0')}</span><span>{weekdays[date.getUTCDay()]}</span><span>主线第 {String(selected + 1).padStart(2, '0')} 天</span></div>
      <p className="calendar-hint">点选日期，核对故事的时间坐标。</p>
    </div>
    <div className="time-original"><OriginalText index={34} /><div className="frame-note"><Clock3 size={19} /><OriginalText index={35} /><span className="frame-year">2026</span></div></div>
  </div>;
}

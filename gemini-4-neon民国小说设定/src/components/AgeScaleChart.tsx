import React from 'react';

interface AgeEntry {
  id: string;
  name: string;
  birthYear: number;
  age: number;
  note: string;
  tier: 'elder' | 'mid' | 'youth' | 'teen';
  isNew?: boolean;
  isCorrected?: boolean;
}

// Exact full years completed as of May 4, 1919 (cross-checked with FACT_SHEET.md)
const AGE_ENTRIES: AgeEntry[] = [
  { id: 'guhongming', name: '辜鸿铭', birthYear: 1857, age: 61, note: '九语辫爷 · 裁判', tier: 'elder', isNew: true },
  { id: 'caiyuanpei', name: '蔡元培', birthYear: 1868, age: 51, note: '北大校长 · 庇护', tier: 'elder', isNew: true },
  { id: 'liangqichao', name: '梁启超', birthYear: 1873, age: 46, note: '京剧说唱元老', tier: 'elder' },
  { id: 'johnston', name: '庄士敦', birthYear: 1874, age: 44, note: '苏格兰帝师', tier: 'elder', isNew: true },
  { id: 'zhoushuren', name: '周树人', birthYear: 1881, age: 37, note: '教育部佥事', tier: 'mid', isCorrected: true },
  { id: 'qianxuantong', name: '钱玄同', birthYear: 1887, age: 32, note: '双簧客（约32）', tier: 'mid', isNew: true },
  { id: 'meiyiqi', name: '梅贻琦', birthYear: 1889, age: 29, note: '地下基地总统筹', tier: 'mid' },
  { id: 'hushi', name: '胡适', birthYear: 1891, age: 27, note: '长志摩6岁', tier: 'mid', isCorrected: true },
  { id: 'zhaoyuanren', name: '赵元任', birthYear: 1892, age: 26, note: '母盘编曲制作', tier: 'mid', isNew: true },
  { id: 'meilanfang', name: '梅兰芳', birthYear: 1894, age: 24, note: '假声采样导师', tier: 'youth', isNew: true },
  { id: 'xuzhimo', name: '徐志摩', birthYear: 1897, age: 22, note: '地下说唱领军', tier: 'youth' },
  { id: 'zhuziqing', name: '朱自清', birthYear: 1898, age: 20, note: '暗房灯光手', tier: 'youth' },
  { id: 'wenyiduo', name: '闻一多', birthYear: 1899, age: 19, note: '小志摩2岁', tier: 'youth', isCorrected: true },
  { id: 'liangsicheng', name: '梁思成', birthYear: 1901, age: 18, note: '空间测绘师', tier: 'youth' },
  { id: 'luxiaoman', name: '陆小曼', birthYear: 1903, age: 15, note: '海报与假证', tier: 'teen', isNew: true },
  { id: 'linhuiyin', name: '林徽音', birthYear: 1904, age: 14, note: '1935年改徽因', tier: 'teen' },
  { id: 'liyaotang', name: '李尧棠', birthYear: 1904, age: 14, note: '原误称“巴金哥”', tier: 'teen', isCorrected: true },
  { id: 'puyi', name: '溥仪', birthYear: 1906, age: 13, note: '逊帝 · 最小', tier: 'teen', isNew: true }
];

interface AgeScaleChartProps {
  onSelectCharacter: (id: string) => void;
}

export const AgeScaleChart: React.FC<AgeScaleChartProps> = ({ onSelectCharacter }) => {
  const maxAge = 65;

  const barColor = (e: AgeEntry) => {
    if (e.isCorrected) return 'bg-cobalt';
    if (e.isNew) return 'bg-emerald';
    if (e.id === 'xuzhimo') return 'bg-vermilion';
    return 'bg-[#6F5D4B]';
  };

  return (
    <div className="bg-[#FAF6ED] border-2 border-ink/75 p-4 sm:p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-3.5 mb-4 border-b border-ink/20">
        <div>
          <div className="font-mono text-[12px] font-semibold text-vermilion tracking-[0.1em]">
            GENERATION CHART · 1919.05.04 实龄基准
          </div>
          <h3 className="font-serif font-bold text-[19px] sm:text-[21px] text-ink mt-0.5">
            附表 · 十八位历史人物五四时期真实周岁标尺
          </h3>
          <p className="text-[13.5px] text-ink-soft mt-0.5">
            跨度达 48 岁的四代群像——一眼看清李尧棠（14岁）为何非“巴金哥”、胡适（27岁）长徐志摩 6 岁（点击可阅卷）。
          </p>
        </div>

        <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[12px] font-serif shrink-0">
          <span className="inline-flex items-center gap-1.5 text-ink">
            <span className="w-2.5 h-2.5 bg-vermilion inline-block" />主角基准
          </span>
          <span className="inline-flex items-center gap-1.5 text-cobalt font-bold">
            <span className="w-2.5 h-2.5 bg-cobalt inline-block" />辈分/名号纠偏
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald font-bold">
            <span className="w-2.5 h-2.5 bg-emerald inline-block" />新增人物
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink-soft">
            <span className="w-2.5 h-2.5 bg-[#6F5D4B] inline-block" />原案成员
          </span>
        </div>
      </div>

      {/* 2-column balanced age bar chart (9 left + 9 right on desktop, single column on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-2">
        {AGE_ENTRIES.map((e) => {
          const pct = Math.max(18, Math.round((e.age / maxAge) * 100));
          return (
            <button
              key={e.id}
              type="button"
              onClick={() => onSelectCharacter(e.id)}
              className="group w-full text-left py-1.5 px-2 -mx-2 hover:bg-[#EFE6D4] transition-colors cursor-pointer grid grid-cols-12 items-center gap-2 border-b border-dashed border-ink/15"
            >
              <div className="col-span-4 sm:col-span-3 flex items-baseline justify-between gap-1">
                <span className="font-serif font-bold text-[14px] text-ink group-hover:text-vermilion whitespace-nowrap">
                  {e.name}
                </span>
                <span className="hidden sm:inline font-mono text-[12px] text-ink-muted">
                  {e.birthYear}
                </span>
              </div>

              <div className="col-span-4 sm:col-span-5 h-3.5 bg-[#EAE0CC] border border-ink/20 relative overflow-hidden">
                <div
                  className={`h-full ${barColor(e)} transition-opacity group-hover:opacity-90`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="col-span-4 flex items-center justify-between gap-1.5 min-w-0">
                <span className="font-mono font-semibold text-[12.5px] text-ink whitespace-nowrap">
                  {e.age}岁
                </span>
                <span
                  className={`text-[12px] truncate ${
                    e.isCorrected
                      ? 'text-cobalt font-bold'
                      : e.isNew
                      ? 'text-emerald'
                      : 'text-ink-soft'
                  }`}
                >
                  {e.note}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

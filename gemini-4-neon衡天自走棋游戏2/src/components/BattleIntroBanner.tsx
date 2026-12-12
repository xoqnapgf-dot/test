import React from 'react';

export interface IntroBannerData {
  title: string;
  sub: string;
  key: number;
}

/** 开战时的轻盈水墨古铜战幕：悬于战场上缘，绝不遮挡中线交战棋子 */
export const BattleIntroBanner: React.FC<{ data: IntroBannerData | null }> = ({ data }) => {
  if (!data) return null;
  return (
    <div
      key={data.key}
      className="pointer-events-none absolute inset-x-0 top-[62px] z-[22] flex justify-center intro-banner-root"
    >
      <div
        className="intro-plate relative flex flex-col items-center px-16 py-2.5"
        style={{
          background:
            'linear-gradient(90deg, rgba(10,12,17,0) 0%, rgba(10,12,17,0.78) 24%, rgba(10,12,17,0.88) 50%, rgba(10,12,17,0.78) 76%, rgba(10,12,17,0) 100%)',
        }}
      >
        <div className="intro-line h-px w-[460px] max-w-[64vw] bg-gradient-to-r from-transparent via-[#f0cf82]/85 to-transparent mb-1.5" />
        <div className="text-xs tracking-[0.34em] text-[#e6ce96] pl-[0.34em] font-medium">
          {data.sub}
        </div>
        <div className="font-serif-display text-[32px] leading-tight font-bold tracking-[0.22em] text-[#fff4d4] pl-[0.22em] mt-0.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          {data.title}
        </div>
        <div className="intro-diamond mt-1.5 flex items-center gap-2.5 w-[460px] max-w-[64vw]">
          <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#e8c472]/80" />
          <svg width="8" height="8" viewBox="0 0 10 10">
            <polygon points="5,0.5 9.5,5 5,9.5 0.5,5" fill="#ffe6a0" />
          </svg>
          <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#e8c472]/80" />
        </div>
      </div>
    </div>
  );
};

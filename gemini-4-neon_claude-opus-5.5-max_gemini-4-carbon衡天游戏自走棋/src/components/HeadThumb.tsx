import React from 'react';
import { CHARACTER_MAP } from '../data/characters';

/** 方形头像：按角色 head 裁切参数精确对准脸部（原图 2:3 竖版） */
export const HeadThumb: React.FC<{
  charId: string;
  px: number;
  alt?: boolean;
  className?: string;
  style?: React.CSSProperties;
}> = ({ charId, px, alt = false, className = '', style }) => {
  const def = CHARACTER_MAP[charId];
  const src = alt && def?.theme.altPortrait ? def.theme.altPortrait : def?.theme.portrait;
  const crop = (alt ? def?.theme.altHead : def?.theme.head) ?? { cx: 0.5, cy: 0.3, size: 0.5 };
  const bgW = px / crop.size;
  const bgH = bgW * 1.5;
  const offX = Math.max(px - bgW, Math.min(0, -(crop.cx * bgW - px / 2)));
  const offY = Math.max(px - bgH, Math.min(0, -(crop.cy * bgH - px / 2)));
  return (
    <div
      className={className}
      role="img"
      aria-label={def?.name}
      style={{
        width: px,
        height: px,
        backgroundImage: src ? `url(${src})` : undefined,
        backgroundColor: '#1b2431',
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${bgW}px ${bgH}px`,
        backgroundPosition: `${offX}px ${offY}px`,
        ...style,
      }}
    />
  );
};

import React, { useRef, useState } from 'react';
import {
  COST_FRAME_PALETTE,
  WUKONG_CLONE_STATS,
  scaleStats,
} from '../data/characters';
import type { CardTheme, CharacterDef, StarLevel } from '../game/types';

/** 定制星级菱形宝石 */
export const StarGems: React.FC<{ star: StarLevel; size?: number; className?: string }> = ({
  star,
  size = 11,
  className = '',
}) => {
  const fill = star === 3 ? '#ffd86b' : star === 2 ? '#eef4fb' : '#d8a878';
  const stroke = star === 3 ? '#734c09' : star === 2 ? '#3e4c5e' : '#4d3115';
  return (
    <span className={`inline-flex items-center gap-[3px] ${className}`} aria-label={`${star}星`}>
      {Array.from({ length: star }).map((_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 14 14" className="shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)]">
          <polygon points="7,1 12.2,7 7,13 1.8,7" fill={fill} stroke={stroke} strokeWidth="1.2" />
          <polygon points="7,2.8 9.8,7 7,7" fill="rgba(255,255,255,0.42)" />
        </svg>
      ))}
    </span>
  );
};

/** 定制古铜金币图标 */
export const CoinIcon: React.FC<{ size?: number; className?: string }> = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" className={`shrink-0 ${className}`}>
    <circle cx="10" cy="10" r="8.5" fill="#d9a441" stroke="#63430e" strokeWidth="1.3" />
    <circle cx="10" cy="10" r="6.1" fill="none" stroke="#fce6a6" strokeWidth="1" opacity="0.8" />
    <polygon points="10,5.6 13.4,10 10,14.4 6.6,10" fill="#fce8b0" />
  </svg>
);

/** 四位 1 费卡专属 SVG 内框角饰与纹样 */
const OneCostInnerFiligree: React.FC<{
  motif: CardTheme['motif'];
  altMode?: boolean;
  isHero?: boolean;
  star: StarLevel;
}> = ({ motif, altMode = false, isHero = false, star }) => {
  const sw = isHero ? 1.5 : 1.1;

  if (motif === 'cloud_staff') {
    // 孙悟空：如意祥云四角 + 暖金内线
    const col = altMode ? '#ffe496' : star === 3 ? '#f5c767' : '#dfa550';
    return (
      <svg className="pointer-events-none absolute inset-0 w-full h-full" viewBox="0 0 240 360" preserveAspectRatio="none">
        <rect x="6" y="6" width="228" height="348" rx="8" fill="none" stroke={col} strokeWidth={sw} strokeOpacity="0.68" />
        {/* 四角祥云卷钩 */}
        <path d="M6,28 C6,14 14,6 28,6 C22,12 18,16 24,20 C18,22 12,18 14,28" fill="none" stroke={col} strokeWidth={sw * 1.1} strokeOpacity="0.85" />
        <path d="M234,28 C234,14 226,6 212,6 C218,12 222,16 216,20 C222,22 228,18 226,28" fill="none" stroke={col} strokeWidth={sw * 1.1} strokeOpacity="0.85" />
        <path d="M6,332 C6,346 14,354 28,354" fill="none" stroke={col} strokeWidth={sw * 1.1} strokeOpacity="0.8" />
        <path d="M234,332 C234,346 226,354 212,354" fill="none" stroke={col} strokeWidth={sw * 1.1} strokeOpacity="0.8" />
      </svg>
    );
  }

  if (motif === 'imperial_mech') {
    // 至高王座：硬朗切角装甲内框 + 黄铜铆钉
    const col = altMode ? '#ffcf5c' : '#8db0d9';
    return (
      <svg className="pointer-events-none absolute inset-0 w-full h-full" viewBox="0 0 240 360" preserveAspectRatio="none">
        <polygon
          points="18,6 222,6 234,18 234,342 222,354 18,354 6,342 6,18"
          fill="none"
          stroke={col}
          strokeWidth={sw * 1.15}
          strokeOpacity="0.78"
        />
        <line x1="26" y1="12" x2="214" y2="12" stroke="#d8b464" strokeWidth="0.9" strokeOpacity="0.55" />
        {/* 铆钉 */}
        {[
          [16, 16],
          [224, 16],
          [16, 344],
          [224, 344],
          [11, 180],
          [229, 180],
        ].map(([cx, cy], idx) => (
          <rect key={idx} x={cx - 2.4} y={cy - 2.4} width="4.8" height="4.8" fill="#e2be70" stroke="#1d2530" strokeWidth="0.9" />
        ))}
      </svg>
    );
  }

  if (motif === 'shinto_tide') {
    // 伊邪那岐：温润圆角 + 翡翠勾玉角饰 + 青海波底弧
    return (
      <svg className="pointer-events-none absolute inset-0 w-full h-full" viewBox="0 0 240 360" preserveAspectRatio="none">
        <rect x="6" y="6" width="228" height="348" rx="12" fill="none" stroke="#4cc4ba" strokeWidth={sw} strokeOpacity="0.72" />
        {/* 四角珠玉勾玉点 */}
        {[
          [15, 15],
          [225, 15],
          [15, 345],
          [225, 345],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r="4.2" fill="#2b8a84" stroke="#d8fffb" strokeWidth="1" />
            <circle cx={cx - 1} cy={cy - 1} r="1.3" fill="#effffd" />
          </g>
        ))}
        {/* 底部细微青海波曲线 */}
        <path
          d="M20,350 Q40,342 60,350 T100,350 T140,350 T180,350 T220,350"
          fill="none"
          stroke="#9ef5ee"
          strokeWidth="1"
          strokeOpacity="0.48"
        />
      </svg>
    );
  }

  if (motif === 'primordial_axe') {
    // 盘古：混沌青碧 + 开天金斧 + 太极阴阳角印
    return (
      <svg className="pointer-events-none absolute inset-0 w-full h-full" viewBox="0 0 240 360" preserveAspectRatio="none">
        <rect x="6" y="6" width="228" height="348" rx="8" fill="none" stroke="#7fd8c2" strokeWidth={sw} strokeOpacity="0.72" />
        <rect x="10" y="10" width="220" height="340" rx="6" fill="none" stroke="#e8c27a" strokeWidth="0.8" strokeOpacity="0.5" />
        {/* 四角太极印 */}
        {[
          [18, 18],
          [222, 18],
          [18, 342],
          [222, 342],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="5.2" fill="#20302e" stroke="#e8c27a" strokeWidth="1.1" />
            <path d={`M${cx},${cy - 3.4} a3.4,3.4 0 0 1 0,6.8 a1.7,1.7 0 0 1 0,-3.4 a1.7,1.7 0 0 0 0,-3.4`} fill="#e8c27a" />
            <circle cx={cx} cy={cy - 1.7} r="0.75" fill="#20302e" />
            <circle cx={cx} cy={cy + 1.7} r="0.75" fill="#e8c27a" />
          </g>
        ))}
        {/* 底部与顶部贴边开天青金饰线（不遮挡卡名与数值） */}
        <path d="M46,351 L108,351 L120,346 L132,351 L194,351" fill="none" stroke="#9ff5e4" strokeWidth="1.1" strokeOpacity="0.58" />
        <path d="M62,10 L120,10 L178,10" fill="none" stroke="#e8c27a" strokeWidth="0.9" strokeOpacity="0.55" />
      </svg>
    );
  }

  if (motif === 'celestial_seal') {
    // 天师：紫金符箓双线框 + 四角玉印 + 顶部星轨
    return (
      <svg className="pointer-events-none absolute inset-0 w-full h-full" viewBox="0 0 240 360" preserveAspectRatio="none">
        <rect x="6" y="6" width="228" height="348" rx="10" fill="none" stroke="#b79cf0" strokeWidth={sw} strokeOpacity="0.74" />
        <rect x="10.5" y="10.5" width="219" height="339" rx="8" fill="none" stroke="#f0d488" strokeWidth="0.85" strokeDasharray="9 4 2 4" strokeOpacity="0.62" />
        {/* 四角法印方块 */}
        {[
          [16, 16],
          [224, 16],
          [16, 344],
          [224, 344],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <rect x={cx - 4.6} y={cy - 4.6} width="9.2" height="9.2" rx="1.6" fill="#2c2150" stroke="#e6d2ff" strokeWidth="1.1" />
            <line x1={cx - 2.4} y1={cy} x2={cx + 2.4} y2={cy} stroke="#f0d488" strokeWidth="1" />
            <line x1={cx} y1={cy - 2.4} x2={cx} y2={cy + 2.4} stroke="#f0d488" strokeWidth="1" />
          </g>
        ))}
        {/* 顶部星轨弧 */}
        <path d="M70,26 Q120,8 170,26" fill="none" stroke="#e6d2ff" strokeWidth="1" strokeOpacity="0.6" />
        <circle cx="120" cy="15" r="1.8" fill="#ffe9ad" />
      </svg>
    );
  }

  // 御兔：手工玩偶缝线虚线框（狂暴态转为炽红裂焰双框）
  return (
    <svg className="pointer-events-none absolute inset-0 w-full h-full" viewBox="0 0 240 360" preserveAspectRatio="none">
      {altMode ? (
        <>
          <rect x="5" y="5" width="230" height="350" rx="9" fill="none" stroke="#ff5e4d" strokeWidth={sw * 1.6} strokeOpacity="0.92" />
          <rect x="10" y="10" width="220" height="340" rx="7" fill="none" stroke="#ffd26b" strokeWidth="1" strokeDasharray="10 5" strokeOpacity="0.75" />
        </>
      ) : (
        <rect
          x="8"
          y="8"
          width="224"
          height="344"
          rx="9"
          fill="none"
          stroke="#f09c5a"
          strokeWidth={sw * 1.15}
          strokeDasharray="7 5"
          strokeOpacity="0.84"
        />
      )}
    </svg>
  );
};

export interface CardArtFrameProps {
  char: CharacterDef;
  star?: StarLevel;
  size?: 'hero' | 'grid' | 'fan';
  /** 1费卡第二状态预览：孙悟空=小悟空分身，至高王座=炮击态，御兔=狂暴形态 */
  altMode?: boolean;
  interactive3D?: boolean;
  onClick?: () => void;
  className?: string;
}

export const CardArtFrame: React.FC<CardArtFrameProps> = ({
  char,
  star = 1,
  size = 'grid',
  altMode = false,
  interactive3D = false,
  onClick,
  className = '',
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });

  const palette = COST_FRAME_PALETTE[char.cost];
  const theme = char.cardTheme;
  const isComplete = char.status === 'complete' && !!theme;
  const isHero = size === 'hero';
  const isFan = size === 'fan';

  const isWukongClone = char.id === 'wukong' && altMode;
  const isYutuRage = char.id === 'yutu' && altMode;
  const isThroneCannon = char.id === 'throne' && altMode;
  const isTianshiMax = char.id === 'tianshi' && altMode;

  const baseScaled = isWukongClone ? WUKONG_CLONE_STATS : scaleStats(char.stats1, star);
  const rageMult = isYutuRage ? (char.skillTiers?.[star]?.rageMult ?? 1) : 1;
  const growthMult = isTianshiMax ? 1.25 : 1;
  const displayHp = isYutuRage
    ? Math.round(baseScaled.hp * rageMult)
    : isTianshiMax
      ? Math.round(baseScaled.hp * growthMult)
      : baseScaled.hp;
  const displayAtk = isYutuRage
    ? Math.round(baseScaled.atk * rageMult)
    : isTianshiMax
      ? Math.round(baseScaled.atk * growthMult)
      : baseScaled.atk;
  const displayRange =
    char.id === 'throne'
      ? !isHero
        ? '1/3'
        : isThroneCannon
          ? '3'
          : '1'
      : isYutuRage
        ? '1'
        : `${baseScaled.range}`;

  const artSrc = isComplete
    ? isWukongClone || isYutuRage
      ? theme.artAlt!
      : theme.art
    : './images/card_back.jpg';

  const artPos = isComplete
    ? isWukongClone || isYutuRage
      ? (theme.artAltPosition ?? '50% 25%')
      : theme.artPosition
    : '50% 50%';

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive3D || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    if (!interactive3D) return;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  // 1费统一淡银色拉丝外框（其余费用按阶梯金属框区分）
  const frameGrad = isWukongClone
    ? 'linear-gradient(142deg, #f5eedb 0%, #d4c8ae 45%, #8f846e 100%)'
    : `linear-gradient(142deg, ${palette.rimLight} 0%, ${palette.rimMid} 44%, ${palette.rimDark} 76%, ${palette.rimLight} 100%)`;

  const displayName = isWukongClone ? '小悟空' : isYutuRage ? '御兔 · 狂暴' : char.name;

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      style={{
        perspective: '960px',
      }}
      className={`select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div
        style={{
          background: frameGrad,
          transform: interactive3D
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
            : undefined,
          transition: tilt.active ? 'transform 60ms ease-out' : 'transform 380ms cubic-bezier(0.22,1,0.36,1)',
          boxShadow: isYutuRage
            ? '0 18px 42px rgba(0,0,0,0.68), 0 0 26px rgba(255,82,66,0.42)'
            : `0 ${isHero ? 20 : 10}px ${isHero ? 44 : 24}px rgba(0,0,0,0.62), 0 0 ${isHero ? 22 : 10}px ${palette.glow}`,
        }}
        className={`relative w-full aspect-[2/3] ${
          char.id === 'throne' ? 'rounded-[8px]' : char.id === 'izanagi' ? 'rounded-[16px]' : 'rounded-[12px]'
        } p-[5px] ${isHero ? 'p-[7px]' : ''}`}
      >
        {/* 内部深色卡体 */}
        <div
          className={`relative w-full h-full overflow-hidden bg-[#15181f] ${
            char.id === 'throne' ? 'rounded-[5px]' : char.id === 'izanagi' ? 'rounded-[12px]' : 'rounded-[8px]'
          }`}
        >
          {/* 立绘 / 星盘档案底图 */}
          <img
            src={artSrc}
            alt={displayName}
            draggable={false}
            style={{
              objectPosition: artPos,
              transform: isThroneCannon && isHero ? 'scale(1.06)' : undefined,
              transition: 'transform 360ms ease',
            }}
            className={`w-full h-full object-cover ${!isComplete ? 'opacity-55 brightness-[0.82]' : ''}`}
          />

          {/* 至高王座双态焦点高光（拳击聚焦巨拳 / 炮击聚焦胸口金核） */}
          {char.id === 'throne' && isHero && (
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                background: isThroneCannon
                  ? 'radial-gradient(circle at 59% 22%, rgba(255,224,118,0.42) 0%, rgba(255,180,50,0.12) 22%, rgba(8,10,16,0.22) 62%)'
                  : 'radial-gradient(circle at 22% 38%, rgba(195,220,250,0.34) 0%, rgba(120,160,210,0.1) 24%, rgba(8,10,16,0.18) 62%)',
              }}
            />
          )}

          {/* 2~10 费半成品卡中央封印星徽 */}
          {!isComplete && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 -mt-6">
              <div
                style={{
                  borderColor: palette.rimMid,
                  backgroundColor: 'rgba(13, 15, 20, 0.72)',
                  boxShadow: `0 0 24px ${palette.glow}`,
                }}
                className={`${isHero ? 'w-24 h-24' : 'w-14 h-14'} rounded-full border flex items-center justify-center mb-2.5`}
              >
                <span
                  style={{ color: palette.rimLight }}
                  className={`font-serif-display font-bold ${isHero ? 'text-4xl' : 'text-xl'}`}
                >
                  {char.name.slice(0, 1)}
                </span>
              </div>
              <span
                style={{
                  borderColor: `${palette.rimMid}66`,
                  color: palette.rimLight,
                  backgroundColor: 'rgba(12,14,19,0.82)',
                }}
                className={`px-2 py-0.5 rounded border tracking-wider ${isHero ? 'text-xs' : 'text-[12px]'} font-medium`}
              >
                {char.status === 'skill_ready' ? '技能定稿 · 待实装' : '数值档案 · 待设计'}
              </span>
            </div>
          )}

          {/* 顶部与底部柔化渐变遮罩，保证文字锐利高对比（无发光描边发糊） */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-20"
            style={{ background: 'linear-gradient(180deg, rgba(10,12,17,0.72) 0%, rgba(10,12,17,0) 100%)' }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0"
            style={{
              height: isHero ? '40%' : isFan ? '34%' : '42%',
              background:
                'linear-gradient(0deg, rgba(10,12,17,0.94) 0%, rgba(10,12,17,0.76) 46%, rgba(10,12,17,0) 100%)',
            }}
          />

          {/* 1费卡专属 SVG 内框纹饰 */}
          {isComplete && (
            <OneCostInnerFiligree motif={theme.motif} altMode={altMode} isHero={isHero} star={star} />
          )}

          {/* 左上角费用徽章 + 顶部星级 */}
          <div className={`absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1 z-10`}>
            <div
              style={{
                background: 'rgba(17, 20, 27, 0.9)',
                borderColor: palette.rimLight,
                color: palette.badgeText,
              }}
              className={`${
                isHero ? 'h-8 px-2.5 text-sm' : 'h-6 px-2 text-xs'
              } rounded-full border inline-flex items-center gap-1 font-num font-bold shadow-md`}
            >
              {isWukongClone ? (
                <span className="font-sans text-xs text-[#ffe396]">分身</span>
              ) : (
                <>
                  <CoinIcon size={isHero ? 14 : 11} />
                  <span>{char.cost}</span>
                </>
              )}
            </div>

            {!isWukongClone && (
              <div className="px-2 py-0.5 rounded-full bg-[#101319]/80 border border-white/15 flex items-center">
                <StarGems star={star} size={isHero ? 13 : 10} />
              </div>
            )}
          </div>

          {/* 3★ 孙悟空毫毛徽章 / 御兔狂暴倍率标签 */}
          {isComplete && isHero && char.id === 'wukong' && star === 3 && !isWukongClone && (
            <div className="absolute top-12 right-3 z-10 px-2 py-0.5 rounded bg-[#2a1f0e]/90 border border-[#f5c767]/80 text-[#ffe6a3] text-xs font-semibold">
              毫毛分身 · 已解锁
            </div>
          )}
          {isComplete && isYutuRage && (
            <div className="absolute top-11 right-2.5 z-10 px-2 py-0.5 rounded bg-[#8f1d24]/92 border border-[#ffd675] text-[#fff4d6] text-xs font-bold">
              ×{rageMult.toFixed(2)}
            </div>
          )}
          {isComplete && isHero && isTianshiMax && (
            <div className="absolute top-11 right-2.5 z-10 px-2 py-0.5 rounded-full bg-[#2d1f4d]/92 border border-[#ffe39a]/85 text-[#fff2c7] text-xs font-semibold">
              10层 +25%
            </div>
          )}

          {/* 底部名牌与核心数值 */}
          <div className={`absolute inset-x-0 bottom-0 z-10 ${isHero ? 'p-4 pb-3.5' : isFan ? 'p-2.5' : 'p-2.5 pb-2'}`}>
            {/* 角色名与出处 */}
            <div className="text-center mb-1.5">
              <div
                className={`font-serif-display font-bold tracking-wide text-[#f7f4ed] truncate ${
                  isHero ? 'text-[22px] leading-tight' : isFan ? 'text-[15px]' : 'text-[15px]'
                }`}
              >
                {displayName}
              </div>
              {!isFan && (
                <div className={`text-[#c9c5bc] truncate ${isHero ? 'text-xs mt-0.5' : 'text-[12px]'}`}>
                  {isWukongClone ? '3★ 孙悟空阵亡衍生（1/10数值）' : char.origin}
                </div>
              )}
            </div>

            {/* 1费卡个性化资源微条（仅大图展示，极致凸显角色差异） */}
            {isHero && isComplete && !isWukongClone && (
              <div className="mb-2.5 px-1">
                {char.id === 'throne' ? (
                  <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
                    <div
                      className={`py-0.5 text-center rounded border transition-colors ${
                        !isThroneCannon
                          ? 'bg-[#c5d4e6]/25 border-[#d6e4f5] text-[#f2f7fc]'
                          : 'bg-black/40 border-white/15 text-[#8d96a3]'
                      }`}
                    >
                      拳 · 1格
                    </div>
                    <div
                      className={`py-0.5 text-center rounded border transition-colors ${
                        isThroneCannon
                          ? 'bg-[#ffcf5c]/25 border-[#ffe082] text-[#fff3c4]'
                          : 'bg-black/40 border-white/15 text-[#8d96a3]'
                      }`}
                    >
                      炮 · 3格
                    </div>
                  </div>
                ) : isYutuRage ? (
                  <div className="h-2.5 rounded-full bg-black/70 border border-[#ff8670]/60 overflow-hidden p-[1px]">
                    <div
                      className="h-full w-full rounded-full"
                      style={{ background: 'linear-gradient(90deg, #ff4545, #ffc857)' }}
                    />
                  </div>
                ) : (
                  <div className="flex gap-[2px] h-2 bg-black/70 rounded p-[1.5px] border border-white/15">
                    {Array.from({ length: theme.manaSegments ?? 8 }).map((_, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-[1px]"
                        style={{
                          background: theme.barColor,
                          opacity: i < Math.ceil((theme.manaSegments ?? 8) * 0.62) ? 0.88 : 0.2,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 底部三项核心战斗标签（生命 / 攻击 / 射程） */}
            {!isFan && (
              <div
                className={`grid grid-cols-3 gap-1 pt-1.5 border-t border-white/15 text-center ${
                  isHero ? 'text-xs' : 'text-[12px]'
                }`}
              >
                <div className="bg-black/45 rounded py-0.5 px-1 border border-white/10">
                  <span className="text-[#9de0bd] font-num font-bold">{displayHp}</span>
                  {isHero && <span className="text-[#a8a49c] ml-1 text-[12px]">血</span>}
                </div>
                <div className="bg-black/45 rounded py-0.5 px-1 border border-white/10">
                  <span className="text-[#f5c982] font-num font-bold">
                    {char.id === 'throne' ? (!isHero ? '6/8%' : isThroneCannon ? '8%' : '6%') : displayAtk}
                  </span>
                  {isHero && (
                    <span className="text-[#a8a49c] ml-1 text-[12px]">
                      {char.id === 'throne' ? '血' : '攻'}
                    </span>
                  )}
                </div>
                <div className="bg-black/45 rounded py-0.5 px-1 border border-white/10">
                  <span className="text-[#c5d6eb] font-num font-bold">{displayRange}</span>
                  {isHero && <span className="text-[#a8a49c] ml-0.5 text-[12px]">格</span>}
                </div>
              </div>
            )}
          </div>

          {/* 3D 交互金属镜面反光层 */}
          {interactive3D && (
            <div
              className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
              style={{
                opacity: tilt.active ? 1 : 0,
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 28%, rgba(255,255,255,0) 60%)`,
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

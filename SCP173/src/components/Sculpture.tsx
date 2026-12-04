import { memo } from "react";

type Props = {
  /** 唯一 id 前缀（同页多实例时避免 defs 冲突） */
  uid: string;
  className?: string;
  /** 0→1 血迹 / 磨损程度 */
  blood?: number;
  /** 0→1 威胁度：眼窝加深、嘴张大、红漆更鲜 */
  menace?: number;
  /** 光源方向 */
  lightX?: number;
  /** 是否显示地面阴影 */
  shadow?: boolean;
  style?: React.CSSProperties;
};

/**
 * SCP-173 「雕塑」
 * 纯矢量绘制：混凝土 + 钢筋 + Krylon 品牌喷漆脸。
 * 表面质感由 feTurbulence 程序化生成，无任何位图资源。
 */
function SculptureBase({
  uid,
  className = "",
  blood = 0.45,
  menace = 0.5,
  lightX = 0.3,
  shadow = true,
  style,
}: Props) {
  const id = (n: string) => `${uid}-${n}`;
  const mouthOpen = 6 + menace * 12;

  return (
    <svg
      viewBox="0 0 400 640"
      className={className}
      style={style}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SCP-173 雕塑"
      role="img"
    >
      <defs>
        {/* ---- 混凝土基色 ---- */}
        <linearGradient id={id("base")} x1={lightX} y1="0" x2={1 - lightX * 0.6} y2="1">
          <stop offset="0%" stopColor="#d9d3c6" />
          <stop offset="34%" stopColor="#b6afa1" />
          <stop offset="68%" stopColor="#837d71" />
          <stop offset="100%" stopColor="#4a453d" />
        </linearGradient>

        <radialGradient id={id("headLight")} cx="0.34" cy="0.24" r="0.85">
          <stop offset="0%" stopColor="#fff9ec" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.55" />
        </radialGradient>

        <linearGradient id={id("floorShade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.7" />
        </linearGradient>

        <radialGradient id={id("shadow")} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#000" stopOpacity="0.85" />
          <stop offset="70%" stopColor="#000" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>

        {/* ---- 表面颗粒噪声 ---- */}
        <filter id={id("grain")} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="4" seed="7" result="n" />
          <feColorMatrix
            in="n"
            type="matrix"
            values="0 0 0 0 0.5  0 0 0 0 0.48  0 0 0 0 0.44  0 0 0 0.85 0"
          />
        </filter>

        {/* ---- 粗粒麻点（气孔） ---- */}
        <filter id={id("pits")} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="turbulence" baseFrequency="0.14" numOctaves="3" seed="21" result="t" />
          <feColorMatrix
            in="t"
            type="matrix"
            values="0 0 0 0 0.05  0 0 0 0 0.05  0 0 0 0 0.04  0 0 0 0.55 -0.12"
          />
        </filter>

        {/* ---- 轮廓不规则化 ---- */}
        <filter id={id("rough")} x="-12%" y="-12%" width="124%" height="124%">
          <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="3" seed="4" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>

        {/* ---- 喷漆边缘（雾化） ---- */}
        <filter id={id("spray")} x="-40%" y="-40%" width="180%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="3" seed="12" result="s" />
          <feDisplacementMap in="SourceGraphic" in2="s" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="0.45" />
        </filter>

        <filter id={id("soft")} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>

        {/* ---- 本体轮廓（无 fill，供 use / mask 复用） ---- */}
        <g id={id("body")}>
          {/* 底座 */}
          <path d="M143 604 L149 546 C150 538 155 534 163 534 L237 534 C245 534 250 538 251 546 L257 604 Z" />
          {/* 双腿 / 躯干下部 */}
          <path d="M156 540 C150 488 148 430 160 380 L240 380 C252 430 250 488 244 540 Z" />
          {/* 躯干上部与肩 */}
          <path d="M162 392 C158 356 166 330 186 318 L214 318 C236 330 244 358 239 392 Z" />
          {/* 左臂残块 */}
          <path d="M168 356 C148 362 136 388 139 420 C141 442 150 452 159 447 C164 444 163 430 161 414 C159 392 163 372 172 362 Z" />
          {/* 右臂残块 */}
          <path d="M233 356 C253 362 265 390 262 424 C260 446 250 456 241 450 C236 447 238 432 240 416 C242 394 238 372 229 362 Z" />
          {/* 头部：不规则球状块 */}
          <path d="M200 176 C242 172 274 200 277 244 C280 286 262 320 232 330 C218 335 184 336 170 330 C140 318 121 286 125 243 C129 200 158 180 200 176 Z" />
          {/* 头顶隆起 */}
          <path d="M176 182 C186 162 214 158 230 172 C242 182 244 196 236 202 C220 212 186 206 176 182 Z" />
          {/* 颈部 */}
          <path d="M180 318 L220 318 L216 336 L184 336 Z" />
        </g>
      </defs>

      {/* 地面阴影 */}
      {shadow && (
        <ellipse cx="200" cy="608" rx="130" ry="26" fill={`url(#${id("shadow")})`} />
      )}

      {/* 钢筋（在本体之后绘制的部分先画背面） */}
      <g stroke="#6b4530" strokeLinecap="round" fill="none" opacity="0.95">
        <path d="M262 402 C286 398 300 386 308 372" strokeWidth="5" />
        <path d="M262 402 C286 398 300 386 308 372" strokeWidth="1.6" stroke="#b98a5f" opacity="0.5" />
        <path d="M139 430 C116 434 104 446 98 462" strokeWidth="4.5" />
        <path d="M150 540 C132 552 124 566 122 582" strokeWidth="4" />
      </g>

      <g filter={`url(#${id("rough")})`}>
        {/* 本体填充 */}
        <use href={`#${id("body")}`} fill={`url(#${id("base")})`} />

        <mask id={id("mask")}>
          <rect width="400" height="640" fill="#000" />
          <use href={`#${id("body")}`} fill="#fff" />
        </mask>

        <g mask={`url(#${id("mask")})`}>
          {/* 颗粒质感 */}
          <rect width="400" height="640" filter={`url(#${id("grain")})`} opacity="0.5" style={{ mixBlendMode: "overlay" }} />
          <rect width="400" height="640" filter={`url(#${id("pits")})`} opacity="0.75" style={{ mixBlendMode: "multiply" }} />

          {/* 顶光 */}
          <ellipse cx="190" cy="250" rx="180" ry="220" fill={`url(#${id("headLight")})`} style={{ mixBlendMode: "soft-light" }} />
          {/* 底部沉影 */}
          <rect x="0" y="330" width="400" height="310" fill={`url(#${id("floorShade")})`} opacity="0.75" />

          {/* 高光边 */}
          <path
            d="M150 250 C154 200 176 180 200 176"
            stroke="#fff8e8"
            strokeWidth="9"
            fill="none"
            opacity="0.3"
            filter={`url(#${id("soft")})`}
          />
          <path d="M163 540 L157 400" stroke="#fff8e8" strokeWidth="6" opacity="0.14" filter={`url(#${id("soft")})`} />

          {/* 裂纹 */}
          <g stroke="#2b2721" fill="none" opacity="0.5" strokeLinecap="round">
            <path d="M236 206 L244 228 L238 240 L248 262" strokeWidth="1.2" />
            <path d="M150 300 L164 318 L158 338 L170 356" strokeWidth="1.1" />
            <path d="M186 466 L198 486 L190 502" strokeWidth="1" />
            <path d="M210 540 L206 566 L214 590" strokeWidth="1.3" />
            <path d="M126 258 L140 268" strokeWidth="0.9" />
          </g>
          {/* 裂纹高光 */}
          <g stroke="#efe7d6" fill="none" opacity="0.22" strokeLinecap="round">
            <path d="M237 207 L245 229 L239 241" strokeWidth="0.8" transform="translate(1.2,1.2)" />
            <path d="M151 301 L165 319" strokeWidth="0.8" transform="translate(1.2,1.2)" />
          </g>

          {/* 锈迹 / 水痕 */}
          <g opacity="0.5">
            <path d="M262 400 C258 430 256 470 260 506" stroke="#7a4a2c" strokeWidth="7" fill="none" opacity="0.45" filter={`url(#${id("soft")})`} />
            <path d="M140 430 C136 462 136 498 142 528" stroke="#7a4a2c" strokeWidth="6" fill="none" opacity="0.35" filter={`url(#${id("soft")})`} />
          </g>

          {/* 血迹 */}
          <g opacity={blood} style={{ mixBlendMode: "multiply" }}>
            <path
              d="M170 336 C176 372 168 404 176 436 C182 460 172 486 178 512 L196 512 C190 480 200 452 192 424 C186 400 194 366 186 336 Z"
              fill="#6a1a10"
              opacity="0.75"
              filter={`url(#${id("spray")})`}
            />
            <ellipse cx="216" cy="520" rx="34" ry="14" fill="#5e1710" opacity="0.6" filter={`url(#${id("soft")})`} />
            <ellipse cx="150" cy="576" rx="26" ry="11" fill="#4d130d" opacity="0.55" filter={`url(#${id("soft")})`} />
            <path d="M246 346 C252 376 244 402 250 430" stroke="#6a1a10" strokeWidth="5" fill="none" opacity="0.5" filter={`url(#${id("spray")})`} />
            {/* 手印 */}
            <g opacity="0.35" fill="#5e1710" filter={`url(#${id("spray")})`}>
              <ellipse cx="228" cy="452" rx="15" ry="19" />
              <ellipse cx="216" cy="432" rx="4" ry="11" transform="rotate(-18 216 432)" />
              <ellipse cx="226" cy="427" rx="4" ry="12" />
              <ellipse cx="236" cy="429" rx="4" ry="11" transform="rotate(12 236 429)" />
              <ellipse cx="245" cy="437" rx="3.6" ry="9" transform="rotate(26 245 437)" />
            </g>
          </g>
        </g>
      </g>

      {/* ---------- 喷漆脸 ---------- */}
      <g filter={`url(#${id("spray")})`}>
        {/* 眼窝阴影 */}
        <ellipse cx="172" cy="243" rx="23" ry="19" fill="#000" opacity={0.18 + menace * 0.2} filter={`url(#${id("soft")})`} />
        <ellipse cx="231" cy="240" rx="23" ry="19" fill="#000" opacity={0.18 + menace * 0.2} filter={`url(#${id("soft")})`} />

        {/* 眼睛 */}
        <path
          d="M160 238 C162 226 176 222 185 228 C193 233 192 250 183 255 C172 261 158 252 160 238 Z"
          fill="#0a0a0a"
        />
        <path
          d="M220 235 C222 223 236 219 245 225 C253 230 252 247 243 252 C232 258 218 249 220 235 Z"
          fill="#0a0a0a"
        />
        {/* 眼中反光 */}
        <circle cx="176" cy="236" r="2.6" fill="#e8e2d4" opacity={0.5 - menace * 0.35} />
        <circle cx="236" cy="233" r="2.6" fill="#e8e2d4" opacity={0.5 - menace * 0.35} />

        {/* 喷漆滴落 */}
        <g fill="#0a0a0a" opacity="0.85">
          <path d="M170 256 C171 268 169 278 172 288 C174 292 178 290 178 285 C177 274 176 264 175 256 Z" />
          <path d="M238 252 C239 262 238 272 240 280 C242 284 245 282 245 278 C244 268 243 260 242 252 Z" opacity="0.7" />
        </g>

        {/* 嘴 —— 咧开的裂口 */}
        <path
          d={`M163 288 C182 ${296 + mouthOpen * 0.5} 220 ${296 + mouthOpen * 0.5} 243 287 C238 ${292 + mouthOpen} 222 ${300 + mouthOpen} 201 ${300 + mouthOpen} C180 ${300 + mouthOpen} 168 ${293 + mouthOpen * 0.8} 163 288 Z`}
          fill="#0a0a0a"
        />
        {/* 红漆口部轮廓 */}
        <path
          d={`M161 286 C182 ${297 + mouthOpen * 0.5} 222 ${297 + mouthOpen * 0.5} 245 285`}
          stroke="#8e1d12"
          strokeWidth={2 + menace * 2}
          fill="none"
          opacity={0.55 + menace * 0.4}
          strokeLinecap="round"
        />
        <path
          d="M196 302 C197 312 195 320 198 328"
          stroke="#8e1d12"
          strokeWidth="2.4"
          fill="none"
          opacity={0.4 + menace * 0.35}
          strokeLinecap="round"
        />
        {/* 鼻子小点 */}
        <ellipse cx="202" cy="270" rx="4" ry="3" fill="#0a0a0a" opacity="0.5" />
      </g>

      {/* 前景钢筋 */}
      <g fill="none" strokeLinecap="round">
        <path d="M174 340 C170 352 172 362 178 368" stroke="#6b4530" strokeWidth="4.5" />
        <path d="M174 340 C170 352 172 362 178 368" stroke="#c08a5e" strokeWidth="1.2" opacity="0.5" />
        <path d="M245 528 C258 536 266 548 268 562" stroke="#5c3a28" strokeWidth="4" />
        <path d="M245 528 C258 536 266 548 268 562" stroke="#b07c52" strokeWidth="1" opacity="0.45" />
      </g>
    </svg>
  );
}

export const Sculpture = memo(SculptureBase);

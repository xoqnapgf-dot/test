import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * FitBox —— 把一个固定设计尺寸的内容等比缩放进容器。
 * 外层盒子的宽高都按缩放后的实际尺寸设定，因此在父容器里可以居中，
 * 不会出现「内容缩小了但盒子仍然撑满宽度」导致的右侧空白。
 */
export function FitBox({
  designW,
  designH,
  className = '',
  style,
  children,
  maxScale = 1,
  widthOf,
}: {
  designW: number;
  designH: number;
  className?: string;
  style?: React.CSSProperties;
  children: ReactNode;
  maxScale?: number;
  /** 可选：自定义可用宽度（用于外框自适应宽度时避免循环测量） */
  widthOf?: () => number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.5);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const parentW = widthOf ? widthOf() : el.parentElement?.clientWidth || el.clientWidth;
      if (!parentW) return;
      const avail = window.innerHeight * 0.72;
      const sc = Math.min(parentW / designW, avail / designH, maxScale);
      setS(Math.max(0.12, sc));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.parentElement ?? el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [designW, designH, maxScale, widthOf]);

  return (
    <div
      ref={ref}
      className={className}
      style={{ ...style, width: designW * s, height: designH * s, maxWidth: '100%' }}
    >
      <div
        style={{
          width: designW,
          height: designH,
          transform: `scale(${s})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  formatter: (val: number) => string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Renders the exact real value on initial mount (never hidden / never starts at 0)
 * and smoothly eases numeric updates when billing lens, currency, or sliders change.
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  formatter,
  reducedMotion = false,
  className = '',
}) => {
  const [display, setDisplay] = useState<number>(value);
  const prevRef = useRef<number>(value);

  useEffect(() => {
    const startVal = prevRef.current;
    const endVal = value;
    prevRef.current = endVal;

    if (reducedMotion || Math.abs(endVal - startVal) < 1e-6) {
      setDisplay(endVal);
      return;
    }

    let rafId = 0;
    const duration = 420;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + (endVal - startVal) * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(endVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, reducedMotion]);

  return <span className={`tabular-nums ${className}`}>{formatter(display)}</span>;
};

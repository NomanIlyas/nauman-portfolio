import { useEffect, useRef, useState } from 'react';
import usePrefersReducedMotion from './usePrefersReducedMotion';

/**
 * Animate a number from 0 to `end` when `active` becomes true.
 * Honors prefers-reduced-motion (jumps to end).
 */
function useCountUp(end, { active = true, duration = 1400, decimals = 0 } = {}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [value, setValue] = useState(0);
  const frameRef = useRef(null);
  const endRef = useRef(end);
  endRef.current = end;

  useEffect(() => {
    if (!active) {
      return undefined;
    }

    const target = Number(endRef.current) || 0;

    if (prefersReducedMotion || duration <= 0) {
      setValue(target);
      return undefined;
    }

    const start = performance.now();
    const from = 0;

    const tick = now => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (target - from) * eased;
      setValue(decimals > 0 ? Number(next.toFixed(decimals)) : Math.round(next));
      if (t < 1) {
        frameRef.current = requestAnimationFrame(tick);
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [active, duration, decimals, end]);

  return value;
}

export default useCountUp;

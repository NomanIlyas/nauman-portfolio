import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

const StyledSpotlight = styled.div`
  position: fixed;
  inset: 0;
  pointer-events: none;
  /* Above page + transparent header so the glow continues into the nav band */
  z-index: 12;
  background: radial-gradient(
    var(--spotlight-size, 600px) circle at var(--spotlight-x, -999px) var(--spotlight-y, -999px),
    var(--spotlight-color, rgba(29, 78, 216, 0.15)),
    transparent 80%
  );
`;

/**
 * Soft pointer glow (Brittany Chiang–style). Position via CSS variables + rAF;
 * no React state updates on move. Disabled on touch / reduced-motion.
 */
const CursorSpotlight = () => {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const rafId = useRef(0);
  const coords = useRef({ x: -999, y: -999 });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    const syncEnabled = () => {
      setEnabled(!motionQuery.matches && pointerQuery.matches);
    };

    syncEnabled();

    const onMotion = () => syncEnabled();
    const onPointer = () => syncEnabled();

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', onMotion);
      pointerQuery.addEventListener('change', onPointer);
    } else {
      motionQuery.addListener(onMotion);
      pointerQuery.addListener(onPointer);
    }

    return () => {
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', onMotion);
        pointerQuery.removeEventListener('change', onPointer);
      } else {
        motionQuery.removeListener(onMotion);
        pointerQuery.removeListener(onPointer);
      }
    };
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      return undefined;
    }

    const flush = () => {
      rafId.current = 0;
      const node = ref.current;
      if (!node) {
        return;
      }
      node.style.setProperty('--spotlight-x', `${coords.current.x}px`);
      node.style.setProperty('--spotlight-y', `${coords.current.y}px`);
    };

    const onPointerMove = event => {
      coords.current.x = event.clientX;
      coords.current.y = event.clientY;
      if (rafId.current) {
        return;
      }
      rafId.current = window.requestAnimationFrame(flush);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId.current) {
        window.cancelAnimationFrame(rafId.current);
        rafId.current = 0;
      }
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return <StyledSpotlight ref={ref} aria-hidden="true" />;
};

export default CursorSpotlight;

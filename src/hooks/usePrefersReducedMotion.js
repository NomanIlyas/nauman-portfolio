/**
 * https://www.joshwcomeau.com/snippets/react-hooks/use-prefers-reduced-motion/
 *
 * Default to "motion OK" on SSR so hydration matches typical clients and we
 * do not flash static → empty TransitionGroup → fade-in on first paint.
 */

import { useState, useEffect } from 'react';

const QUERY = '(prefers-reduced-motion: no-preference)';

const getInitialState = () => {
  if (typeof window === 'undefined') {
    return false;
  }
  return !window.matchMedia(QUERY).matches;
};

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(getInitialState);

  useEffect(() => {
    const mediaQueryList = window.matchMedia(QUERY);
    const sync = () => {
      setPrefersReducedMotion(!mediaQueryList.matches);
    };
    sync();
    if (mediaQueryList.addEventListener) {
      mediaQueryList.addEventListener('change', sync);
      return () => mediaQueryList.removeEventListener('change', sync);
    }
    mediaQueryList.addListener(sync);
    return () => mediaQueryList.removeListener(sync);
  }, []);

  return prefersReducedMotion;
}

export default usePrefersReducedMotion;

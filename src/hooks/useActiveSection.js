import { useState, useEffect, useCallback } from 'react';
import { navLinks } from '@config';

/** Section ids from nav URLs (`/#about` → `about`). Locale-agnostic. */
export const SECTION_IDS = navLinks
  .map(({ url }) => {
    if (!url || !url.includes('#')) {
      return null;
    }
    return url.split('#')[1] || null;
  })
  .filter(Boolean);

export const sectionIdFromHref = href => {
  if (!href || !href.includes('#')) {
    return null;
  }
  const id = href.split('#').pop();
  return SECTION_IDS.includes(id) ? id : null;
};

/**
 * Scroll-spy for home-page sections via IntersectionObserver.
 * Returns null in the hero, on sub-pages, or when nothing intersects.
 */
const useActiveSection = (enabled = true) => {
  const [activeId, setActiveId] = useState(null);

  const setActiveFromHref = useCallback(
    href => {
      if (!enabled) {
        return;
      }
      const id = sectionIdFromHref(href);
      if (id) {
        setActiveId(id);
      }
    },
    [enabled],
  );

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      setActiveId(null);
      return undefined;
    }

    if (typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const elements = SECTION_IDS.map(id => document.getElementById(id)).filter(Boolean);
    if (!elements.length) {
      setActiveId(null);
      return undefined;
    }

    const visibility = new Map();
    SECTION_IDS.forEach(id => visibility.set(id, 0));

    const atPageBottom = () => {
      const doc = document.documentElement;
      return window.innerHeight + window.pageYOffset >= doc.scrollHeight - 4;
    };

    const pickActive = () => {
      if (atPageBottom()) {
        const last = SECTION_IDS[SECTION_IDS.length - 1];
        if (document.getElementById(last)) {
          setActiveId(last);
          return;
        }
      }

      // Hero / top of page — nothing highlighted
      if (window.pageYOffset < 60) {
        setActiveId(null);
        return;
      }

      let bestId = null;
      let bestRatio = 0;
      SECTION_IDS.forEach(id => {
        const ratio = visibility.get(id) || 0;
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestId = id;
        }
      });

      setActiveId(bestRatio > 0 ? bestId : null);
    };

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          visibility.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        pickActive();
      },
      {
        // Activate when a section sits in the band below the fixed header
        root: null,
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0, 0.1, 0.2, 0.35, 0.5, 0.75, 1],
      },
    );

    elements.forEach(el => observer.observe(el));

    const applyHash = () => {
      const id = sectionIdFromHref(window.location.hash);
      if (id) {
        setActiveId(id);
      } else {
        pickActive();
      }
    };

    applyHash();
    const hashTimer = window.setTimeout(applyHash, 120);

    window.addEventListener('hashchange', applyHash);

    // Lightweight bottom-edge check only (IO covers the rest)
    const onScroll = () => {
      if (atPageBottom()) {
        const last = SECTION_IDS[SECTION_IDS.length - 1];
        if (document.getElementById(last)) {
          setActiveId(last);
        }
      } else if (window.pageYOffset < 60) {
        setActiveId(null);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.clearTimeout(hashTimer);
      window.removeEventListener('hashchange', applyHash);
      window.removeEventListener('scroll', onScroll);
    };
  }, [enabled]);

  return { activeId, setActiveFromHref };
};

export default useActiveSection;

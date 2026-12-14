import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { useLanguage } from '../context/LanguageContext';
import { getCopy } from '../i18n/getCopy';
import travel from '../data/travel';
import worldPaths from '../data/world-paths.json';
import CountUp from './count-up';

const VIEW = worldPaths.viewBox || '0 0 1000 480';
const SMALL_AREA = worldPaths.smallAreaThreshold || 40;

/** Area-aware pop scale — tiny countries grow more, huge ones barely. */
function popScaleForArea(area) {
  const a = area || 0;
  if (a < 15) {
    return 2.15;
  }
  if (a < SMALL_AREA) {
    return 1.85;
  }
  if (a < 120) {
    return 1.45;
  }
  if (a < 400) {
    return 1.3;
  }
  if (a < 1200) {
    return 1.22;
  }
  if (a < 4000) {
    return 1.14;
  }
  if (a < 10000) {
    return 1.08;
  }
  return 1.05;
}

/**
 * Largest subpath bbox from an SVG path `d` (by axis-aligned area).
 * Used so Spain's flag stripes map to the mainland, not the Canaries-stretched full bbox.
 */
function largestSubpathBBox(d) {
  if (!d) {
    return null;
  }
  const parts = d.match(/M[^M]+/g) || [];
  let best = null;
  parts.forEach(part => {
    const nums = part.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
    const xs = [];
    const ys = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      xs.push(Number(nums[i]));
      ys.push(Number(nums[i + 1]));
    }
    if (!xs.length) {
      return;
    }
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const area = (maxX - minX) * (maxY - minY);
    if (!best || area > best.area) {
      best = { minX, maxX, minY, maxY, area };
    }
  });
  return best;
}

const StyledMap = styled.div`
  width: 100%;
  max-width: 100%;
  /* Contain pop-out overflow without document horizontal scroll */
  overflow-x: hidden;
  overflow-x: clip;

  .map-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 28px 40px;
    align-items: center;
    width: 100%;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
      gap: 28px;
    }
  }

  .map-stage {
    position: relative;
    width: 100%;
    border-radius: var(--border-radius);
    background: var(--navy);
    /* Room for pop-out without clipping mid-edge countries hard */
    padding: 14px;
    overflow: hidden;
  }

  .map-svg {
    display: block;
    width: 100%;
    height: auto;
    max-width: 100%;
    overflow: visible;
  }

  .country-hit {
    cursor: pointer;
    outline: none;
  }

  .land {
    fill: #475569;
    stroke: #1e293b;
    stroke-width: 0.4;
    stroke-linejoin: round;
    transition: fill 0.2s var(--easing), stroke 0.2s var(--easing), stroke-width 0.2s var(--easing);

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  .land.is-dim {
    fill: #3f4f63;
  }

  .land-texture {
    fill: url(#land-hatch);
    pointer-events: none;
  }

  .land-visited {
    fill: #2dd4bf;
    fill-opacity: 0.92;
    stroke: #5eead4;
    stroke-width: 0.55;
    stroke-linejoin: round;
    transition: fill 0.2s var(--easing), fill-opacity 0.2s var(--easing), stroke 0.2s var(--easing),
      stroke-width 0.2s var(--easing);

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  /* Current location (Spain): always fill with full 3-band flag (red / yellow / red) */
  .land-visited.is-home {
    fill: url(#spain-stripes);
    fill-opacity: 1;
    stroke: #5eead4;
    stroke-width: 0.65;
  }

  .pop-layer {
    pointer-events: none;
  }

  .pop-group {
    transform-box: view-box;
    transition: transform 0.22s var(--easing), opacity 0.18s var(--easing);

    @media (prefers-reduced-motion: reduce) {
      transition: opacity 0.15s var(--easing);
    }
  }

  .pop-group.is-on {
    will-change: transform;
  }

  .pop-land {
    /* Flag texture fills the whole country shape (objectBoundingBox pattern) */
    fill: url(#hover-flag-pattern);
    stroke: #e2e8f0;
    stroke-width: 0.85;
    stroke-linejoin: round;
    filter: url(#country-pop-shadow);
  }

  .pop-land.is-visited {
    stroke: var(--green);
    stroke-width: 1;
  }

  .pop-land.is-home {
    fill: url(#spain-stripes);
    stroke: var(--green);
    stroke-width: 1;
  }

  .tiny-dot {
    fill: var(--green);
    stroke: #0f172a;
    stroke-width: 0.8;
    pointer-events: none;
  }

  .tiny-hit {
    fill: transparent;
    cursor: pointer;
    pointer-events: all;
  }

  .stats {
    display: flex;
    flex-direction: column;
    gap: 36px;
    padding: 4px 0;
    justify-self: end;
    align-self: center;
    min-width: 9.5rem;
    text-align: center;

    @media (max-width: 768px) {
      flex-direction: row;
      justify-content: center;
      gap: 48px;
      width: 100%;
      min-width: 0;
      justify-self: stretch;
    }
  }

  .stat-value {
    margin: 0;
    color: var(--green);
    font-family: var(--font-sans);
    font-size: clamp(44px, 5.5vw, 64px);
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.04em;
    text-align: center;
  }

  .stat-label {
    margin: 10px 0 0;
    color: var(--light-slate);
    font-family: var(--font-sans);
    font-size: var(--fz-md);
    font-weight: 400;
    text-align: center;
  }

  .home-pin {
    pointer-events: none;
  }

  .home-pin-hit {
    fill: transparent;
    cursor: pointer;
    pointer-events: all;
  }

  &.is-backdrop {
    height: 100%;
    overflow: visible;

    .map-layout,
    .map-stage {
      display: block;
      height: 100%;
    }

    .map-stage {
      position: relative;
      padding: 0;
      border-radius: 0;
      background: transparent;
      overflow: visible;
    }

    /* Sized so the Spain pin lands where it does in the reference frame */
    .map-svg {
      position: absolute;
      display: block;
      width: 105.4%;
      height: auto;
      aspect-ratio: 1000 / 480;
      left: 7.6%;
      top: 0.8%;
    }

    .land,
    .land.is-dim {
      fill: #3d4f66;
    }
  }
`;

function codeFromEventTarget(target) {
  if (!target || typeof target.closest !== 'function') {
    return null;
  }
  const el = target.closest('[data-code]');
  return el ? el.getAttribute('data-code') : null;
}

/** Gap (viewBox units) between Spain’s land and the pin tip */
const PIN_LIFT = 16;

/** Current-location map pin: teal ring + Spain flag, tip floats above (cx, cy). */
function SpainLocationPin({ cx, cy, emphasized }) {
  // ~30% larger than the original pin; slightly bigger again when hovered
  const scale = emphasized ? 1.4 : 1.3;
  // Lift the whole marker so the tip sits clear of the country fill
  return (
    <g
      className="home-pin"
      transform={`translate(${cx} ${cy - PIN_LIFT}) scale(${scale})`}
      aria-hidden="true">
      <ellipse cx="0" cy="1.2" rx="5.5" ry="2.2" fill="#020617" fillOpacity="0.35" />
      <path
        d="M0,0 C-0.2,-2.2 -9.8,-11.2 -9.8,-18.2 A9.8,9.8 0 1,1 9.8,-18.2 C9.8,-11.2 0.2,-2.2 0,0 Z"
        fill="#0f172a"
        stroke="#5eead4"
        strokeWidth="1.7"
      />
      <circle cx="0" cy="-18.2" r="7.4" fill="#f8fafc" />
      <g clipPath="url(#spain-flag-clip)">
        <rect x="-6.6" y="-24.8" width="13.2" height="4.4" fill="#c60b1e" />
        <rect x="-6.6" y="-20.4" width="13.2" height="4.4" fill="#ffc400" />
        <rect x="-6.6" y="-16" width="13.2" height="4.4" fill="#c60b1e" />
      </g>
      <circle cx="0" cy="-18.2" r="7.4" fill="none" stroke="#5eead4" strokeWidth="1.5" />
      <circle className="home-pin-hit" data-code="ES" cx="0" cy="-14" r="14" />
    </g>
  );
}

SpainLocationPin.propTypes = {
  cx: PropTypes.number.isRequired,
  cy: PropTypes.number.isRequired,
  emphasized: PropTypes.bool,
};

const TravelMap = ({ variant }) => {
  const backdrop = variant === 'backdrop';
  const { lang, t } = useLanguage();
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const [active, setActive] = useState(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [popReady, setPopReady] = useState(false);
  const touchArmed = useRef(false);
  const displayNames = useMemo(() => {
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
        return new Intl.DisplayNames([lang || 'en'], { type: 'region' });
      }
    } catch (e) {
      // fallback below
    }
    return null;
  }, [lang]);

  const visited = travel.countries;
  const visitedCodes = useMemo(() => new Set(visited.map(c => c.code)), [visited]);
  const currentCode = useMemo(() => {
    const hit = visited.find(c => c.current);
    return hit ? hit.code : null;
  }, [visited]);
  /* Mainland bbox so flag stripes aren't stretched by overseas territories (Canaries). */
  const homeMainland = useMemo(() => {
    if (!currentCode) {
      return null;
    }
    const geo = worldPaths.countries[currentCode];
    return geo ? largestSubpathBBox(geo.d) : null;
  }, [currentCode]);
  const visitedNameByCode = useMemo(() => {
    const map = {};
    visited.forEach(c => {
      map[c.code] = c.name;
    });
    return map;
  }, [visited]);

  const landEntries = useMemo(() => Object.entries(worldPaths.countries || {}), []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduceMotion(Boolean(mq.matches));
    sync();
    if (mq.addEventListener) {
      mq.addEventListener('change', sync);
    } else if (mq.addListener) {
      mq.addListener(sync);
    }
    return () => {
      if (mq.removeEventListener) {
        mq.removeEventListener('change', sync);
      } else if (mq.removeListener) {
        mq.removeListener(sync);
      }
    };
  }, []);

  const nameFor = useCallback(
    code => {
      const geo = worldPaths.countries[code];
      const fallback = visitedNameByCode[code] || (geo && geo.name) || code;
      try {
        const name = displayNames && displayNames.of(code);
        if (name) {
          return name;
        }
      } catch (e) {
        // English fallback from geometry dataset
      }
      return fallback || code;
    },
    [displayNames, visitedNameByCode],
  );

  const activateCountry = useCallback(code => {
    if (!code || !worldPaths.countries[code]) {
      return;
    }
    setActive(prev => (prev === code ? prev : code));
  }, []);

  const clearActive = useCallback(() => {
    setActive(null);
    touchArmed.current = false;
  }, []);

  useEffect(() => {
    clearActive();
  }, [lang, clearActive]);

  const onSvgPointerMove = useCallback(
    e => {
      if (touchArmed.current && e.pointerType === 'touch') {
        return;
      }
      const code = codeFromEventTarget(e.target);
      // Leaving a country onto ocean / empty map → clear instantly
      if (!code) {
        clearActive();
        return;
      }
      activateCountry(code);
    },
    [activateCountry, clearActive],
  );

  const onSvgPointerOver = useCallback(
    e => {
      if (touchArmed.current && e.pointerType === 'touch') {
        return;
      }
      const code = codeFromEventTarget(e.target);
      if (!code) {
        clearActive();
        return;
      }
      activateCountry(code);
    },
    [activateCountry, clearActive],
  );

  const onSvgPointerOut = useCallback(
    e => {
      if (touchArmed.current) {
        return;
      }
      // Only clear when leaving a country for a non-country target (not into a child)
      const fromCode = codeFromEventTarget(e.target);
      const toCode = codeFromEventTarget(e.relatedTarget);
      if (fromCode && !toCode) {
        clearActive();
      }
    },
    [clearActive],
  );

  const onSvgPointerLeave = useCallback(() => {
    if (touchArmed.current) {
      return;
    }
    clearActive();
  }, [clearActive]);

  const onSvgPointerDown = useCallback(
    e => {
      const code = codeFromEventTarget(e.target);
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        e.preventDefault();
        if (!code) {
          clearActive();
          return;
        }
        if (active === code) {
          clearActive();
          return;
        }
        touchArmed.current = true;
        activateCountry(code);
        return;
      }
      if (code) {
        activateCountry(code);
      }
    },
    [active, activateCountry, clearActive],
  );

  const onStagePointerDown = useCallback(
    e => {
      // Tap empty stage (outside SVG hit targets) clears touch pop-out
      if (e.target === stageRef.current || e.target === svgRef.current) {
        clearActive();
      }
    },
    [clearActive],
  );

  const activeGeo = active ? worldPaths.countries[active] : null;
  const activeVisited = active ? visitedCodes.has(active) : false;
  const activeScale = activeGeo && !reduceMotion ? popScaleForArea(activeGeo.area) : 1;

  useEffect(() => {
    if (!active) {
      setPopReady(false);
      return undefined;
    }
    setPopReady(false);
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setPopReady(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) {
        cancelAnimationFrame(raf2);
      }
    };
  }, [active]);

  const countriesLabel = getCopy(t, 'about.mapCountriesLabel', 'Countries visited');
  const continentsLabel = getCopy(t, 'about.mapContinentsLabel', 'Continents explored');
  const mapAria = getCopy(
    t,
    'about.mapAlt',
    'Interactive world map of countries Nauman has visited, with visit stats.',
  );

  return (
    <StyledMap className={backdrop ? 'is-backdrop' : undefined}>
      <div className="map-layout">
        <div
          className="map-stage"
          ref={stageRef}
          onMouseLeave={() => {
            if (!touchArmed.current) {
              clearActive();
            }
          }}
          onPointerDown={onStagePointerDown}>
          <svg
            ref={svgRef}
            className="map-svg"
            viewBox={VIEW}
            preserveAspectRatio={backdrop ? 'xMidYMid meet' : undefined}
            role="img"
            aria-label={mapAria}
            onPointerMove={onSvgPointerMove}
            onPointerOver={onSvgPointerOver}
            onPointerOut={onSvgPointerOut}
            onPointerLeave={onSvgPointerLeave}
            onPointerDown={onSvgPointerDown}>
            <defs>
              <pattern id="land-hatch" width="3.5" height="3.5" patternUnits="userSpaceOnUse">
                <circle cx="0.7" cy="0.7" r="0.4" fill="#0f172a" fillOpacity="0.45" />
                <circle cx="2.4" cy="2.4" r="0.35" fill="#1e293b" fillOpacity="0.4" />
              </pattern>
              <filter
                id="country-pop-shadow"
                x="-40%"
                y="-40%"
                width="180%"
                height="180%"
                colorInterpolationFilters="sRGB">
                <feDropShadow
                  dx="0"
                  dy="2.5"
                  stdDeviation="2.2"
                  floodColor="#020617"
                  floodOpacity="0.55"
                />
              </filter>
              {/* Clip in pin-local coords (pin is translated to Spain centroid) */}
              <clipPath id="spain-flag-clip">
                <circle cx="0" cy="-18.2" r="6.6" />
              </clipPath>
              {/* Spain flag on mainland only (userSpaceOnUse) — Canaries would stretch objectBoundingBox */}
              {homeMainland && (
                <linearGradient
                  id="spain-stripes"
                  gradientUnits="userSpaceOnUse"
                  x1={homeMainland.minX}
                  y1={homeMainland.minY}
                  x2={homeMainland.minX}
                  y2={homeMainland.maxY}>
                  <stop offset="0%" stopColor="#c60b1e" />
                  <stop offset="25%" stopColor="#c60b1e" />
                  <stop offset="25%" stopColor="#ffc400" />
                  <stop offset="75%" stopColor="#ffc400" />
                  <stop offset="75%" stopColor="#c60b1e" />
                  <stop offset="100%" stopColor="#c60b1e" />
                </linearGradient>
              )}
              {/* Hover: stretch the flag across the country’s bounding box */}
              {active && active !== 'ES' && (
                <pattern
                  id="hover-flag-pattern"
                  patternUnits="objectBoundingBox"
                  patternContentUnits="objectBoundingBox"
                  width={1}
                  height={1}>
                  <image
                    href={`https://flagcdn.com/w640/${active.toLowerCase()}.png`}
                    xlinkHref={`https://flagcdn.com/w640/${active.toLowerCase()}.png`}
                    x={0}
                    y={0}
                    width={1}
                    height={1}
                    preserveAspectRatio="xMidYMid slice"
                  />
                </pattern>
              )}
            </defs>

            {/* Base land — all countries; pointer targets via data-code */}
            {landEntries.map(([code, geo]) => {
              if (!geo.d) {
                return null;
              }
              const isVisited = visitedCodes.has(code);
              const isHome = currentCode && code === currentCode;
              const isTinyVisited = isVisited && !isHome && (geo.area || 0) < SMALL_AREA;
              const isActive = active === code;
              const visitedClass = isHome
                ? 'land-visited is-home'
                : isVisited
                  ? 'land-visited'
                  : `land${active && !isActive ? ' is-dim' : ''}`;

              return (
                <g
                  key={code}
                  className="country-hit"
                  data-code={code}
                  tabIndex={!backdrop && isVisited ? 0 : -1}
                  role={!backdrop && isVisited ? 'button' : undefined}
                  aria-label={nameFor(code)}
                  onFocus={() => activateCountry(code)}
                  onBlur={() => {
                    if (!touchArmed.current) {
                      clearActive();
                    }
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      activateCountry(code);
                    }
                    if (e.key === 'Escape') {
                      clearActive();
                    }
                  }}>
                  <path
                    data-code={code}
                    className={visitedClass}
                    d={geo.d}
                    opacity={isActive && !reduceMotion ? 0.35 : 1}
                  />
                  {!isVisited && <path className="land-texture" d={geo.d} />}
                  {isTinyVisited && (
                    <>
                      <circle
                        className="tiny-hit"
                        data-code={code}
                        cx={geo.cx}
                        cy={geo.cy}
                        r={14}
                      />
                      <circle
                        className="tiny-dot"
                        cx={geo.cx}
                        cy={geo.cy}
                        r={isActive ? 3.4 : 2.8}
                      />
                    </>
                  )}
                </g>
              );
            })}

            {/* Top layer: country pops out and is filled with its full flag */}
            {activeGeo && activeGeo.d && (
              <g className="pop-layer" aria-hidden="true">
                <g
                  className={`pop-group${popReady ? ' is-on' : ''}`}
                  style={{
                    transformOrigin: `${activeGeo.cx}px ${activeGeo.cy}px`,
                    transform: reduceMotion || !popReady ? 'scale(1)' : `scale(${activeScale})`,
                  }}>
                  <path
                    className={`pop-land${
                      active === currentCode ? ' is-home' : activeVisited ? ' is-visited' : ''
                    }`}
                    d={activeGeo.d}
                  />
                </g>
              </g>
            )}

            {/* Current location pin (Spain) — above land, tip on centroid */}
            {currentCode && worldPaths.countries[currentCode] && (
              <SpainLocationPin
                cx={worldPaths.countries[currentCode].cx}
                cy={worldPaths.countries[currentCode].cy}
                emphasized={active === currentCode}
              />
            )}
          </svg>
        </div>

        {!backdrop && (
          <div className="stats">
            <div>
              <p className="stat-value">
                <CountUp value={travel.stats.countriesVisited} />
              </p>
              <p className="stat-label">{countriesLabel}</p>
            </div>
            <div>
              <p className="stat-value">
                <CountUp value={travel.stats.continentsExplored} />
              </p>
              <p className="stat-label">{continentsLabel}</p>
            </div>
          </div>
        )}
      </div>
    </StyledMap>
  );
};

TravelMap.propTypes = {
  variant: PropTypes.oneOf(['panel', 'backdrop']),
};

TravelMap.defaultProps = {
  variant: 'panel',
};

export default TravelMap;

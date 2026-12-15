import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';
import { KEY_CODES } from '@utils';
import { useOnClickOutside, usePrefersReducedMotion } from '@hooks';
import { useLanguage } from '../context/LanguageContext';
import { LOCALE_CODES, LOCALE_NATIVE_NAMES } from '../i18n/loadLocale';
import { getCopy } from '../i18n/getCopy';

const FOCAL = 135;
const STEP = 360 / LOCALE_CODES.length;

const DESKTOP = {
  footprint: 236,
  keyRadius: 178,
  keySize: 36,
  outerArc: 200,
  innerArc: 148,
  tickInner: 206,
  tickOuter: 218,
  viewMin: 103,
  viewMax: 167,
  hub: 52,
};

const MOBILE = {
  footprint: 236,
  keyRadius: 188,
  keySize: 44,
  outerArc: 210,
  innerArc: 156,
  tickInner: 214,
  tickOuter: 226,
  viewMin: 119,
  viewMax: 151,
  hub: 48,
};

const mod = (value, length) => ((value % length) + length) % length;

const norm = value => {
  const angle = value % 360;
  return angle < 0 ? angle + 360 : angle;
};

const snap = value => Math.round(value / STEP) * STEP;

const focalIndex = (rotation, selectedIndex) =>
  mod(selectedIndex - Math.round(rotation / STEP), LOCALE_CODES.length);

const screenAngle = (index, selectedIndex, rotation) =>
  norm(FOCAL + (index - selectedIndex) * STEP + rotation);

const polar = (radius, degrees) => {
  const rad = (degrees * Math.PI) / 180;
  return {
    right: -Math.cos(rad) * radius,
    top: Math.sin(rad) * radius,
  };
};

const Chevron = ({ direction }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    {direction === 'prev' ? (
      <path d="M10 3.5 L5.5 8 L10 12.5" />
    ) : (
      <path d="M6 3.5 L10.5 8 L6 12.5" />
    )}
  </svg>
);

Chevron.propTypes = {
  direction: PropTypes.oneOf(['prev', 'next']).isRequired,
};

const DialRoot = styled.div`
  position: fixed;
  top: 0;
  right: 0;
  width: 0;
  height: 0;
  z-index: 40;
  pointer-events: none;
  color: var(--green);
`;

const Stage = styled.div`
  position: fixed;
  top: 0;
  right: 0;
  width: ${props => props.$geo.footprint}px;
  height: ${props => props.$geo.footprint}px;
  max-width: 100vw;
  max-height: 100vh;
  overflow: hidden;
  pointer-events: auto;
  touch-action: manipulation;
  cursor: default;
  color: var(--green);

  .guides {
    position: absolute;
    top: ${props => -props.$geo.tickOuter}px;
    right: ${props => -props.$geo.tickOuter}px;
    width: ${props => props.$geo.tickOuter * 2}px;
    height: ${props => props.$geo.tickOuter * 2}px;
    max-width: none;
    max-height: none;
    pointer-events: none;
    overflow: visible;
  }

  .origin {
    position: absolute;
    top: 0;
    right: 0;
    width: 0;
    height: 0;
  }

  .index {
    position: absolute;
    margin: 0;
    color: var(--green);
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.08em;
    line-height: 1;
    pointer-events: none;
    transform: translate(50%, -50%);
    white-space: nowrap;
  }

  .spin-zone {
    position: absolute;
    z-index: 4;
    pointer-events: auto;
    background: transparent;
  }

  .nudge {
    position: absolute;
    z-index: 5;
    width: 28px;
    height: 28px;
    margin-top: -14px;
    margin-right: -14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    border-radius: 50%;
    border: 1px solid var(--green);
    background: var(--navy);
    color: var(--green);
    cursor: pointer;

    svg {
      width: 14px;
      height: 14px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    &:hover,
    &:focus-visible {
      background: var(--green);
      color: var(--navy);
    }
  }
`;

const Key = styled.button`
  position: absolute;
  top: 0;
  right: 0;
  width: ${props => props.$size}px;
  height: ${props => props.$size}px;
  margin-top: ${props => -props.$size / 2}px;
  margin-right: ${props => -props.$size / 2}px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--green);
  background: var(--navy);
  color: var(--green);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1;
  text-transform: uppercase;
  cursor: pointer;
  ${props =>
    props.$motion &&
    css`
      transition: transform ${props.$glide ? '520ms' : '280ms'} var(--easing);
    `};

  &[data-selected='true'] {
    background: var(--green);
    color: var(--navy);
  }

  &[data-browsed='true'] {
    box-shadow: 0 0 0 2px #ccfbf1, 0 0 14px 2px rgba(94, 234, 212, 0.85);
  }

  &:focus-visible {
    outline: 2px dashed var(--green);
    outline-offset: 3px;
  }

  &[data-hidden='true'] {
    opacity: 0;
    pointer-events: none;
  }
`;

const arcPoint = (degrees, radius) => {
  const rad = (degrees * Math.PI) / 180;
  return [48 + Math.cos(rad) * radius, 48 - Math.sin(rad) * radius];
};

const cornerArcPath = (() => {
  const [x1, y1] = arcPoint(8, 33);
  const [x2, y2] = arcPoint(82, 33);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A 33 33 0 0 0 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
})();

const cornerTicks = [24, 45, 66].map(degrees => {
  const [x1, y1] = arcPoint(degrees, 37);
  const [x2, y2] = arcPoint(degrees, 45);
  return { degrees, x1, y1, x2, y2 };
});

const CornerArc = styled.svg`
  position: fixed;
  top: calc(var(--nav-height) / 2);
  right: 53px;
  z-index: 1;
  width: 96px;
  height: 96px;
  overflow: visible;
  pointer-events: none;
  transform: translate(50%, -50%);

  path,
  line {
    fill: none;
    stroke: var(--green);
    stroke-width: 1.5;
    stroke-linecap: round;
  }
`;

const Hub = styled.button`
  position: fixed;
  top: calc((var(--nav-height) - 50px) / 2);
  right: 28px;
  z-index: 2;
  width: 50px;
  height: 50px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--green);
  background: var(--green);
  box-shadow: 1px 4px 10px rgba(2, 12, 27, 0.38);
  color: var(--navy);
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1;
  text-transform: uppercase;
  cursor: pointer;
  pointer-events: auto;

  .mark {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }

  .glyph {
    display: block;
    width: 10px;
    height: 6px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .glyph-close {
    width: 8px;
    height: 8px;
  }

  ${props =>
    props.$motion &&
    css`
      transition: box-shadow 0.25s var(--easing), filter 0.25s var(--easing);
    `};

  &:hover {
    filter: brightness(1.06);
    box-shadow: 1px 5px 12px rgba(2, 12, 27, 0.48);
  }

  &:focus {
    outline: 0;
  }

  &:focus-visible {
    outline: 2px solid var(--lightest-slate);
    outline-offset: 3px;
  }
`;

const LanguageSelect = ({ id }) => {
  const { lang, setLang, prefetchLang, t } = useLanguage();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [open, setOpen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [browsedIndex, setBrowsedIndex] = useState(0);
  const [gliding, setGliding] = useState(false);
  const [mounted, setMounted] = useState(false);
  const rootRef = useRef(null);
  const hubRef = useRef(null);
  const stageRef = useRef(null);
  const keyRefs = useRef([]);
  const pendingFocus = useRef(false);
  const warmedRef = useRef(false);
  const rotationRef = useRef(0);
  const selectedIndexRef = useRef(0);
  const autoRef = useRef(false);
  const pointerKind = useRef('mouse');
  const openedAt = useRef(0);
  const hoverTimers = useRef({ delay: null, interval: null });

  const geo = narrow ? MOBILE : DESKTOP;
  const selectedIndex = Math.max(0, LOCALE_CODES.indexOf(lang));
  selectedIndexRef.current = selectedIndex;
  const total = LOCALE_CODES.length;
  const width = String(total).length;
  const indexLabel = `${String(browsedIndex + 1).padStart(width, '0')}/${String(total).padStart(
    width,
    '0',
  )}`;
  const listId = `${id || 'language'}-dial`;
  const languageLabel = getCopy(t, 'language', 'Language');
  const activeName = LOCALE_NATIVE_NAMES[lang] || lang;

  const warmLocales = useCallback(() => {
    if (typeof prefetchLang !== 'function' || warmedRef.current) {
      return;
    }
    warmedRef.current = true;
    ['es', 'en', 'de', 'fr'].forEach(code => prefetchLang(code));
  }, [prefetchLang]);

  const stopHoverSpin = useCallback(() => {
    autoRef.current = false;
    setGliding(false);
    if (hoverTimers.current.delay) {
      clearTimeout(hoverTimers.current.delay);
      hoverTimers.current.delay = null;
    }
    if (hoverTimers.current.interval) {
      clearInterval(hoverTimers.current.interval);
      hoverTimers.current.interval = null;
    }
    if (hoverTimers.current.flight) {
      clearTimeout(hoverTimers.current.flight);
      hoverTimers.current.flight = null;
    }
  }, []);

  const close = useCallback(
    focusHub => {
      stopHoverSpin();
      setOpen(false);
      if (hoverTimers.current.close) {
        clearTimeout(hoverTimers.current.close);
        hoverTimers.current.close = null;
      }
      if (focusHub && hubRef.current) {
        hubRef.current.focus();
      }
    },
    [stopHoverSpin],
  );

  const openDial = useCallback(() => {
    stopHoverSpin();
    rotationRef.current = 0;
    setRotation(0);
    setBrowsedIndex(selectedIndexRef.current);
    warmLocales();
    openedAt.current = Date.now();
    setOpen(true);
  }, [stopHoverSpin, warmLocales]);

  const choose = useCallback(
    code => {
      if (code) {
        setLang(code);
      }
      rotationRef.current = 0;
      setRotation(0);
      close(true);
    },
    [close, setLang],
  );

  const step = useCallback((direction, focus) => {
    const next = snap(rotationRef.current) - direction * STEP;
    const browse = focalIndex(next, selectedIndexRef.current);
    rotationRef.current = next;
    if (focus) {
      pendingFocus.current = true;
    }
    setRotation(next);
    setBrowsedIndex(browse);
  }, []);

  const flyTo = useCallback(
    index => {
      const next = snap((selectedIndexRef.current - index) * STEP);
      setBrowsedIndex(index);
      if (snap(rotationRef.current) === next) {
        return;
      }
      stopHoverSpin();
      rotationRef.current = next;
      autoRef.current = true;
      if (!prefersReducedMotion) {
        setGliding(true);
      }
      setRotation(next);
      hoverTimers.current.flight = setTimeout(
        () => {
          autoRef.current = false;
          setGliding(false);
          hoverTimers.current.flight = null;
        },
        prefersReducedMotion ? 0 : 540,
      );
    },
    [prefersReducedMotion, stopHoverSpin],
  );

  const cancelHoverClose = useCallback(() => {
    if (hoverTimers.current.close) {
      clearTimeout(hoverTimers.current.close);
      hoverTimers.current.close = null;
    }
  }, []);

  const scheduleHoverClose = useCallback(() => {
    cancelHoverClose();
    hoverTimers.current.close = setTimeout(() => {
      hoverTimers.current.close = null;
      close(false);
    }, 220);
  }, [cancelHoverClose, close]);

  const startHoverSpin = useCallback(
    (event, direction) => {
      if (prefersReducedMotion) {
        return;
      }
      if (event.pointerType && event.pointerType !== 'mouse') {
        return;
      }
      stopHoverSpin();
      hoverTimers.current.delay = setTimeout(() => {
        autoRef.current = true;
        setGliding(true);
        step(direction, false);
        hoverTimers.current.interval = setInterval(() => {
          step(direction, false);
        }, 600);
      }, 300);
    },
    [prefersReducedMotion, step, stopHoverSpin],
  );

  useOnClickOutside(rootRef, () => {
    if (open) {
      close(false);
    }
  });

  useEffect(() => {
    setMounted(true);
    return () => stopHoverSpin();
  }, [stopHoverSpin]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }
    const query = window.matchMedia('(max-width: 768px)');
    const sync = () => setNarrow(query.matches);
    sync();
    if (query.addEventListener) {
      query.addEventListener('change', sync);
      return () => query.removeEventListener('change', sync);
    }
    query.addListener(sync);
    return () => query.removeListener(sync);
  }, []);

  useEffect(() => {
    if (!open || !pendingFocus.current) {
      return;
    }
    pendingFocus.current = false;
    const index = focalIndex(rotation, selectedIndex);
    const node = keyRefs.current[index];
    if (node) {
      node.focus();
    }
  }, [open, rotation, selectedIndex]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const onKey = event => {
      if (event.key !== KEY_CODES.ESCAPE && event.key !== KEY_CODES.ESCAPE_IE11) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      close(true);
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, close]);

  const onHubKeyDown = event => {
    const { key } = event;
    if (key === KEY_CODES.ENTER || key === KEY_CODES.SPACE || key === KEY_CODES.SPACE_IE11) {
      event.preventDefault();
      if (open) {
        close(true);
      } else {
        openDial();
      }
      return;
    }
    if (
      !open &&
      (key === KEY_CODES.ARROW_DOWN ||
        key === KEY_CODES.ARROW_DOWN_IE11 ||
        key === KEY_CODES.ARROW_LEFT ||
        key === KEY_CODES.ARROW_LEFT_IE11 ||
        key === KEY_CODES.ARROW_RIGHT ||
        key === KEY_CODES.ARROW_RIGHT_IE11 ||
        key === KEY_CODES.ARROW_UP ||
        key === KEY_CODES.ARROW_UP_IE11)
    ) {
      event.preventDefault();
      pendingFocus.current = true;
      openDial();
      return;
    }
    if (!open) {
      return;
    }
    if (
      key === KEY_CODES.ARROW_RIGHT ||
      key === KEY_CODES.ARROW_RIGHT_IE11 ||
      key === KEY_CODES.ARROW_DOWN ||
      key === KEY_CODES.ARROW_DOWN_IE11
    ) {
      event.preventDefault();
      step(1, true);
    } else if (
      key === KEY_CODES.ARROW_LEFT ||
      key === KEY_CODES.ARROW_LEFT_IE11 ||
      key === KEY_CODES.ARROW_UP ||
      key === KEY_CODES.ARROW_UP_IE11
    ) {
      event.preventDefault();
      step(-1, true);
    }
  };

  const onKeyKeyDown = event => {
    const { key } = event;
    if (
      key === KEY_CODES.ARROW_RIGHT ||
      key === KEY_CODES.ARROW_RIGHT_IE11 ||
      key === KEY_CODES.ARROW_DOWN ||
      key === KEY_CODES.ARROW_DOWN_IE11
    ) {
      event.preventDefault();
      step(1, true);
      return;
    }
    if (
      key === KEY_CODES.ARROW_LEFT ||
      key === KEY_CODES.ARROW_LEFT_IE11 ||
      key === KEY_CODES.ARROW_UP ||
      key === KEY_CODES.ARROW_UP_IE11
    ) {
      event.preventDefault();
      step(-1, true);
      return;
    }
    if (key === KEY_CODES.ENTER || key === KEY_CODES.SPACE || key === KEY_CODES.SPACE_IE11) {
      event.preventDefault();
      const code = event.currentTarget.getAttribute('data-locale');
      choose(code);
    }
  };

  if (!mounted) {
    return null;
  }

  const motion = !prefersReducedMotion;
  const topZone = polar(geo.keyRadius, 180);
  const rightZone = polar(geo.keyRadius, 90);
  const indexSpot = polar(geo.innerArc * 0.84, 147);
  const prevSpot = polar(geo.innerArc * 0.73, 167);
  const nextSpot = polar(geo.innerArc * 0.824, 114);
  const center = geo.tickOuter;

  return createPortal(
    <DialRoot ref={rootRef}>
      {open ? (
        <Stage
          ref={stageRef}
          $geo={geo}
          onPointerEnter={cancelHoverClose}
          onPointerLeave={event => {
            if (event.pointerType && event.pointerType !== 'mouse') {
              return;
            }
            scheduleHoverClose();
          }}>
          <svg className="guides" viewBox={`0 0 ${center * 2} ${center * 2}`} aria-hidden="true">
            <circle
              cx={center}
              cy={center}
              r={geo.innerArc}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <circle
              cx={center}
              cy={center}
              r={geo.outerArc}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            {LOCALE_CODES.map((code, index) => {
              const angle = (screenAngle(index, selectedIndex, rotation) * Math.PI) / 180;
              return (
                <line
                  key={code}
                  x1={center + Math.cos(angle) * geo.tickInner}
                  y1={center + Math.sin(angle) * geo.tickInner}
                  x2={center + Math.cos(angle) * geo.tickOuter}
                  y2={center + Math.sin(angle) * geo.tickOuter}
                  stroke="currentColor"
                  strokeWidth="1"
                />
              );
            })}
          </svg>

          <p
            className="index"
            style={{ top: indexSpot.top, right: indexSpot.right }}
            aria-hidden="true">
            {indexLabel}
          </p>

          <div className="origin" role="listbox" id={listId} aria-label={languageLabel}>
            {LOCALE_CODES.map((code, index) => {
              const angle = screenAngle(index, selectedIndex, rotation);
              const inView = angle >= geo.viewMin && angle <= geo.viewMax;
              const onFace = angle >= 88 && angle <= 182;
              const hidden = narrow ? !inView : !onFace;
              return (
                <Key
                  key={code}
                  ref={node => {
                    keyRefs.current[index] = node;
                  }}
                  type="button"
                  role="option"
                  id={`${listId}-${code}`}
                  className="key"
                  lang={code}
                  title={LOCALE_NATIVE_NAMES[code]}
                  aria-label={LOCALE_NATIVE_NAMES[code]}
                  aria-selected={code === lang}
                  data-locale={code}
                  data-selected={code === lang ? 'true' : 'false'}
                  data-hidden={hidden ? 'true' : 'false'}
                  aria-hidden={hidden}
                  tabIndex={open && inView && !hidden ? 0 : -1}
                  $size={geo.keySize}
                  $motion={motion}
                  $glide={gliding}
                  data-browsed={index === browsedIndex ? 'true' : 'false'}
                  style={{
                    transform: `rotate(${angle}deg) translate(${
                      geo.keyRadius
                    }px) rotate(${-angle}deg)`,
                  }}
                  onClick={() => choose(code)}
                  onPointerEnter={event => {
                    if (event.pointerType !== 'mouse' || autoRef.current) {
                      return;
                    }
                    flyTo(index);
                  }}
                  onFocus={() => {
                    stopHoverSpin();
                    setBrowsedIndex(index);
                  }}
                  onKeyDown={onKeyKeyDown}>
                  {code}
                </Key>
              );
            })}
          </div>

          <button
            type="button"
            className="nudge"
            data-nudge="prev"
            style={{ top: prevSpot.top, right: prevSpot.right }}
            aria-label={getCopy(t, 'languagePrevious', 'Previous languages')}
            onClick={() => step(-1, true)}>
            <Chevron direction="prev" />
          </button>
          <button
            type="button"
            className="nudge"
            data-nudge="next"
            style={{ top: nextSpot.top, right: nextSpot.right }}
            aria-label={getCopy(t, 'languageNext', 'Next languages')}
            onClick={() => step(1, true)}>
            <Chevron direction="next" />
          </button>
          <div
            className="spin-zone"
            data-spin="top"
            aria-hidden="true"
            style={{
              top: 0,
              right: topZone.right - 71,
              width: 142,
              height: 50,
            }}
            onPointerEnter={event => startHoverSpin(event, 1)}
            onPointerLeave={stopHoverSpin}
          />
          <div
            className="spin-zone"
            data-spin="right"
            aria-hidden="true"
            style={{
              right: 0,
              top: rightZone.top - 71,
              width: 50,
              height: 142,
            }}
            onPointerEnter={event => startHoverSpin(event, -1)}
            onPointerLeave={stopHoverSpin}
          />
        </Stage>
      ) : null}

      {open ? null : (
        <CornerArc viewBox="0 0 96 96" aria-hidden="true" focusable="false">
          <path d={cornerArcPath} />
          {cornerTicks.map(tick => (
            <line key={tick.degrees} x1={tick.x1} y1={tick.y1} x2={tick.x2} y2={tick.y2} />
          ))}
        </CornerArc>
      )}
      <Hub
        ref={hubRef}
        id={id}
        type="button"
        $motion={!prefersReducedMotion}
        aria-label={`${languageLabel}, ${activeName}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onMouseEnter={warmLocales}
        onFocus={warmLocales}
        onPointerDown={event => {
          pointerKind.current = event.pointerType || 'mouse';
        }}
        onPointerEnter={event => {
          if (event.pointerType !== 'mouse') {
            return;
          }
          cancelHoverClose();
          if (!open) {
            openDial();
          }
        }}
        onPointerLeave={event => {
          if (event.pointerType !== 'mouse') {
            return;
          }
          scheduleHoverClose();
        }}
        onClick={() => {
          if (!open) {
            openDial();
            return;
          }
          if (pointerKind.current === 'mouse' && Date.now() - openedAt.current < 350) {
            return;
          }
          close(true);
        }}
        onKeyDown={onHubKeyDown}>
        <span className="mark">
          <span>{lang.toUpperCase()}</span>
          {open ? (
            <svg
              className="glyph glyph-close"
              viewBox="0 0 12 12"
              aria-hidden="true"
              focusable="false">
              <path d="M3 3 L9 9 M9 3 L3 9" />
            </svg>
          ) : (
            <svg className="glyph" viewBox="0 0 12 8" aria-hidden="true" focusable="false">
              <path d="M1.2 1.2 L6 6 L10.8 1.2" />
            </svg>
          )}
        </span>
      </Hub>
    </DialRoot>,
    document.body,
  );
};

LanguageSelect.propTypes = {
  id: PropTypes.string,
};

LanguageSelect.defaultProps = {
  id: 'language',
};

export default LanguageSelect;

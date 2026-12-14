import React, { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';
import { KEY_CODES } from '@utils';
import { useOnClickOutside } from '@hooks';
import { useLanguage } from '../context/LanguageContext';
import { LOCALE_CODES, LOCALE_NATIVE_NAMES } from '../i18n/loadLocale';
import { getCopy } from '../i18n/getCopy';

const Chevron = () => (
  <svg
    className="chevron"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const StyledDropdown = styled.div`
  position: relative;
  display: inline-flex;
  vertical-align: middle;

  .trigger {
    ${({ theme, $variant }) =>
    $variant === 'menu' ? theme.mixins.bigButton : theme.mixins.smallButton};
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    background-color: transparent;
    color: var(--green);
    line-height: 1;
    white-space: nowrap;

    ${props =>
    props.$variant === 'menu' &&
      css`
        box-sizing: border-box;
        width: 100%;
        max-width: 100%;
        padding: 16px 18px;
        font-size: var(--fz-sm);
      `};

    ${props =>
    props.$variant === 'nav' &&
      css`
        margin: 0;
        font-size: var(--fz-xs);
      `};

    .code {
      font-family: var(--font-mono);
      text-transform: ${props => (props.$variant === 'menu' ? 'none' : 'uppercase')};
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .chevron {
      width: 12px;
      height: 12px;
      flex-shrink: 0;
      transition: var(--transition);
      transform: rotate(${props => (props.$open ? '180deg' : '0deg')});
    }
  }

  .panel {
    position: ${props => (props.$variant === 'menu' ? 'absolute' : 'fixed')};
    z-index: 30;
    margin: 0;
    padding: 6px 0;
    list-style: none;
    background-color: var(--light-navy);
    border: 1px solid var(--lightest-navy);
    border-radius: var(--border-radius);
    box-shadow: 0 10px 30px -15px var(--navy-shadow);
    overflow-x: hidden;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    opacity: 0;
    transform: translateY(-8px);
    pointer-events: none;
    visibility: hidden;
    transition: var(--transition);

    ${props =>
    props.$variant === 'nav' &&
      css`
        min-width: 12.5rem;
        max-width: min(16rem, calc(100vw - 24px));
        max-height: min(360px, calc(100vh - 120px));
      `};

    ${props =>
    props.$variant === 'menu' &&
      css`
        left: 50%;
        right: auto;
        top: calc(100% + 10px);
        width: min(220px, calc(100vw - 48px));
        min-width: 11.5rem;
        max-height: min(40vh, 280px);
        transform: translateX(-50%) translateY(-8px);
      `};

    ${props =>
    props.$open &&
      css`
        opacity: 1;
        transform: ${props.$variant === 'menu'
    ? 'translateX(-50%) translateY(0)'
    : 'translateY(0)'};
        pointer-events: auto;
        visibility: visible;
      `};
  }

  .option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 10px 16px;
    border: 0;
    background: transparent;
    color: var(--light-slate);
    font-family: var(--font-mono);
    font-size: var(--fz-xs);
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    cursor: pointer;
    transition: var(--transition);

    &:hover,
    &:focus-visible,
    &[data-active='true'],
    &[aria-selected='true'] {
      color: var(--green);
      background-color: var(--green-tint);
      outline: none;
    }

    &[aria-selected='true']::after {
      content: '';
      width: 6px;
      height: 6px;
      margin-left: 10px;
      border-radius: 50%;
      background-color: var(--green);
      flex-shrink: 0;
    }
  }
`;

const LanguageSelect = ({ id, variant, forceClose }) => {
  const { lang, setLang, prefetchLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, LOCALE_CODES.indexOf(lang)));
  const [panelStyle, setPanelStyle] = useState({});
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const optionRefs = useRef([]);
  const warmedRef = useRef(false);

  const listId = `${id || 'language'}-listbox`;
  const selectedIndex = Math.max(0, LOCALE_CODES.indexOf(lang));

  const warmLocales = useCallback(() => {
    if (typeof prefetchLang !== 'function') {
      return;
    }
    // Prefetch only a couple of likely picks — warming every locale at once
    // jammed the main thread and looked like a page blink.
    if (warmedRef.current) {
      return;
    }
    warmedRef.current = true;
    ['es', 'en', 'de', 'fr'].forEach(code => prefetchLang(code));
  }, [prefetchLang]);

  const warmOne = useCallback(
    code => {
      if (typeof prefetchLang === 'function' && code && code !== 'en') {
        prefetchLang(code);
      }
    },
    [prefetchLang],
  );

  const close = useCallback(() => setOpen(false), []);
  const openMenu = useCallback(() => {
    setActiveIndex(Math.max(0, LOCALE_CODES.indexOf(lang)));
    warmLocales();
    setOpen(true);
  }, [lang, warmLocales]);

  useOnClickOutside(rootRef, close);

  useEffect(() => {
    if (forceClose) {
      setOpen(false);
    }
  }, [forceClose]);

  useEffect(() => {
    if (!open || !triggerRef.current) {
      return undefined;
    }

    const place = () => {
      if (typeof window === 'undefined' || !triggerRef.current) {
        return;
      }
      const rect = triggerRef.current.getBoundingClientRect();
      const gap = 10;
      const spaceBelow = window.innerHeight - rect.bottom - gap - 12;
      const spaceAbove = rect.top - gap - 12;
      const openUp = variant === 'menu' && spaceBelow < 220 && spaceAbove > spaceBelow;
      const maxHeight = Math.max(
        140,
        Math.min(variant === 'menu' ? 280 : 360, openUp ? spaceAbove : spaceBelow),
      );

      if (variant === 'nav') {
        const right = Math.max(12, window.innerWidth - rect.right);
        setPanelStyle({
          top: `${rect.bottom + gap}px`,
          right: `${right}px`,
          bottom: 'auto',
          maxHeight: `${maxHeight}px`,
        });
        return;
      }

      setPanelStyle({
        maxHeight: `${maxHeight}px`,
        top: openUp ? 'auto' : `calc(100% + ${gap}px)`,
        bottom: openUp ? `calc(100% + ${gap}px)` : 'auto',
      });
    };

    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, variant]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const node = optionRefs.current[activeIndex];
    const panel = panelRef.current;
    // Scroll only inside the listbox — never scrollIntoView on the document
    // (that was jumping the page and briefly blanking scrolled content).
    if (!node || !panel) {
      return;
    }
    const panelRect = panel.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    if (nodeRect.top < panelRect.top) {
      panel.scrollTop -= panelRect.top - nodeRect.top;
    } else if (nodeRect.bottom > panelRect.bottom) {
      panel.scrollTop += nodeRect.bottom - panelRect.bottom;
    }
  }, [open, activeIndex]);

  const choose = index => {
    const code = LOCALE_CODES[index];
    if (code) {
      setLang(code);
    }
    setOpen(false);
    if (triggerRef.current) {
      triggerRef.current.focus();
    }
  };

  const onTriggerKeyDown = event => {
    const { key } = event;
    if (key === KEY_CODES.ESCAPE || key === KEY_CODES.ESCAPE_IE11) {
      if (!open) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (key === KEY_CODES.ENTER || key === KEY_CODES.SPACE || key === KEY_CODES.SPACE_IE11) {
      event.preventDefault();
      if (open) {
        choose(activeIndex);
      } else {
        openMenu();
      }
      return;
    }
    if (key === KEY_CODES.ARROW_DOWN || key === KEY_CODES.ARROW_DOWN_IE11) {
      event.preventDefault();
      if (!open) {
        openMenu();
        setActiveIndex(selectedIndex);
        return;
      }
      setActiveIndex(i => (i + 1) % LOCALE_CODES.length);
      return;
    }
    if (key === KEY_CODES.ARROW_UP || key === KEY_CODES.ARROW_UP_IE11) {
      event.preventDefault();
      if (!open) {
        openMenu();
        setActiveIndex(selectedIndex);
        return;
      }
      setActiveIndex(i => (i - 1 + LOCALE_CODES.length) % LOCALE_CODES.length);
    }
  };

  const onListKeyDown = event => {
    const { key } = event;
    if (key === KEY_CODES.ESCAPE || key === KEY_CODES.ESCAPE_IE11) {
      event.preventDefault();
      event.stopPropagation();
      close();
      if (triggerRef.current) {
        triggerRef.current.focus();
      }
      return;
    }
    if (key === KEY_CODES.ARROW_DOWN || key === KEY_CODES.ARROW_DOWN_IE11) {
      event.preventDefault();
      setActiveIndex(i => (i + 1) % LOCALE_CODES.length);
      return;
    }
    if (key === KEY_CODES.ARROW_UP || key === KEY_CODES.ARROW_UP_IE11) {
      event.preventDefault();
      setActiveIndex(i => (i - 1 + LOCALE_CODES.length) % LOCALE_CODES.length);
      return;
    }
    if (key === KEY_CODES.ENTER || key === KEY_CODES.SPACE || key === KEY_CODES.SPACE_IE11) {
      event.preventDefault();
      choose(activeIndex);
      return;
    }
    if (key === KEY_CODES.TAB) {
      close();
    }
  };

  const label = variant === 'menu' ? LOCALE_NATIVE_NAMES[lang] || lang : lang.toUpperCase();

  return (
    <StyledDropdown ref={rootRef} $variant={variant} $open={open}>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className="trigger"
        aria-label={getCopy(t, 'language', 'Language')}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onMouseEnter={warmLocales}
        onFocus={warmLocales}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onTriggerKeyDown}>
        <span className="code">{label}</span>
        <Chevron />
      </button>

      <ul
        ref={panelRef}
        id={listId}
        className="panel"
        role="listbox"
        aria-label={getCopy(t, 'language', 'Language')}
        aria-hidden={!open}
        style={panelStyle}
        onKeyDown={onListKeyDown}>
        {LOCALE_CODES.map((code, index) => (
          <li key={code} role="presentation">
            <button
              ref={el => {
                optionRefs.current[index] = el;
              }}
              type="button"
              className="option"
              role="option"
              id={`${listId}-${code}`}
              aria-selected={code === lang}
              data-active={open && index === activeIndex ? 'true' : 'false'}
              tabIndex={-1}
              onClick={() => choose(index)}
              onMouseEnter={() => {
                setActiveIndex(index);
                warmOne(code);
              }}>
              {LOCALE_NATIVE_NAMES[code]}
            </button>
          </li>
        ))}
      </ul>
    </StyledDropdown>
  );
};

LanguageSelect.propTypes = {
  id: PropTypes.string,
  variant: PropTypes.oneOf(['nav', 'menu']),
  forceClose: PropTypes.bool,
};

LanguageSelect.defaultProps = {
  id: 'language',
  variant: 'nav',
  forceClose: false,
};

export default LanguageSelect;

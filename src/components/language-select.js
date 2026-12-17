import React, { useCallback, useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';
import { KEY_CODES } from '@utils';
import { useOnClickOutside } from '@hooks';
import { useLanguage } from '../context/LanguageContext';
import { LOCALE_CODES, LOCALE_NATIVE_NAMES } from '../i18n/loadLocale';
import { getCopy } from '../i18n/getCopy';

const Root = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  z-index: 12;
`;

const Trigger = styled.button`
  ${({ theme, $size }) => ($size === 'big' ? theme.mixins.bigButton : theme.mixins.smallButton)};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0;
  font-weight: 400;
  cursor: pointer;

  ${props =>
    props.$size === 'big'
      ? css`
          box-sizing: border-box;
          padding: 18px 20px;
          min-width: 0;
        `
      : css`
          min-width: 4.5rem;
        `};

  .code {
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .chevron {
    width: 10px;
    height: 10px;
    flex-shrink: 0;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform 0.2s var(--easing);
    transform: ${props => (props.$open ? 'rotate(180deg)' : 'rotate(0deg)')};
  }
`;

const Panel = styled.div`
  position: absolute;
  z-index: 20;
  width: min(220px, calc(100vw - 48px));
  max-height: min(280px, 50vh);
  overflow-x: hidden;
  overflow-y: auto;
  padding: 6px;
  border: 1px solid var(--lightest-navy);
  border-radius: var(--border-radius);
  background: var(--light-navy);
  box-shadow: 0 12px 30px -15px var(--navy-shadow);
  overscroll-behavior: contain;

  ${props =>
    props.$placement === 'up'
      ? css`
          bottom: calc(100% + 10px);
          top: auto;
        `
      : css`
          top: calc(100% + 10px);
          bottom: auto;
        `};

  ${props =>
    props.$align === 'center'
      ? css`
          left: 50%;
          right: auto;
          transform: translateX(-50%);
        `
      : css`
          right: 0;
          left: auto;
          transform: none;
        `};
`;

const Option = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin: 0;
  padding: 10px 12px;
  border: 0;
  border-radius: var(--border-radius);
  background: ${props => (props.$active ? 'var(--lightest-navy)' : 'transparent')};
  color: ${props => (props.$active ? 'var(--green)' : 'var(--lightest-slate)')};
  font-family: var(--font-mono);
  font-size: var(--fz-xs);
  line-height: 1.3;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s var(--easing), color 0.15s var(--easing);

  .code {
    flex-shrink: 0;
    color: ${props => (props.$active ? 'var(--green)' : 'var(--slate)')};
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &:hover,
  &:focus-visible {
    outline: none;
    background: var(--lightest-navy);
    color: var(--green);

    .code {
      color: var(--green);
    }
  }
`;

const LanguageSelect = ({ id, className, onSelect, size, placement, align }) => {
  const { lang, setLang, prefetchLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const warmedRef = useRef(false);

  const listId = `${id}-menu`;
  const languageLabel = getCopy(t, 'language', 'Language');
  const activeCode = (lang || 'en').toUpperCase();

  useOnClickOutside(rootRef, () => setOpen(false));

  const warmLocales = useCallback(() => {
    if (typeof prefetchLang !== 'function' || warmedRef.current) {
      return;
    }
    warmedRef.current = true;
    ['es', 'en', 'de', 'fr'].forEach(code => prefetchLang(code));
  }, [prefetchLang]);

  const close = useCallback(focusTrigger => {
    setOpen(false);
    if (focusTrigger && triggerRef.current) {
      triggerRef.current.focus();
    }
  }, []);

  const choose = useCallback(
    code => {
      if (code) {
        setLang(code);
      }
      close(true);
      if (typeof onSelect === 'function') {
        onSelect(code);
      }
    },
    [close, onSelect, setLang],
  );

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const onKeyDown = event => {
      if (event.key === KEY_CODES.ESCAPE || event.key === KEY_CODES.ESCAPE_IE11) {
        event.preventDefault();
        close(true);
        return;
      }

      const options = optionRefs.current.filter(Boolean);
      if (!options.length) {
        return;
      }

      const currentIndex = options.findIndex(node => node === document.activeElement);

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        options[currentIndex < 0 ? 0 : (currentIndex + 1) % options.length].focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const next =
          currentIndex < 0
            ? options.length - 1
            : (currentIndex - 1 + options.length) % options.length;
        options[next].focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        options[0].focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        options[options.length - 1].focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    const activeOption = optionRefs.current[Math.max(0, LOCALE_CODES.indexOf(lang))];
    if (activeOption) {
      activeOption.focus();
    }

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [close, lang, open]);

  return (
    <Root ref={rootRef} className={className}>
      <Trigger
        ref={triggerRef}
        id={id}
        type="button"
        $open={open}
        $size={size}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={languageLabel}
        title={languageLabel}
        onFocus={warmLocales}
        onClick={() => {
          if (open) {
            close(false);
            return;
          }
          warmLocales();
          setOpen(true);
        }}>
        <span className="code">{activeCode}</span>
        <svg className="chevron" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3.5 6 L8 10.5 L12.5 6" />
        </svg>
      </Trigger>

      {open ? (
        <Panel
          id={listId}
          role="listbox"
          aria-label={languageLabel}
          $placement={placement}
          $align={align}>
          {LOCALE_CODES.map((code, index) => {
            const active = code === lang;
            return (
              <Option
                key={code}
                ref={node => {
                  optionRefs.current[index] = node;
                }}
                type="button"
                role="option"
                $active={active}
                aria-selected={active}
                onMouseEnter={() => prefetchLang && prefetchLang(code)}
                onClick={() => choose(code)}>
                <span className="name">{LOCALE_NATIVE_NAMES[code] || code}</span>
                <span className="code">{code.toUpperCase()}</span>
              </Option>
            );
          })}
        </Panel>
      ) : null}
    </Root>
  );
};

LanguageSelect.propTypes = {
  id: PropTypes.string,
  className: PropTypes.string,
  onSelect: PropTypes.func,
  size: PropTypes.oneOf(['small', 'big']),
  placement: PropTypes.oneOf(['up', 'down']),
  align: PropTypes.oneOf(['right', 'center']),
};

LanguageSelect.defaultProps = {
  id: 'language',
  className: undefined,
  onSelect: undefined,
  size: 'small',
  placement: 'down',
  align: 'right',
};

export default LanguageSelect;

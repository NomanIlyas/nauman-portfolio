import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { detectVisitorLanguage } from '../i18n/detectCountry';
import { en, isLocale, loadLocale } from '../i18n/loadLocale';

const STORAGE_KEY = 'portfolio-lang';

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: en,
});

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState('en');
  const [t, setT] = useState(en);

  useEffect(() => {
    let cancelled = false;

    const apply = async code => {
      const next = isLocale(code) ? code : 'en';
      const strings = await loadLocale(next);
      if (cancelled) {
        return;
      }
      setLangState(next);
      setT(strings);
    };

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (isLocale(stored)) {
          apply(stored);
          return () => {
            cancelled = true;
          };
        }
      }
    } catch (e) {
      // ignore storage errors
    }

    try {
      apply(detectVisitorLanguage());
    } catch (e) {
      apply('en');
    }

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback(next => {
    const value = isLocale(next) ? next : 'en';
    setLangState(value);
    loadLocale(value)
      .then(strings => {
        setT(strings);
      })
      .catch(() => {
        setT(en);
        setLangState('en');
      });
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, value);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
    }),
    [lang, setLang, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

LanguageProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useLanguage = () => useContext(LanguageContext);

export default LanguageContext;

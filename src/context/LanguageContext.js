import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import translations from '../i18n/translations';

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: translations.en,
});

const isSpainVisitor = () => {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Europe/Madrid' || tz === 'Atlantic/Canary') {
      return true;
    }
  } catch (e) {
    // ignore
  }
  try {
    const langs = navigator.languages || [navigator.language];
    if (langs.some(l => /^es-ES\b/i.test(l || ''))) {
      return true;
    }
  } catch (e) {
    // ignore
  }
  return false;
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState('en');

  useEffect(() => {
    const stored = window.localStorage.getItem('portfolio-lang');
    if (stored === 'en' || stored === 'es') {
      setLangState(stored);
      return;
    }
    setLangState(isSpainVisitor() ? 'es' : 'en');
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = next => {
    const value = next === 'es' ? 'es' : 'en';
    setLangState(value);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('portfolio-lang', value);
    }
  };

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: translations[lang] || translations.en,
    }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

LanguageProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useLanguage = () => useContext(LanguageContext);

export default LanguageContext;

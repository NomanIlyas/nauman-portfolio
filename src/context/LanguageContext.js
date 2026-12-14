import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import PropTypes from 'prop-types';
import { detectVisitorLanguage } from '../i18n/detectCountry';
import { en, isLocale, loadLocale, prefetchLocale } from '../i18n/loadLocale';

const STORAGE_KEY = 'portfolio-lang';

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  prefetchLang: () => {},
  t: en,
});

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState('en');
  const [t, setT] = useState(en);
  const requestId = useRef(0);

  const commitLanguage = useCallback(async (code, { persist } = { persist: false }) => {
    const value = isLocale(code) ? code : 'en';
    const id = requestId.current + 1;
    requestId.current = id;

    // Keep current lang + copy on screen until the new locale is ready.
    const strings = await loadLocale(value);
    if (requestId.current !== id) {
      return;
    }

    setT(strings);
    setLangState(value);

    if (persist) {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(STORAGE_KEY, value);
        }
      } catch (e) {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      let next = 'en';
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          const stored = window.localStorage.getItem(STORAGE_KEY);
          if (isLocale(stored)) {
            next = stored;
          } else {
            next = detectVisitorLanguage() || 'en';
          }
        } else {
          next = detectVisitorLanguage() || 'en';
        }
      } catch (e) {
        next = 'en';
      }

      if (cancelled || next === 'en') {
        return;
      }

      const strings = await loadLocale(next);
      if (cancelled) {
        return;
      }
      setT(strings);
      setLangState(next);
    };

    boot();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback(
    next => {
      commitLanguage(next, { persist: true });
    },
    [commitLanguage],
  );

  const prefetchLang = useCallback(code => {
    prefetchLocale(code);
  }, []);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      prefetchLang,
      t,
    }),
    [lang, setLang, prefetchLang, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

LanguageProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useLanguage = () => useContext(LanguageContext);

export default LanguageContext;

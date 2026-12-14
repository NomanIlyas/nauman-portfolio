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

const readStoredLanguage = () => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (isLocale(stored)) {
        return stored;
      }
    }
  } catch (e) {
    // ignore
  }
  return null;
};

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  prefetchLang: () => {},
  t: en,
});

export const LanguageProvider = ({ children }) => {
  // One object so lang + copy always commit in a single render (React 17 does
  // not batch setState after await — two updates caused a visible blink).
  const [bundle, setBundle] = useState(() => ({
    lang: 'en',
    t: en,
  }));
  const requestId = useRef(0);
  const booted = useRef(false);

  const commitLanguage = useCallback(async (code, { persist } = { persist: false }) => {
    const value = isLocale(code) ? code : 'en';
    const id = requestId.current + 1;
    requestId.current = id;

    const strings = await loadLocale(value);
    if (requestId.current !== id) {
      return;
    }

    setBundle(prev => {
      if (prev.lang === value && prev.t === strings) {
        return prev;
      }
      return { lang: value, t: strings };
    });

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
    if (booted.current) {
      return undefined;
    }
    booted.current = true;

    let cancelled = false;

    const boot = async () => {
      const stored = readStoredLanguage();
      let next = stored;
      if (!next) {
        try {
          next = detectVisitorLanguage() || 'en';
        } catch (e) {
          next = 'en';
        }
      }

      if (cancelled || next === 'en') {
        return;
      }

      const strings = await loadLocale(next);
      if (cancelled) {
        return;
      }
      setBundle({ lang: next, t: strings });
    };

    boot();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = bundle.lang;
    }
  }, [bundle.lang]);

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
      lang: bundle.lang,
      setLang,
      prefetchLang,
      t: bundle.t,
    }),
    [bundle.lang, bundle.t, setLang, prefetchLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

LanguageProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useLanguage = () => useContext(LanguageContext);

export default LanguageContext;

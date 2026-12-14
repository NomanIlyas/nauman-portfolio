import en from './locales/en.json';

export const LOCALE_CODES = [
  'bg',
  'hr',
  'cs',
  'da',
  'nl',
  'en',
  'et',
  'fi',
  'fr',
  'de',
  'el',
  'hu',
  'ga',
  'it',
  'lv',
  'lt',
  'mt',
  'pl',
  'pt',
  'ro',
  'sk',
  'sl',
  'es',
  'sv',
];

export const LOCALE_NATIVE_NAMES = {
  bg: 'Български',
  hr: 'Hrvatski',
  cs: 'Čeština',
  da: 'Dansk',
  nl: 'Nederlands',
  en: 'English',
  et: 'Eesti',
  fi: 'Suomi',
  fr: 'Français',
  de: 'Deutsch',
  el: 'Ελληνικά',
  hu: 'Magyar',
  ga: 'Gaeilge',
  it: 'Italiano',
  lv: 'Latviešu',
  lt: 'Lietuvių',
  mt: 'Malti',
  pl: 'Polski',
  pt: 'Português',
  ro: 'Română',
  sk: 'Slovenčina',
  sl: 'Slovenščina',
  es: 'Español',
  sv: 'Svenska',
};

const loaders = {
  bg: () => import(/* webpackChunkName: "locale-bg" */ './locales/bg.json'),
  hr: () => import(/* webpackChunkName: "locale-hr" */ './locales/hr.json'),
  cs: () => import(/* webpackChunkName: "locale-cs" */ './locales/cs.json'),
  da: () => import(/* webpackChunkName: "locale-da" */ './locales/da.json'),
  nl: () => import(/* webpackChunkName: "locale-nl" */ './locales/nl.json'),
  et: () => import(/* webpackChunkName: "locale-et" */ './locales/et.json'),
  fi: () => import(/* webpackChunkName: "locale-fi" */ './locales/fi.json'),
  fr: () => import(/* webpackChunkName: "locale-fr" */ './locales/fr.json'),
  de: () => import(/* webpackChunkName: "locale-de" */ './locales/de.json'),
  el: () => import(/* webpackChunkName: "locale-el" */ './locales/el.json'),
  hu: () => import(/* webpackChunkName: "locale-hu" */ './locales/hu.json'),
  ga: () => import(/* webpackChunkName: "locale-ga" */ './locales/ga.json'),
  it: () => import(/* webpackChunkName: "locale-it" */ './locales/it.json'),
  lv: () => import(/* webpackChunkName: "locale-lv" */ './locales/lv.json'),
  lt: () => import(/* webpackChunkName: "locale-lt" */ './locales/lt.json'),
  mt: () => import(/* webpackChunkName: "locale-mt" */ './locales/mt.json'),
  pl: () => import(/* webpackChunkName: "locale-pl" */ './locales/pl.json'),
  pt: () => import(/* webpackChunkName: "locale-pt" */ './locales/pt.json'),
  ro: () => import(/* webpackChunkName: "locale-ro" */ './locales/ro.json'),
  sk: () => import(/* webpackChunkName: "locale-sk" */ './locales/sk.json'),
  sl: () => import(/* webpackChunkName: "locale-sl" */ './locales/sl.json'),
  es: () => import(/* webpackChunkName: "locale-es" */ './locales/es.json'),
  sv: () => import(/* webpackChunkName: "locale-sv" */ './locales/sv.json'),
};

const cache = Object.create(null);
cache.en = Promise.resolve(en);

const isPlainObject = value => value && typeof value === 'object' && !Array.isArray(value);

export const mergeLocale = (base, overlay) => {
  if (!isPlainObject(overlay)) {
    return base;
  }
  const out = { ...base };
  Object.keys(overlay).forEach(key => {
    const next = overlay[key];
    const prev = out[key];
    if (isPlainObject(prev) && isPlainObject(next)) {
      out[key] = mergeLocale(prev, next);
    } else if (next !== null && next !== undefined) {
      out[key] = next;
    }
  });
  return out;
};

export const isLocale = code => LOCALE_CODES.indexOf(code) !== -1;

export const loadLocale = async code => {
  const key = isLocale(code) ? code : 'en';
  if (cache[key]) {
    return cache[key];
  }

  const loader = loaders[key];
  if (!loader) {
    cache[key] = Promise.resolve(en);
    return cache[key];
  }

  cache[key] = loader()
    .then(mod => {
      const data = mod && mod.default ? mod.default : mod;
      return mergeLocale(en, data);
    })
    .catch(() => en);

  return cache[key];
};

/** Warm a locale chunk so the first language switch does not hitch. */
export const prefetchLocale = code => {
  const key = isLocale(code) ? code : 'en';
  if (key === 'en' || cache[key]) {
    return cache[key] || cache.en;
  }
  return loadLocale(key);
};

export { en };

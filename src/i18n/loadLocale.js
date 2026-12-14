import en from './locales/en.json';
import bg from './locales/bg.json';
import hr from './locales/hr.json';
import cs from './locales/cs.json';
import da from './locales/da.json';
import nl from './locales/nl.json';
import et from './locales/et.json';
import fi from './locales/fi.json';
import fr from './locales/fr.json';
import de from './locales/de.json';
import el from './locales/el.json';
import hu from './locales/hu.json';
import ga from './locales/ga.json';
import it from './locales/it.json';
import lv from './locales/lv.json';
import lt from './locales/lt.json';
import mt from './locales/mt.json';
import pl from './locales/pl.json';
import pt from './locales/pt.json';
import ro from './locales/ro.json';
import sk from './locales/sk.json';
import sl from './locales/sl.json';
import es from './locales/es.json';
import sv from './locales/sv.json';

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

const locales = {
  bg,
  hr,
  cs,
  da,
  nl,
  en,
  et,
  fi,
  fr,
  de,
  el,
  hu,
  ga,
  it,
  lv,
  lt,
  mt,
  pl,
  pt,
  ro,
  sk,
  sl,
  es,
  sv,
};

const cache = Object.create(null);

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
  if (!cache[key]) {
    const data = locales[key] || en;
    cache[key] = key === 'en' ? en : mergeLocale(en, data);
  }
  return cache[key];
};

/** Locales are bundled, so warming does not fetch a new chunk. */
export const prefetchLocale = code => loadLocale(code);

export { en };

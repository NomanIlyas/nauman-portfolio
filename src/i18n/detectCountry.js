import { isLocale } from './loadLocale';

const EU_COUNTRIES = {
  AT: 'de',
  BE: 'nl',
  BG: 'bg',
  HR: 'hr',
  CY: 'el',
  CZ: 'cs',
  DK: 'da',
  EE: 'et',
  FI: 'fi',
  FR: 'fr',
  DE: 'de',
  GR: 'el',
  HU: 'hu',
  IE: 'en',
  IT: 'it',
  LV: 'lv',
  LT: 'lt',
  LU: 'fr',
  MT: 'mt',
  NL: 'nl',
  PL: 'pl',
  PT: 'pt',
  RO: 'ro',
  SK: 'sk',
  SI: 'sl',
  ES: 'es',
  SE: 'sv',
};

const TZ_TO_COUNTRY = {
  'Europe/Vienna': 'AT',
  'Europe/Brussels': 'BE',
  'Europe/Sofia': 'BG',
  'Europe/Zagreb': 'HR',
  'Asia/Nicosia': 'CY',
  'Europe/Nicosia': 'CY',
  'Europe/Prague': 'CZ',
  'Europe/Copenhagen': 'DK',
  'Europe/Tallinn': 'EE',
  'Europe/Helsinki': 'FI',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Busingen': 'DE',
  'Europe/Athens': 'GR',
  'Europe/Budapest': 'HU',
  'Europe/Dublin': 'IE',
  'Europe/Rome': 'IT',
  'Europe/Riga': 'LV',
  'Europe/Vilnius': 'LT',
  'Europe/Luxembourg': 'LU',
  'Europe/Malta': 'MT',
  'Europe/Amsterdam': 'NL',
  'Europe/Warsaw': 'PL',
  'Europe/Lisbon': 'PT',
  'Atlantic/Azores': 'PT',
  'Atlantic/Madeira': 'PT',
  'Europe/Bucharest': 'RO',
  'Europe/Bratislava': 'SK',
  'Europe/Ljubljana': 'SI',
  'Europe/Madrid': 'ES',
  'Atlantic/Canary': 'ES',
  'Africa/Ceuta': 'ES',
  'Europe/Stockholm': 'SE',
};

const regionFromNavigator = () => {
  try {
    if (typeof navigator === 'undefined') {
      return null;
    }
    const langs = navigator.languages || [navigator.language];
    for (let i = 0; i < langs.length; i += 1) {
      const tag = langs[i] || '';
      const parts = tag.replace('_', '-').split('-');
      if (parts.length >= 2) {
        const region = parts[parts.length - 1].toUpperCase();
        if (EU_COUNTRIES[region]) {
          return region;
        }
      }
    }
  } catch (e) {
    // ignore
  }
  return null;
};

const browserLang = () => {
  try {
    if (typeof navigator === 'undefined') {
      return null;
    }
    const langs = navigator.languages || [navigator.language];
    for (let i = 0; i < langs.length; i += 1) {
      const code = String(langs[i] || '')
        .replace('_', '-')
        .split('-')[0]
        .toLowerCase();
      if (isLocale(code)) {
        return code;
      }
    }
  } catch (e) {
    // ignore
  }
  return null;
};

const languageForCountry = country => {
  if (!country || !EU_COUNTRIES[country]) {
    return 'en';
  }
  if (country === 'IE') {
    return 'en';
  }
  if (country === 'BE') {
    const preferred = browserLang();
    if (preferred === 'fr' || preferred === 'de' || preferred === 'nl') {
      return preferred;
    }
    return 'nl';
  }
  if (country === 'LU') {
    const preferred = browserLang();
    if (preferred === 'fr' || preferred === 'de') {
      return preferred;
    }
    return 'fr';
  }
  if (country === 'FI') {
    const preferred = browserLang();
    if (preferred === 'sv') {
      return 'sv';
    }
    return 'fi';
  }
  return EU_COUNTRIES[country];
};

export const detectVisitorLanguage = () => {
  if (typeof window === 'undefined') {
    return 'en';
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const fromTz = TZ_TO_COUNTRY[tz];
    if (fromTz) {
      return languageForCountry(fromTz);
    }
    // Timezone is set but not an EU zone (or UTC/unknown) — visitor is
    // treated as outside the EU unless the browser region is an EU country
    // *and* the timezone looks unset/generic.
    if (tz && tz !== 'UTC' && tz.indexOf('Etc/') !== 0) {
      return 'en';
    }
  } catch (e) {
    // fall through
  }

  try {
    const region = regionFromNavigator();
    if (region) {
      return languageForCountry(region);
    }
  } catch (e) {
    // ignore
  }

  return 'en';
};

export { EU_COUNTRIES };

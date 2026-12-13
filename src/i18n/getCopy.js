import { en } from './loadLocale';

const walk = (obj, parts) => {
  let current = obj;
  for (let i = 0; i < parts.length; i += 1) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = current[parts[i]];
  }
  return current;
};

export const getCopy = (t, path, fallback) => {
  try {
    const parts = String(path).split('.');
    const fromT = walk(t, parts);
    if (fromT !== null && fromT !== undefined && fromT !== '') {
      return fromT;
    }
    if (fallback !== null && fallback !== undefined && fallback !== '') {
      return fallback;
    }
    const fromEn = walk(en, parts);
    return fromEn === null || fromEn === undefined ? '' : fromEn;
  } catch (err) {
    if (fallback !== null && fallback !== undefined) {
      return fallback;
    }
    return '';
  }
};

export default getCopy;

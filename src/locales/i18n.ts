import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationEN from './en.json';
import translationRU from './ru.json';

const resources = {
  en: {
    translation: translationEN,
  },
  ru: {
    translation: translationRU,
  },
};

export const resolveInitialLanguage = (): 'ru' | 'en' => {
  if (typeof window !== 'undefined') {
    const fromSearch = new URLSearchParams(window.location.search).get('lang');
    if (fromSearch === 'ru' || fromSearch === 'en') return fromSearch;
    const hashQuery = window.location.hash.split('?')[1];
    const fromHash = hashQuery ? new URLSearchParams(hashQuery).get('lang') : null;
    if (fromHash === 'ru' || fromHash === 'en') return fromHash;
  }
  const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('language') : null;
  return stored === 'ru' ? 'ru' : 'en';
};

const savedLanguage = resolveInitialLanguage();

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage,
    fallbackLng: 'en',
    debug: import.meta.env.DEV,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;


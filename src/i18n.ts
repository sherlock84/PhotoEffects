import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import effectsEN from './locales/en/effects.json';
import translationEN from './locales/en/translation.json';
import effectsVI from './locales/vi/effects.json';
import translationVI from './locales/vi/translation.json';

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    compatibilityJSON: 'v3',
    lng: 'en',
    fallbackLng: 'en',
    debug: __DEV__,
    interpolation: {
      escapeValue: false,
    },
    resources: {
      en: { effects: effectsEN, translation: translationEN },
      vi: { effects: effectsVI, translation: translationVI },
    },
  });
}

export default i18n;

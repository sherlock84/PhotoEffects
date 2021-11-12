import 'react-i18next';
import type en from './locales/en/translation.json';

declare module 'react-i18next' {
  interface CustomTypeOptions {
    resources: {
      effects: Record<string, string>;
      translation: typeof en;
    };
  }
}

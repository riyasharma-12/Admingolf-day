import i18next from 'i18next';
import Backend from 'i18next-fs-backend';
import path from 'path';

i18next.use(Backend).init({
  lng: process.env.DEFAULT_LOCALE || 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: ['common'],
  backend: {
    loadPath: path.join(__dirname, '../locales/{{lng}}/{{ns}}.json'),
  },
  interpolation: {
    escapeValue: false,
  },
  // Enable language detection from query parameter and headers
  detection: {
    order: ['querystring', 'header'],
    caches: [],
  },
  // Return key if translation is missing (will be handled by fallback in response.ts)
  returnNull: false,
  returnEmptyString: false,
  returnObjects: false,
  // Ensure proper fallback chain
  fallbackNS: 'common',
});

export default i18next;


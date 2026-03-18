import { Request, Response, NextFunction } from 'express';
import i18next from '@/utils/i18n';

// Extend Express Request to include language
declare global {
  namespace Express {
    interface Request {
      language?: string;
      t?: typeof i18next.t;
    }
  }
}

/**
 * Middleware to detect and set language from request headers
 * Supports Accept-Language header and ?lang query parameter
 */
export const detectLanguage = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Priority: query parameter > Accept-Language header > default locale
  const langFromQuery = req.query.lang as string;
  const acceptLanguage = req.headers['accept-language'];
  
  let language = process.env.DEFAULT_LOCALE || 'en';

  if (langFromQuery) {
    // Validate query parameter language
    const supportedLanguages = ['en', 'es', 'fr', 'de', 'it', 'pt', 'zh', 'ja', 'ko', 'ar', 'hi'];
    language = supportedLanguages.includes(langFromQuery.toLowerCase()) 
      ? langFromQuery.toLowerCase() 
      : language;
  } else if (acceptLanguage) {
    // Parse Accept-Language header (e.g., "en-US,en;q=0.9,fr;q=0.8")
    const languages = acceptLanguage
      .split(',')
      .map(lang => {
        const [code, q = 'q=1'] = lang.trim().split(';');
        const quality = parseFloat(q.replace('q=', ''));
        return { code: code.split('-')[0].toLowerCase(), quality };
      })
      .sort((a, b) => b.quality - a.quality);

    // Find first supported language
    const supportedLanguages = ['en', 'es', 'fr', 'de', 'it', 'pt', 'zh', 'ja', 'ko', 'ar', 'hi'];
    const matchedLang = languages.find(lang => supportedLanguages.includes(lang.code));
    if (matchedLang) {
      language = matchedLang.code;
    }
  }

  // Set language in request and change i18next language
  req.language = language;
  i18next.changeLanguage(language);

  // Add translation function to request
  req.t = i18next.t.bind(i18next);

  next();
};


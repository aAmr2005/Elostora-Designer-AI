import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

type Language = 'en' | 'ar';
type Translations = Record<string, any>;

const rtlLanguages: Language[] = ['ar'];

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => any; // Return 'any' to support arrays and strings
  dir: 'ltr' | 'rtl';
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Returns 'any' to support strings, arrays, etc. from JSON
const getNestedTranslation = (obj: Translations, key:string): any => {
  return key.split('.').reduce((o, i) => (o ? o[i] : undefined), obj) || key;
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('language');
      if (savedLang && ['en', 'ar'].includes(savedLang)) {
        return savedLang as Language;
      }
      const browserLang = navigator.language.split('-')[0];
      return browserLang === 'ar' ? 'ar' : 'en';
    }
    return 'en';
  });
  
  const [allTranslations, setAllTranslations] = useState<{ en: Translations; ar: Translations } | null>(null);

  const dir = rtlLanguages.includes(language) ? 'rtl' : 'ltr';

  useEffect(() => {
    const fetchTranslations = async () => {
      try {
        const [enResponse, arResponse] = await Promise.all([
          fetch('/i18n/locales/en.json'),
          fetch('/i18n/locales/ar.json')
        ]);

        if (!enResponse.ok || !arResponse.ok) {
          throw new Error('Failed to fetch translation files');
        }

        const [enData, arData] = await Promise.all([
          enResponse.json(),
          arResponse.json()
        ]);

        setAllTranslations({ en: enData, ar: arData });
      } catch (error) {
        console.error("Could not load translation files:", error);
        setAllTranslations({ en: {}, ar: {} }); // Set empty to prevent crashes
      }
    };

    fetchTranslations();
  }, []); // Run only once on mount

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    localStorage.setItem('language', language);
  }, [language, dir]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = useCallback((key: string): any => {
    const translationsForCurrentLang = allTranslations ? allTranslations[language] : {};
    return getNestedTranslation(translationsForCurrentLang, key);
  }, [language, allTranslations]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, dir }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

import React from 'react';
import { SparklesIcon } from './Icons';
import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../contexts/LanguageContext';

const Header: React.FC = () => {
  const { t } = useLanguage();

  return (
    <header className="text-center w-full relative">
      <div className="flex items-center justify-center gap-4">
        <SparklesIcon className="w-10 h-10 text-brand-purple" />
        <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
          {t('header.title')}
        </h1>
      </div>
      <p className="mt-4 text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
        {t('header.subtitle')}
      </p>
      <div className="absolute top-0 end-0 flex items-center gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
};

export default Header;
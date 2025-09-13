import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { SunIcon, MoonIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full bg-gray-200 dark:bg-brand-gray-light text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-brand-gray-lighter transition-colors focus:outline-none focus:ring-2 focus:ring-brand-purple"
      aria-label={t(theme === 'light' ? 'themeToggle.switchToDark' : 'themeToggle.switchToLight')}
    >
      {theme === 'light' ? (
        <MoonIcon className="w-6 h-6" />
      ) : (
        <SunIcon className="w-6 h-6" />
      )}
    </button>
  );
};

export default ThemeToggle;
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const Footer: React.FC = () => {
  const { t } = useLanguage();
  return (
    <footer className="w-full max-w-4xl mx-auto text-center py-6 text-gray-500 dark:text-gray-400 text-sm">
      <p>{t('footer.createdBy')}</p>
      <p className="mt-1">{t('footer.aiNotice')}</p>
    </footer>
  );
};

export default Footer;
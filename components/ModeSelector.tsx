
import React from 'react';
import type { Mode } from '../types';
import { GenerateIcon, EditIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface ModeSelectorProps {
  currentMode: Mode;
  setMode: (mode: Mode) => void;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ currentMode, setMode }) => {
  const { t } = useLanguage();
  const baseClasses = "flex-1 text-center py-3 px-4 rounded-lg transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-purple-light focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-brand-gray-light flex items-center justify-center gap-2 font-semibold";
  const activeClasses = "bg-brand-purple text-white shadow-lg";
  const inactiveClasses = "bg-gray-200 dark:bg-brand-gray-lighter hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300";

  return (
    <div className="flex bg-gray-100 dark:bg-brand-gray-light p-1 rounded-xl w-full max-w-sm mx-auto">
      <button
        onClick={() => setMode('generate')}
        className={`${baseClasses} ${currentMode === 'generate' ? activeClasses : inactiveClasses}`}
        aria-pressed={currentMode === 'generate'}
      >
        <GenerateIcon className="w-5 h-5" />
        {t('modeSelector.generate')}
      </button>
      <button
        onClick={() => setMode('edit')}
        className={`${baseClasses} ${currentMode === 'edit' ? activeClasses : inactiveClasses}`}
        aria-pressed={currentMode === 'edit'}
      >
        <EditIcon className="w-5 h-5" />
        {t('modeSelector.edit')}
      </button>
    </div>
  );
};

export default ModeSelector;
import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import Spinner from './Spinner';
import { GenerateIcon, DownloadIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslatedErrorMessage } from '../utils/errorUtils';

const ImageGenerator: React.FC = () => {
  const { t } = useLanguage();
  const promptSuggestions: string[] = t('imageGenerator.suggestions');

  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError(t('imageGenerator.errorPrompt'));
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const imageUrl = await generateImage(prompt);
      setGeneratedImage(imageUrl);
    } catch (e: unknown) {
      setError(getTranslatedErrorMessage(e, t));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    const filename = prompt.trim().toLowerCase().replace(/[\s_]+/g, '-').slice(0, 50) || 'elostora-ai-generated-image';
    link.download = `${filename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setPrompt(suggestion);
    setShowSuggestions(false);
  };

  return (
    <div className="flex flex-col gap-6 items-center">
      <div className="w-full max-w-lg">
        <label htmlFor="prompt-generate" className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
          {t('imageGenerator.promptLabel')}
        </label>
        <div className="relative">
          <textarea
            id="prompt-generate"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => {
              // Delay hiding so that suggestion clicks can register
              setTimeout(() => setShowSuggestions(false), 150);
            }}
            placeholder={t('imageGenerator.promptPlaceholder')}
            className="w-full p-3 pe-12 bg-gray-100 dark:bg-brand-gray border border-gray-300 dark:border-brand-gray-lighter rounded-lg focus:ring-2 focus:ring-brand-purple-light focus:border-brand-purple-light transition-colors text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            rows={3}
          />
          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-2 z-10 bg-white dark:bg-brand-gray-light border border-gray-200 dark:border-brand-gray-lighter rounded-lg shadow-xl p-3">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 px-1">{t('imageGenerator.inspiration')}</p>
              <div className="flex flex-wrap gap-2">
                {promptSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="text-xs px-3 py-1 bg-gray-100 dark:bg-brand-gray-lighter hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-full transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <button
        onClick={handleGenerate}
        disabled={isLoading}
        className="flex items-center justify-center gap-2 bg-brand-purple hover:bg-brand-purple-light disabled:bg-gray-400 dark:disabled:bg-gray-500 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:scale-100"
      >
        {isLoading ? <Spinner /> : <GenerateIcon className="w-5 h-5" />}
        {isLoading ? t('imageGenerator.generatingButton') : t('imageGenerator.generateButton')}
      </button>

      {error && <p className="text-red-500 dark:text-red-400 mt-4 bg-red-100 dark:bg-red-900/50 px-4 py-2 rounded-md">{error}</p>}
      
      <div className="w-full max-w-lg aspect-square mt-4 bg-gray-100 dark:bg-brand-gray rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-brand-gray-lighter overflow-hidden">
        {isLoading && (
            <div className="text-center text-gray-500 dark:text-gray-400">
                <Spinner size="lg" />
                <p className="mt-2">{t('imageGenerator.loadingMessage')}</p>
            </div>
        )}
        {generatedImage && !isLoading && (
          <img src={generatedImage} alt="Generated" className="object-cover w-full h-full" />
        )}
        {!generatedImage && !isLoading && (
          <div className="text-center text-gray-400 dark:text-gray-500">
            <p>{t('imageGenerator.resultPlaceholder')}</p>
          </div>
        )}
      </div>

      {generatedImage && !isLoading && (
        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 mt-4 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105"
          aria-label={t('imageGenerator.downloadAriaLabel')}
        >
          <DownloadIcon className="w-5 h-5" />
          {t('imageGenerator.downloadButton')}
        </button>
      )}
    </div>
  );
};

export default ImageGenerator;
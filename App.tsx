
import React, { useState } from 'react';
import type { Mode } from './types';
import Header from './components/Header';
import ModeSelector from './components/ModeSelector';
import ImageGenerator from './components/ImageGenerator';
import ImageEditor from './components/ImageEditor';
import Footer from './components/Footer';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';

const App: React.FC = () => {
  const [mode, setMode] = useState<Mode>('generate');

  return (
    <ThemeProvider>
      <LanguageProvider>
        <div className="min-h-screen dark:bg-gradient-to-br from-brand-gray via-gray-900 to-black flex flex-col items-center justify-between font-sans p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-4xl mx-auto flex flex-col items-center">
            <Header />
            <main className="w-full bg-white dark:bg-brand-gray-light/50 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 mt-8 border border-gray-200 dark:border-brand-gray-lighter">
              <ModeSelector currentMode={mode} setMode={setMode} />
              <div className="mt-8">
                {mode === 'generate' ? <ImageGenerator /> : <ImageEditor />}
              </div>
            </main>
          </div>
          <Footer />
        </div>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
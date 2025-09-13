import React, { useState, useRef } from 'react';
import { editImage } from '../services/geminiService';
import Spinner from './Spinner';
import { EditIcon, UploadIcon, DownloadIcon, ResetIcon } from './Icons';
import { useLanguage } from '../contexts/LanguageContext';
import { getTranslatedErrorMessage } from '../utils/errorUtils';

interface SourceImage {
    file: File;
    base64: string;
}

type ExportFormat = 'png' | 'jpeg' | 'webp';

const ImageEditor: React.FC = () => {
    const { t } = useLanguage();
    const [prompt, setPrompt] = useState('');
    const [sourceImage, setSourceImage] = useState<SourceImage | null>(null);
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [editedText, setEditedText] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [brightness, setBrightness] = useState(100);
    const [contrast, setContrast] = useState(100);
    const [exportFormat, setExportFormat] = useState<ExportFormat>('png');

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSourceImage({
                    file,
                    base64: reader.result as string,
                });
                setEditedImage(null);
                setEditedText(null);
                handleResetAdjustments();
            };
            reader.readAsDataURL(file);
        }
    };

    const applyFiltersAndGetBase64 = (
        imageSrc: string,
        mimeType: string,
        brightnessValue: number,
        contrastValue: number
    ): Promise<string> => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return reject(new Error('Could not get canvas context'));
                }
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.filter = `brightness(${brightnessValue}%) contrast(${contrastValue}%)`;
                ctx.drawImage(img, 0, 0);
                resolve(canvas.toDataURL(mimeType));
            };
            img.onerror = (err) => {
                reject(err);
            };
            img.src = imageSrc;
        });
    };

    const handleEdit = async () => {
        if (!sourceImage) {
            setError(t('imageEditor.errorUpload'));
            return;
        }
        if (!prompt.trim()) {
            setError(t('imageEditor.errorPrompt'));
            return;
        }

        setIsLoading(true);
        setError(null);
        setEditedImage(null);
        setEditedText(null);

        try {
            const needsAdjustment = brightness !== 100 || contrast !== 100;
            let finalBase64 = sourceImage.base64;

            if (needsAdjustment) {
                finalBase64 = await applyFiltersAndGetBase64(
                    sourceImage.base64,
                    sourceImage.file.type,
                    brightness,
                    contrast
                );
            }
            
            const base64Data = finalBase64.split(',')[1];
            const result = await editImage(base64Data, sourceImage.file.type, prompt);
            setEditedImage(result.image);
            setEditedText(result.text);
        } catch (e: unknown) {
            setError(getTranslatedErrorMessage(e, t));
        } finally {
            setIsLoading(false);
        }
    };
    
    const triggerFileSelect = () => fileInputRef.current?.click();

    const handleDownload = () => {
        if (!editedImage) return;

        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                setError(t('imageEditor.errorDownloadProcess'));
                return;
            }

            // Fill background with white for JPG export to avoid black background
            if (exportFormat === 'jpeg') {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            ctx.drawImage(img, 0, 0);
            
            const mimeType = `image/${exportFormat}`;
            const dataUrl = canvas.toDataURL(mimeType, 0.9); // 0.9 quality for lossy formats

            const link = document.createElement('a');
            link.href = dataUrl;
            const filename = prompt.trim().toLowerCase().replace(/[\s_]+/g, '-').slice(0, 50) || 'elostora-ai-edited-image';
            link.download = `${filename}.${exportFormat === 'jpeg' ? 'jpg' : exportFormat}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };
        img.onerror = () => {
            setError(t('imageEditor.errorDownloadLoad'));
        }
        img.src = editedImage;
    };

    const handleResetAdjustments = () => {
        setBrightness(100);
        setContrast(100);
    };

    const displayFormat = exportFormat === 'jpeg' ? 'JPG' : exportFormat.toUpperCase();

    return (
        <div className="flex flex-col gap-6 items-center">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                <div className="flex flex-col items-center">
                    <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-4">{t('imageEditor.uploadTitle')}</h3>
                    <div 
                      onClick={triggerFileSelect}
                      className="w-full aspect-square bg-gray-100 dark:bg-brand-gray rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-brand-gray-lighter overflow-hidden cursor-pointer hover:border-brand-purple transition-colors"
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/png, image/jpeg, image/webp"
                            className="hidden"
                            aria-label="Upload Image"
                        />
                        {sourceImage ? (
                            <img 
                                src={sourceImage.base64} 
                                alt="Source" 
                                className="object-cover w-full h-full"
                                style={{ filter: `brightness(${brightness}%) contrast(${contrast}%)` }}
                            />
                        ) : (
                            <div className="text-center text-gray-400 dark:text-gray-500 flex flex-col items-center gap-2">
                                <UploadIcon className="w-10 h-10"/>
                                <p>{t('imageEditor.uploadPlaceholder')}</p>
                                <p className="text-xs">{t('imageEditor.uploadFormats')}</p>
                            </div>
                        )}
                    </div>
                    {sourceImage && (
                        <div className="w-full mt-4 p-4 bg-gray-100 dark:bg-brand-gray rounded-lg space-y-3 border border-gray-200 dark:border-brand-gray-lighter">
                            <div className="flex flex-col">
                                <label htmlFor="brightness" className="text-sm font-medium text-gray-600 dark:text-gray-300">{t('imageEditor.brightness')}: {brightness}%</label>
                                <input id="brightness" type="range" min="0" max="200" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-brand-purple" />
                            </div>
                            <div className="flex flex-col">
                                <label htmlFor="contrast" className="text-sm font-medium text-gray-600 dark:text-gray-300">{t('imageEditor.contrast')}: {contrast}%</label>
                                <input id="contrast" type="range" min="0" max="200" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700 accent-brand-purple" />
                            </div>
                            <button onClick={handleResetAdjustments} className="flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:text-brand-purple dark:hover:text-brand-purple-light transition-colors w-full py-1 rounded-md bg-gray-200 dark:bg-brand-gray-lighter hover:bg-gray-300 dark:hover:bg-gray-600">
                                <ResetIcon className="w-4 h-4" />
                                {t('imageEditor.resetAdjustments')}
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex flex-col items-center">
                    <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-4">{t('imageEditor.resultTitle')}</h3>
                    <div className="w-full aspect-square bg-gray-100 dark:bg-brand-gray rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-brand-gray-lighter overflow-hidden">
                        {isLoading && (
                            <div className="text-center text-gray-500 dark:text-gray-400">
                                <Spinner size="lg" />
                                <p className="mt-2">{t('imageEditor.loadingMessage')}</p>
                            </div>
                        )}
                        {editedImage && !isLoading && (
                          <img src={editedImage} alt="Edited" className="object-cover w-full h-full" />
                        )}
                         {!editedImage && !isLoading && !editedText &&(
                          <div className="text-center text-gray-400 dark:text-gray-500">
                              <p>{t('imageEditor.resultPlaceholder')}</p>
                          </div>
                        )}
                        {editedText && !editedImage && !isLoading && (
                           <p className="p-4 text-center text-gray-600 dark:text-gray-300">{editedText}</p>
                        )}
                    </div>
                    {editedImage && !isLoading && (
                        <div className="mt-4 w-full flex flex-col sm:flex-row items-center gap-4">
                            <div className="flex-grow w-full sm:w-auto">
                                <label htmlFor="format-select" className="sr-only">{t('imageEditor.exportFormatLabel')}</label>
                                <select
                                    id="format-select"
                                    value={exportFormat}
                                    onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
                                    className="w-full p-3 bg-gray-100 dark:bg-brand-gray border border-gray-300 dark:border-brand-gray-lighter rounded-lg focus:ring-2 focus:ring-brand-purple-light focus:border-brand-purple-light transition-colors text-gray-800 dark:text-gray-100 h-[50px]"
                                >
                                    <option value="png">PNG</option>
                                    <option value="jpeg">JPG</option>
                                    <option value="webp">WEBP</option>
                                </select>
                            </div>
                            <button
                                onClick={handleDownload}
                                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 w-full sm:w-auto flex-shrink-0"
                                aria-label={`${t('imageEditor.downloadAriaLabel')} as ${displayFormat}`}
                            >
                                <DownloadIcon className="w-5 h-5" />
                                {`${t('imageEditor.downloadButton')} ${displayFormat}`}
                            </button>
                        </div>
                    )}
                </div>
            </div>
             {editedText && editedImage && !isLoading && (
                <p className="mt-2 text-center text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-brand-gray-lighter p-3 rounded-lg w-full">{editedText}</p>
            )}

            <div className="w-full max-w-lg mt-4">
                <label htmlFor="prompt-edit" className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
                    {t('imageEditor.promptTitle')}
                </label>
                <textarea
                    id="prompt-edit"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={t('imageEditor.promptPlaceholder')}
                    className="w-full p-3 bg-gray-100 dark:bg-brand-gray border border-gray-300 dark:border-brand-gray-lighter rounded-lg focus:ring-2 focus:ring-brand-purple-light focus:border-brand-purple-light transition-colors text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                    rows={3}
                />
            </div>
            <button
                onClick={handleEdit}
                disabled={isLoading || !sourceImage}
                className="flex items-center justify-center gap-2 bg-brand-purple hover:bg-brand-purple-light disabled:bg-gray-400 dark:disabled:bg-gray-500 text-white font-bold py-3 px-6 rounded-lg transition-transform transform hover:scale-105 disabled:scale-100"
            >
                {isLoading ? <Spinner /> : <EditIcon className="w-5 h-5" />}
                {isLoading ? t('imageEditor.applyingButton') : t('imageEditor.applyButton')}
            </button>
            {error && <p className="text-red-500 dark:text-red-400 mt-4 bg-red-100 dark:bg-red-900/50 px-4 py-2 rounded-md">{error}</p>}
        </div>
    );
};

export default ImageEditor;
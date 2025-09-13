// A type for the specific error messages we expect from geminiService
type GeminiErrorKey = 'API_KEY_INVALID' | 'QUOTA_EXCEEDED' | 'PROMPT_BLOCKED' | 'NO_IMAGE_GENERATED' | 'NO_CONTENT_RETURNED' | 'UNKNOWN_ERROR';

/**
 * Maps an error from the geminiService to its corresponding translated message key.
 * @param error The error object caught.
 * @param t The translation function from the LanguageContext.
 * @returns A translated, user-friendly error message.
 */
export const getTranslatedErrorMessage = (error: unknown, t: (key: string) => string): string => {
    let messageKey = 'common.error'; // Default fallback

    if (error instanceof Error) {
        const errorMessage = error.message as GeminiErrorKey;
        switch (errorMessage) {
            case 'API_KEY_INVALID':
                messageKey = 'common.errorApiKey';
                break;
            case 'QUOTA_EXCEEDED':
                messageKey = 'common.errorQuota';
                break;
            case 'PROMPT_BLOCKED':
                messageKey = 'common.errorSafety';
                break;
            case 'NO_IMAGE_GENERATED':
                messageKey = 'common.errorNoImage';
                break;
            case 'NO_CONTENT_RETURNED':
                messageKey = 'common.errorNoContent';
                break;
            // 'UNKNOWN_ERROR' and any other unhandled errors will fall through to the default
            default:
                messageKey = 'common.error';
                break;
        }
    }
    
    return t(messageKey);
};

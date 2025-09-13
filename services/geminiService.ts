import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { GENERATE_MODEL, EDIT_MODEL } from '../constants';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const handleAndThrowError = (error: unknown) => {
    console.error("Gemini Service Error:", error);
    if (error instanceof Error) {
        const errorMessage = (error as any).message || '';

        // Prioritize specific error messages from the API response
        if (errorMessage.includes('API_KEY_INVALID')) {
          throw new Error('API_KEY_INVALID');
        }
        if (errorMessage.includes('429')) { // Quota errors often return 429
          throw new Error('QUOTA_EXCEEDED');
        }
        if (errorMessage.includes('prompt was blocked') || errorMessage.includes('SAFETY')) {
          throw new Error('PROMPT_BLOCKED');
        }
        // Check for our custom application errors
        if (errorMessage.includes('No image was generated')) {
            throw new Error('NO_IMAGE_GENERATED');
        }
        if (errorMessage.includes('did not return any image or text content')) {
            throw new Error('NO_CONTENT_RETURNED');
        }
        // For other errors, we can throw a generic code
        throw new Error('UNKNOWN_ERROR');
    }
    // Final fallback
    throw new Error('UNKNOWN_ERROR');
};


export const generateImage = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
      model: GENERATE_MODEL,
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '1:1',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      return `data:image/png;base64,${base64ImageBytes}`;
    }
    throw new Error("No image was generated.");
  } catch (error) {
    handleAndThrowError(error);
  }
};

export const editImage = async (
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<{ image: string | null; text: string | null }> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: EDIT_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    let editedImage: string | null = null;
    let editedText: string | null = null;

    if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64ImageBytes: string = part.inlineData.data;
                editedImage = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
            } else if (part.text) {
                editedText = part.text;
            }
        }
    }

    if (!editedImage && !editedText) {
        throw new Error("The model did not return any image or text content.");
    }
    
    return { image: editedImage, text: editedText };

  } catch (error) {
    handleAndThrowError(error);
  }
};
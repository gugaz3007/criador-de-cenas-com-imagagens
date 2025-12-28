
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ReferenceImage, AspectRatio } from "../types";

export const generateStoryPlot = async (
  prompt: string,
  numScenes: number,
  images: ReferenceImage[]
): Promise<string[]> => {
  // Use API key directly from environment as required
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const imageParts = images.map(img => ({
    inlineData: {
      data: img.data.split(',')[1],
      mimeType: img.mimeType
    }
  }));

  const systemPrompt = `You are a professional storyboard artist and creative writer. 
  Given a story idea and some reference images (characters/scenery), create a sequence of exactly ${numScenes} scene descriptions.
  Each description should be vivid and detailed enough to generate a high-quality image.
  Return the response as a JSON array of strings.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        ...imageParts,
        { text: `Story Idea: ${prompt}. Generate exactly ${numScenes} scene descriptions in a JSON array.` }
      ]
    },
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse plot", e);
    return [];
  }
};

export const generateSceneImage = async (
  sceneDescription: string,
  aspectRatio: AspectRatio,
  referenceImages: ReferenceImage[]
): Promise<string | undefined> => {
  // Use API key directly from environment as required
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const imageParts = referenceImages.map(img => ({
    inlineData: {
      data: img.data.split(',')[1],
      mimeType: img.mimeType
    }
  }));

  const promptText = `Generate a cinematic visual for this story scene: "${sceneDescription}". 
  Crucial: Maintain consistent style and appearance of the characters/environment shown in the provided reference images.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        ...imageParts,
        { text: promptText }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio as any
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  return undefined;
};

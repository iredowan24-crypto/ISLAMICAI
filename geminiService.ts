
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_PROMPT } from "./constants";
import { Message } from "./types";

export const getGeminiResponse = async (
  apiKey: string,
  userMessage: string,
  history: Message[],
  language: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey });
  
  // Format history for Gemini
  const contents = [
    ...history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    })),
    {
      role: 'user',
      parts: [{ text: `Respond in ${language}: ${userMessage}` }]
    }
  ];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: contents as any, // Simple casting for simplicity in prompt handling
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
        topP: 0.95,
        topK: 64,
      }
    });

    return response.text || "I apologize, but I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

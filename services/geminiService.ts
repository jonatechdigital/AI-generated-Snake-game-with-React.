
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAICommentary = async (event: 'start' | 'gameover' | 'milestone', score: number): Promise<string> => {
  try {
    const prompt = `You are a cryptic, retro-futuristic machine intelligence oversight protocol.
    Current data score: ${score}.
    Internal event: ${event}.
    Output a very short (max 12 words) message using technical jargon, machine error codes, or cryptic cyberpunk phrases.
    Format example: "PROTOCOL_LOADED. COMMENCE_DATA_HARVEST." or "SEGMENTATION_FAULT. SYSTEM_HALTED."
    Maintain a cold, digital, and jarring tone. Use underscores instead of spaces sometimes.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        maxOutputTokens: 50,
        temperature: 0.7,
      }
    });

    return response.text?.trim() || "CORE_CONNECTED.";
  } catch (error) {
    console.error("Gemini Commentary Error:", error);
    return "UNKNOWN_SIGNAL_DETECTED.";
  }
};

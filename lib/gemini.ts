
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getSetupGuidance(field: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    return "Gemini API key not configured. Please provide guidance manually.";
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: `Explain what the infrastructure field "${field}" is for in a multi-tenant SaaS application. Keep it brief (1-2 sentences).`,
    });
    return response.text || "No guidance available.";
  } catch (error) {
    console.error("Gemini error:", error);
    return "Failed to fetch guidance from AI.";
  }
}

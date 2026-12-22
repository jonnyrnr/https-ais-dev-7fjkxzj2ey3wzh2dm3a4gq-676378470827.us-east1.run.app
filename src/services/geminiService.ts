import { GoogleGenAI, Type } from "@google/genai";

// Lazily create the Gemini client so the app still loads (and shows a clear
// message) when no API key is configured, instead of crashing on import.
let _ai: GoogleGenAI | null = null;
const getAI = (): GoogleGenAI => {
  if (!_ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('Gemini API key missing: add GEMINI_API_KEY to .env.local and restart the dev server.');
    }
    _ai = new GoogleGenAI({ apiKey });
  }
  return _ai;
};

export interface RitualResponse {
  id: string;
  title: string;
  incantation: string;
  steps: string[];
  correspondences: {
    candles: string[];
    herbs: string[];
    crystals: string[];
  };
  psychicInsight: string;
  scientificInterpretation: {
    summary: string;
    correspondencesTheory: string;
    stepsTheory: string;
  };
  timestamp: number;
}

export async function generateMantra(intent: string): Promise<string> {
  const prompt = `Generate a single, powerful meditational mantra (max 10 words) based on this intent: ${intent}.
  The mantra should be poetic, rhythmic, and suitable for deep breathing exercises. Do not mention magic or artificial intelligence.`;

  const response = await getAI().models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt
  });

  return response.text?.replace(/"/g, '').trim() || "I am the stillness within the storm.";
}

export async function generatePsychicReading(intent: string, moonPhase: string): Promise<string> {
  const prompt = `As a high-priestess advisor, provide a short, mystical psychic reading (max 3 sentences) based on the user's intent and current moon phase. 
  Do not use the word AI or refer to yourself as artificial.
  Intent: ${intent}
  Moon Phase: ${moonPhase}
  
  The tone should be ethereal, enigmatic, and deeply insightful.`;

  const response = await getAI().models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt
  });

  return response.text?.trim() || "The veil remains thick; the vision is obscured.";
}

export async function generateRitual(intent: string, moonPhase: string, sabbat: string): Promise<RitualResponse> {
  const prompt = `As an expert Wiccan practitioner and Psychic Oracle, generate a detailed ritual. 
  Do not use the word AI or refer to yourself as artificial.
  Intent: ${intent}
  Current Moon Phase: ${moonPhase}
  Nearest Sabbat: ${sabbat}
  
  Provide a mystical yet grounded ritual. Include a poetic incantation, clear steps, and correspondences. 
  Also provide a "Scientific Interpretation" that translates the mystical elements into psychological or neuro-scientific logic (e.g., semantic priming, rhythmic entrainment, tactile anchors, limbic system stimulation). 
  Provide a brief "Psychic Insight" regarding the alignment of these energies.`;

  const response = await getAI().models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          incantation: { type: Type.STRING },
          steps: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          correspondences: {
            type: Type.OBJECT,
            properties: {
              candles: { type: Type.ARRAY, items: { type: Type.STRING } },
              herbs: { type: Type.ARRAY, items: { type: Type.STRING } },
              crystals: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          psychicInsight: { type: Type.STRING },
          scientificInterpretation: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              correspondencesTheory: { type: Type.STRING },
              stepsTheory: { type: Type.STRING }
            },
            required: ["summary", "correspondencesTheory", "stepsTheory"]
          }
        },
        required: ["title", "incantation", "steps", "correspondences", "psychicInsight", "scientificInterpretation"]
      }
    }
  });

  const parsed = JSON.parse(response.text || "{}");
  return {
    ...parsed,
    id: crypto.randomUUID(),
    timestamp: Date.now()
  };
}

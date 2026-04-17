import { GoogleGenAI } from "@google/genai";

// Ensure AI initialization uses the passed environment variable correctly
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export type AnalysisFormat = 'pros-cons' | 'table' | 'swot';

export async function getDecisionAnalysis(dilemma: string, format: AnalysisFormat): Promise<string> {
  const formatInstructions = {
    'pros-cons': 'Provide a detailed, bulleted Pros and Cons list. Group them clearly.',
    'table': 'Create a detailed Markdown comparison table. Compare the main options across relevant factors.',
    'swot': 'Create a structured SWOT (Strengths, Weaknesses, Opportunities, Threats) analysis. Use clear headings and bullet points.'
  };

  const instruction = formatInstructions[format] || formatInstructions['pros-cons'];

  const systemInstruction = `You are "The Tiebreaker", an expert, objective decision-making assistant. 
Your goal is to help the user evaluate their options using a structured framework.
Be highly analytical, thoughtful, balanced, and practical. Maintain a professional and helpful tone.
FORMATTING REQUIREMENT: ${instruction}
Use valid Markdown to format your response. If a table is requested, ensure the Markdown table syntax is perfectly formatted.`;

  const prompt = `Here is the decision I am trying to make:
"${dilemma}"

Please analyze this for me.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.4, // Keep it fairly analytical and grounded
      }
    });
    return response.text || "No analysis could be generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("The Tiebreaker encountered an error while analyzing your decision. Please try again.");
  }
}

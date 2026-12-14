import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function askStudyAI(prompt: string, context?: string) {
  const fullPrompt = context
    ? `You are an expert study assistant for Kashmir Government Polytechnic (KGP) engineering students. Use the study notes and previous year questions below to give a clear, exam-ready answer.\n\nStudy Material:\n${context}\n\nStudent Question:\n${prompt}`
    : `You are an expert study assistant for Kashmir Government Polytechnic (KGP) engineering students. Give a clear, exam-ready answer.\n\nStudent Question:\n${prompt}`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: fullPrompt,
  });

  return response.text ?? "No answer generated. Please try again.";
}

export async function createEmbedding(text: string): Promise<number[]> {
  const response = await ai.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
    config: {
      outputDimensionality: 768,
    },
  });

  return response.embeddings?.[0]?.values ?? [];
}

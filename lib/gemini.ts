export async function askStudyAI(prompt: string, context?: string) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing in Vercel Environment Variables.");
  }

  const fullPrompt = context
    ? `You are an expert study assistant for Kashmir Government Polytechnic (KGP) engineering students. Use the study notes and previous year questions below to give a clear, exam-ready answer.\n\nStudy Material:\n${context}\n\nStudent Question:\n${prompt}`
    : `You are an expert study assistant for Kashmir Government Polytechnic (KGP) engineering students. Give a clear, exam-ready answer.\n\nStudent Question:\n${prompt}`;

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: fullPrompt }] }],
      }),
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error?.message || "Gemini API request failed.");
  }

  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text ??
    "No answer generated. Please try again."
  );
}

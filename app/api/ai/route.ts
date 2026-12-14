import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { askStudyAI } from "../../../lib/gemini";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const question =
      typeof body?.question === "string" ? body.question.trim() : "";
    const subject =
      typeof body?.subject === "string" ? body.subject.trim() : "";

    if (!question) {
      return NextResponse.json(
        { error: "Please enter a question or topic." },
        { status: 400 }
      );
    }

    let context = "";

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseKey =
        process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

      if (supabaseUrl && supabaseKey) {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const searchTerm =
          subject || question.split(/\s+/).slice(0, 3).join(" ");

        const { data: docs } = await supabase
          .from("resources")
          .select("title, subject, description, category")
          .ilike("title", `%${searchTerm}%`)
          .limit(5);

        if (docs && docs.length > 0) {
          context = docs
            .map(
              (d) =>
                `- ${d.title} (${d.subject || "General"}, ${d.category || "Notes"}): ${d.description || ""}`
            )
            .join("\n");
        }
      }
    } catch {
      // Continues smoothly with Gemini even if no matching notes are found yet
    }

    const fullQuestion = subject
      ? `Subject: ${subject}\nQuestion: ${question}`
      : question;

    const answer = await askStudyAI(fullQuestion, context || undefined);

    return NextResponse.json({ answer });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Something went wrong with the AI.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

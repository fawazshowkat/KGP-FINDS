"use client";

import { useState } from "react";
import Link from "next/link";

const QUICK_TOPICS = [
  "Data Structures",
  "C Programming",
  "Digital Electronics",
  "Computer Networks",
  "Operating Systems",
];

const STARTER_PROMPTS = [
  "Explain stack vs queue with a simple C example for a 5-mark exam question.",
  "Give me 5 most important PYQ topics for Operating Systems.",
  "Explain OSI model layers in easy points to remember.",
];

export default function AIStudyPage() {
  const [subject, setSubject] = useState<string>("");
  const [question, setQuestion] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || loading) return;

    setLoading(true);
    setError("");
    setAnswer("");
    setCopied(false);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim(),
          question: question.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Could not get an answer right now.");
      }

      setAnswer(data.answer || "");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!answer) return;
    await navigator.clipboard.writeText(answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="min-h-screen bg-[#0c2419] text-[#f4f1ea] px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-sm text-[#b8d4c3] hover:text-white transition"
          >
            ← Back to KGP FINDS
          </Link>
          <span className="text-xs font-medium px-3 py-1 rounded-full bg-[#163d2b] text-[#b5d970] border border-[#265c42]">
            KGP AI Study Engine
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Ask KGP Study AI
          </h1>
          <p className="text-sm text-[#b8d4c3]">
            Solve previous year questions, summarize notes, and get exam-ready
            explanations tailored for KGP diploma subjects.
          </p>
        </div>

        <form
          onSubmit={handleAsk}
          className="bg-[#113122] border border-[#23543d] rounded-2xl p-5 space-y-4 shadow-lg"
        >
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9ec2ae]">
              Subject (Optional)
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Data Structures, Computer Networks..."
              className="w-full rounded-xl bg-[#0c2419] border border-[#275c43] px-3.5 py-2.5 text-sm text-white placeholder-[#6d9480] focus:outline-none focus:border-[#b5d970]"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSubject(topic)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition ${
                    subject === topic
                      ? "bg-[#b5d970] text-[#0c2419] border-[#b5d970] font-medium"
                      : "bg-[#0c2419] text-[#b8d4c3] border-[#23543d] hover:border-[#b5d970]"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9ec2ae]">
              Your Question or PYQ
            </label>
            <textarea
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Paste a previous year question or ask any topic..."
              className="w-full rounded-xl bg-[#0c2419] border border-[#275c43] px-3.5 py-3 text-sm text-white placeholder-[#6d9480] focus:outline-none focus:border-[#b5d970]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs text-[#8eb39e]">Try an example:</p>
            <div className="flex flex-col gap-1.5">
              {STARTER_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setQuestion(sample)}
                  className="text-left text-xs text-[#cde3d6] bg-[#0c2419]/80 hover:bg-[#0c2419] border border-[#204c37] rounded-lg px-3 py-2 transition"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="w-full rounded-xl bg-[#b5d970] hover:bg-[#c5e586] disabled:opacity-50 text-[#0c2419] font-semibold text-sm py-3 transition cursor-pointer"
          >
            {loading ? "Thinking..." : "Get Exam-Ready Answer"}
          </button>
        </form>

        {error && (
          <div className="rounded-xl bg-red-950/70 border border-red-700/60 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {answer && (
          <div className="bg-[#113122] border border-[#2b664a] rounded-2xl p-5 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-[#23543d] pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#b5d970]">
                AI Answer
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs px-2.5 py-1 rounded-lg bg-[#0c2419] text-[#cde3d6] border border-[#275c43] hover:border-[#b5d970]"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div className="text-sm leading-relaxed text-[#f4f1ea] whitespace-pre-wrap">
              {answer}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

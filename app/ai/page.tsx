"use client";

import React, { useState } from "react";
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
  const [subject, setSubject] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleAsk(e: React.FormEvent<HTMLFormElement>) {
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
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#f4f1ea",
        color: "#122b1f",
        padding: "24px 16px 48px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div style={{ maxWidth: "680px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <Link
            href="/"
            style={{
              color: "#16422e",
              textDecoration: "none",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            ← Back to Home
          </Link>
          <span
            style={{
              backgroundColor: "#16422e",
              color: "#d4ec9a",
              fontSize: "12px",
              fontWeight: 600,
              padding: "5px 12px",
              borderRadius: "999px",
            }}
          >
            KGP AI Study Engine
          </span>
        </div>

        <div
          style={{
            backgroundColor: "#16422e",
            color: "#ffffff",
            borderRadius: "20px",
            padding: "24px",
            marginBottom: "20px",
          }}
        >
          <h1 style={{ fontSize: "26px", fontWeight: 700, margin: "0 0 8px" }}>
            Ask KGP Study AI
          </h1>
          <p style={{ fontSize: "14px", color: "#cfe3d8", margin: 0, lineHeight: 1.5 }}>
            Solve previous year questions, summarize notes, and get exam-ready
            explanations tailored for KGP diploma subjects.
          </p>
        </div>

        <form
          onSubmit={handleAsk}
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid #dce3dc",
            borderRadius: "20px",
            padding: "20px",
            boxShadow: "0 4px 14px rgba(18, 43, 31, 0.05)",
          }}
        >
          <div style={{ marginBottom: "18px" }}>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "#3c5c4c",
                marginBottom: "8px",
              }}
            >
              Subject (Optional)
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Data Structures, Computer Networks..."
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "11px 14px",
                borderRadius: "12px",
                border: "1px solid #c7d4cb",
                fontSize: "14px",
                marginBottom: "10px",
              }}
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {QUICK_TOPICS.map((topic) => {
                const active = subject === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSubject(topic)}
                    style={{
                      fontSize: "12px",
                      padding: "6px 11px",
                      borderRadius: "999px",
                      border: active ? "1px solid #16422e" : "1px solid #cdd8d1",
                      backgroundColor: active ? "#16422e" : "#f4f1ea",
                      color: active ? "#ffffff" : "#16422e",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "#3c5c4c",
                marginBottom: "8px",
              }}
            >
              Your Question or PYQ
            </label>
            <textarea
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Paste a previous year question or ask any topic..."
              required
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "12px 14px",
                borderRadius: "12px",
                border: "1px solid #c7d4cb",
                fontSize: "14px",
                fontFamily: "inherit",
              }}
            />
          </div>

          <div style={{ marginBottom: "18px" }}>
            <p style={{ fontSize: "12px", color: "#527060", margin: "0 0 8px" }}>
              Try an example:
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {STARTER_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setQuestion(sample)}
                  style={{
                    textAlign: "left",
                    fontSize: "12px",
                    padding: "9px 12px",
                    borderRadius: "10px",
                    border: "1px solid #dce4de",
                    backgroundColor: "#f8f7f3",
                    color: "#1b3b2b",
                    cursor: "pointer",
                  }}
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !question.trim()}
            style={{
              width: "100%",
              padding: "13px",
              borderRadius: "12px",
              border: "none",
              backgroundColor: "#16422e",
              color: "#d4ec9a",
              fontSize: "15px",
              fontWeight: 700,
              cursor: loading ? "wait" : "pointer",
              opacity: loading || !question.trim() ? 0.6 : 1,
            }}
          >
            {loading ? "Thinking..." : "Get Exam-Ready Answer"}
          </button>
        </form>

        {error && (
          <div
            style={{
              marginTop: "16px",
              padding: "14px 16px",
              borderRadius: "12px",
              backgroundColor: "#fde8e8",
              border: "1px solid #f5b7b7",
              color: "#8a1f1f",
              fontSize: "13px",
              wordBreak: "break-word",
            }}
          >
            {error}
          </div>
        )}

        {answer && (
          <div
            style={{
              marginTop: "20px",
              backgroundColor: "#ffffff",
              border: "1px solid #cdd8d1",
              borderRadius: "20px",
              padding: "20px",
              boxShadow: "0 4px 14px rgba(18, 43, 31, 0.05)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #e4eae5",
                paddingBottom: "10px",
                marginBottom: "12px",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  color: "#16422e",
                }}
              >
                AI Answer
              </span>
              <button
                type="button"
                onClick={handleCopy}
                style={{
                  fontSize: "12px",
                  padding: "5px 10px",
                  borderRadius: "8px",
                  border: "1px solid #c7d4cb",
                  backgroundColor: "#f4f1ea",
                  color: "#16422e",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
            <div
              style={{
                fontSize: "14px",
                lineHeight: 1.65,
                whiteSpace: "pre-wrap",
                color: "#122b1f",
              }}
            >
              {answer}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

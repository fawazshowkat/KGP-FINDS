"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { SEMESTERS } from "@/lib/constants";

export default function AuthPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [semester, setSemester] = useState("3rd");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setNotice(""); setError("");
    const supabase = getSupabaseBrowser();
    if (!supabase) { setError("Database settings are missing. Complete the setup steps in README.md."); setBusy(false); return; }
    if (mode === "signup") {
      const { data, error: authError } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: fullName.trim(), semester } },
      });
      if (authError) setError(authError.message);
      else if (data.session) { router.push("/submit"); router.refresh(); }
      else setNotice("Account created. Check your email for the confirmation link, then sign in.");
    } else {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) setError(authError.message);
      else { router.push("/submit"); router.refresh(); }
    }
    setBusy(false);
  }

  return (
    <div className="auth-card">
      <div className="auth-tabs"><button className={mode === "signin" ? "active" : ""} onClick={() => { setMode("signin"); setError(""); setNotice(""); }}>Sign in</button><button className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setError(""); setNotice(""); }}>Create account</button></div>
      <form onSubmit={handleSubmit} className="form-stack">
        {mode === "signup" ? <>
          <label>Full name<input required maxLength={100} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" autoComplete="name" /></label>
          <label>Semester<select value={semester} onChange={(e) => setSemester(e.target.value)}>{SEMESTERS.map((s) => <option key={s}>{s}</option>)}</select></label>
        </> : null}
        <label>Email address<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" /></label>
        <label>Password<input required minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={mode === "signup" ? "new-password" : "current-password"} /></label>
        {error ? <p className="form-error">{error}</p> : null}
        {notice ? <p className="form-success">{notice}</p> : null}
        <button className="button button-primary full-button" disabled={busy}>{busy ? "Please wait..." : mode === "signup" ? "Create student account" : "Sign in"} <span>↗</span></button>
      </form>
      <p className="auth-footnote">Your account is for submitting and tracking learning resources. Admin approval is required before a submission becomes public.</p>
    </div>
  );
}

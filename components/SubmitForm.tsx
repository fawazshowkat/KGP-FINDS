"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE, RESOURCE_CATEGORIES, SEMESTERS } from "@/lib/constants";

export default function SubmitForm() {
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<string>("PYQs");
  const [semester, setSemester] = useState("3rd");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) { setChecking(false); return; }
    supabase.auth.getUser().then(({ data }: { data: { user: { id: string } | null } }) => { setUserId(data.user?.id ?? null); setChecking(false); });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setSuccess("");
    if (!file) { setError("Choose a PDF, Word or PowerPoint file first."); return; }
    if (file.size > MAX_FILE_SIZE) { setError("File is too large. The maximum size is 25 MB."); return; }
    if (!ACCEPTED_FILE_TYPES.includes(file.type) && !/\.(pdf|doc|docx|ppt|pptx)$/i.test(file.name)) { setError("File type not supported. Upload PDF, DOC, DOCX, PPT or PPTX."); return; }
    const supabase = getSupabaseBrowser();
    if (!supabase) { setError("Database settings are missing. Complete the setup steps in README.md."); return; }
    setBusy(true);
    const { data: authData } = await supabase.auth.getUser().then(({ data }: { data: { user: { id: string } | null } }) => { setUserId(data.user?.id ?? null); setChecking(false); });
    if (!user) { setError("Please sign in before submitting a resource."); setBusy(false); return; }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100);
    const filePath = `${user.id}/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from("kgp-resources").upload(filePath, file, { contentType: file.type || "application/octet-stream", upsert: false });
    if (uploadError) { setError(`Upload failed: ${uploadError.message}`); setBusy(false); return; }
    const { error: insertError } = await supabase.from("resource_submissions").insert({
      user_id: user.id, title: title.trim(), subject: subject.trim(), category,
      semester, description: description.trim() || null, file_path: filePath,
      file_name: file.name, mime_type: file.type || null, file_size: file.size,
      status: "pending",
    });
    if (insertError) {
      await supabase.storage.from("kgp-resources").remove([filePath]);
      setError(`Submission could not be saved: ${insertError.message}`);
    } else {
      setSuccess("Your resource has been submitted for review. It will appear in the public library after an admin approves it.");
      setTitle(""); setSubject(""); setDescription(""); setFile(null);
      const input = document.getElementById("resource-file") as HTMLInputElement | null;
      if (input) input.value = "";
    }
    setBusy(false);
  }

  if (checking) return <div className="empty-state"><span className="spinner" /> Checking your account...</div>;
  if (!userId) return <div className="notice-card"><h3>Sign in to contribute</h3><p>Student accounts are required so each submission has an accountable owner and can be reviewed by an admin.</p><a className="button button-primary" href="/auth">Sign in or create account ↗</a></div>;

  return <form className="submit-card form-stack" onSubmit={submit}>
    <div className="form-two-col">
      <label>Resource title<input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Computer Networks PYQ 2025" /></label>
      <label>Subject<input required maxLength={100} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Computer Networks" /></label>
      <label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}>{RESOURCE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Semester<select value={semester} onChange={(e) => setSemester(e.target.value)}>{SEMESTERS.map((s) => <option key={s}>{s}</option>)}</select></label>
    </div>
    <label>Description <span className="optional-label">(optional)</span><textarea rows={4} maxLength={600} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add useful details such as year, unit or practical number..." /></label>
    <label className="upload-zone" htmlFor="resource-file"><span className="upload-symbol">↑</span><strong>{file ? file.name : "Choose a document to upload"}</strong><span>{file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : "PDF, DOC, DOCX, PPT or PPTX · Maximum 25 MB"}</span><input id="resource-file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required /></label>
    {error ? <p className="form-error">{error}</p> : null}{success ? <p className="form-success">{success}</p> : null}
    <div className="submit-bottom"><p>Every upload is private until an admin approves it.</p><button disabled={busy} className="button button-primary">{busy ? "Uploading..." : "Submit for review"} <span>↗</span></button></div>
  </form>;
}

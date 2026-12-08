"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { RESOURCE_CATEGORIES, SEMESTERS } from "@/lib/constants";

type Submission = { id: string; user_id: string; title: string; subject: string; category: string; semester: string | null; description: string | null; file_path: string; file_name: string; status: string; created_at: string };

export default function AdminPanel() {
  const [state, setState] = useState<"loading" | "signedout" | "denied" | "ready" | "unconfigured">("loading");
  const [items, setItems] = useState<Submission[]>([]);
  const [filter, setFilter] = useState("pending");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({ title: "", subject: "", category: "PYQs", semester: "3rd", description: "" });

  async function load() {
    const supabase = getSupabaseBrowser();
    if (!supabase) { setState("unconfigured"); return; }
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { setState("signedout"); return; }
    const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", auth.user.id).maybeSingle();
    if (profileError || profile?.role !== "admin") { setState("denied"); return; }
    setState("ready");
    const query = supabase.from("resource_submissions").select("id,user_id,title,subject,category,semester,description,file_path,file_name,status,created_at").order("created_at", { ascending: false }).limit(150);
    const { data, error } = filter === "all" ? await query : await query.eq("status", filter);
    if (error) setNotice(`Could not load submissions: ${error.message}`);
    else setItems((data ?? []) as Submission[]);
  }

  useEffect(() => { void load(); /* filter changes reload list */ }, [filter]);

  async function moderate(item: Submission, status: "approved" | "rejected") {
    const supabase = getSupabaseBrowser(); if (!supabase) return;
    setBusyId(item.id); setNotice("");
    const { data: auth } = await supabase.auth.getUser();
    const { error } = await supabase.from("resource_submissions").update({ status, reviewed_by: auth.user?.id, reviewed_at: new Date().toISOString() }).eq("id", item.id);
    if (error) setNotice(error.message);
    else { setNotice(`Submission ${status}.`); await load(); }
    setBusyId(null);
  }

  function beginEdit(item: Submission) {
    setEditingId(item.id);
    setEditValues({ title: item.title, subject: item.subject, category: item.category, semester: item.semester ?? "3rd", description: item.description ?? "" });
  }

  async function saveEdit(item: Submission) {
    const supabase = getSupabaseBrowser(); if (!supabase) return;
    setBusyId(item.id); setNotice("");
    const { error } = await supabase.from("resource_submissions").update({
      title: editValues.title.trim(), subject: editValues.subject.trim(), category: editValues.category,
      semester: editValues.semester, description: editValues.description.trim() || null,
    }).eq("id", item.id);
    if (error) setNotice(`Could not save changes: ${error.message}`);
    else { setNotice("Submission details updated."); setEditingId(null); await load(); }
    setBusyId(null);
  }

  async function remove(item: Submission) {
    if (!window.confirm(`Permanently delete “${item.title}” and its uploaded file?`)) return;
    const supabase = getSupabaseBrowser(); if (!supabase) return;
    setBusyId(item.id); setNotice("");
    const { error: fileError } = await supabase.storage.from("kgp-resources").remove([item.file_path]);
    if (fileError) { setNotice(`Could not remove file: ${fileError.message}`); setBusyId(null); return; }
    const { error } = await supabase.from("resource_submissions").delete().eq("id", item.id);
    if (error) setNotice(error.message); else { setNotice("Submission and file deleted."); await load(); }
    setBusyId(null);
  }

  if (state === "loading") return <div className="empty-state"><span className="spinner" /> Verifying administrator access...</div>;
  if (state === "unconfigured") return <div className="notice-card"><h3>Database not connected</h3><p>Configure the Supabase values and run the SQL setup before using the admin dashboard.</p></div>;
  if (state === "signedout") return <div className="notice-card"><h3>Administrator sign-in required</h3><p>Sign in with the account that has been granted the admin role.</p><a className="button button-primary" href="/auth">Sign in ↗</a></div>;
  if (state === "denied") return <div className="notice-card"><h3>Access restricted</h3><p>This page is only available to accounts explicitly assigned the admin role in the database.</p></div>;

  return <div className="admin-panel">
    <div className="admin-toolbar"><div><span className="admin-label">MODERATION QUEUE</span><h2>Submissions</h2></div><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="pending">Pending review</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All submissions</option></select></div>
    {notice ? <p className="form-success">{notice}</p> : null}
    {items.length === 0 ? <div className="empty-state"><strong>No submissions in this view</strong><p>New student uploads will appear here.</p></div> : <div className="admin-list">{items.map((item) => <article className="admin-item" key={item.id}>
      <div className="admin-item-main"><div className="resource-card-top"><span className="resource-category">{item.category}</span><span className={`status-pill status-${item.status}`}>{item.status}</span></div><h3>{item.title}</h3><p>{item.subject} · {item.semester ?? "Semester not set"} · {item.file_name}</p><small>Uploader ID: {item.user_id.slice(0, 8)}… · {new Date(item.created_at).toLocaleString()}</small>{item.description ? <p className="resource-description">{item.description}</p> : null}
      {editingId === item.id ? <div className="admin-edit-form">
        <label>Title<input maxLength={120} value={editValues.title} onChange={(e) => setEditValues(v => ({ ...v, title: e.target.value }))} /></label>
        <label>Subject<input maxLength={100} value={editValues.subject} onChange={(e) => setEditValues(v => ({ ...v, subject: e.target.value }))} /></label>
        <div className="form-two-col"><label>Category<select value={editValues.category} onChange={(e) => setEditValues(v => ({ ...v, category: e.target.value }))}>{RESOURCE_CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label><label>Semester<select value={editValues.semester} onChange={(e) => setEditValues(v => ({ ...v, semester: e.target.value }))}>{SEMESTERS.map(s => <option key={s}>{s}</option>)}</select></label></div>
        <label>Description<textarea rows={3} maxLength={600} value={editValues.description} onChange={(e) => setEditValues(v => ({ ...v, description: e.target.value }))} /></label>
        <div className="admin-edit-buttons"><button disabled={busyId === item.id || !editValues.title.trim() || !editValues.subject.trim()} className="small-action approve" onClick={() => void saveEdit(item)}>Save changes</button><button className="small-action" onClick={() => setEditingId(null)}>Cancel</button></div>
      </div> : null}</div>
      <div className="admin-actions"><a className="download-link" href={`/api/admin/submissions/${item.id}/file`} target="_blank" rel="noreferrer">Preview file ↗</a><button disabled={busyId === item.id} className="small-action" onClick={() => editingId === item.id ? setEditingId(null) : beginEdit(item)}>Edit details</button>{item.status !== "approved" ? <button disabled={busyId === item.id} className="small-action approve" onClick={() => void moderate(item, "approved")}>Approve</button> : null}{item.status !== "rejected" ? <button disabled={busyId === item.id} className="small-action" onClick={() => void moderate(item, "rejected")}>Reject</button> : null}<button disabled={busyId === item.id} className="small-action danger" onClick={() => void remove(item)}>Delete</button></div>
    </article>)}</div>}
  </div>;
}

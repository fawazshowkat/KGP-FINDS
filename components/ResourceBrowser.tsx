"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { RESOURCE_CATEGORIES } from "@/lib/constants";

type Resource = {
  id: string;
  title: string;
  subject: string;
  category: string;
  semester: string | null;
  description: string | null;
  file_name: string;
  created_at: string;
};

export default function ResourceBrowser() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [category, setCategory] = useState("All resources");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) {
      setMessage("The resource library will appear here after the database is connected.");
      setLoading(false);
      return;
    }
    let active = true;
    supabase
      .from("resource_submissions")
      .select("id,title,subject,category,semester,description,file_name,created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data, error }: { data: Resource[] | null; error: unknown }) => {
        if (!active) return;
        if (error) setMessage("Could not load resources. Check the database setup and table policies.");
        else setResources((data ?? []) as Resource[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((item) => {
      const categoryMatch = category === "All resources" || item.category === category;
      const text = `${item.title} ${item.subject} ${item.file_name} ${item.description ?? ""}`.toLowerCase();
      return categoryMatch && (!q || text.includes(q));
    });
  }, [resources, category, search]);

  return (
    <div className="library-browser">
      <div className="filters-row">
        <label className="search-box"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, subject or file..." /></label>
        <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter category">
          <option>All resources</option>
          {RESOURCE_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      {loading ? <div className="empty-state"><span className="spinner" /> Loading library...</div> : null}
      {!loading && message ? <div className="empty-state"><span className="empty-icon">⌁</span><strong>Library setup in progress</strong><p>{message}</p></div> : null}
      {!loading && !message && filtered.length === 0 ? <div className="empty-state"><span className="empty-icon">⌕</span><strong>{resources.length ? "No matching resources" : "The library is waiting for its first upload"}</strong><p>{resources.length ? "Try another search or category." : "Sign in and contribute a useful file to get started."}</p><a href="/submit" className="text-link">Contribute a resource ↗</a></div> : null}
      {filtered.length > 0 ? (
        <div className="resource-grid">
          {filtered.map((item) => (
            <article className="resource-card" key={item.id}>
              <div className="resource-card-top"><span className="file-badge">PDF / DOC</span><span className="resource-category">{item.category}</span></div>
              <h3>{item.title}</h3>
              <p className="resource-subject">{item.subject}{item.semester ? ` · ${item.semester} Semester` : ""}</p>
              {item.description ? <p className="resource-description">{item.description}</p> : <p className="resource-description muted">Shared by the KGP student community.</p>}
              <div className="resource-card-bottom"><span className="file-name">{item.file_name}</span><a href={`/api/resources/${item.id}/download`} className="download-link">Download ↗</a></div>
            </article>
          ))}
        </div>
      ) : null}
      {!loading && !message && resources.length > 0 ? <div className="results-note">Showing {filtered.length} of {resources.length} approved resources</div> : null}
    </div>
  );
}

import ResourceBrowser from "@/components/ResourceBrowser";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content wrap">
          <div className="eyebrow"><span className="eyebrow-dot" /> THE STUDENT-POWERED KNOWLEDGE HUB</div>
          <h1>Find what you need.<br /><em>Share what you know.</em></h1>
          <p className="hero-copy">One library for question papers, notes, practical files, and an AI study assistant to help KGP students move forward.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#library">Explore resources <span>↗</span></a>
            <a className="button button-ghost" href="/ai">Ask Study AI <span>✦</span></a>
            <a className="button button-ghost" href="/submit">Contribute a file</a>
          </div>
          <div className="hero-meta"><span>✦ AI Study Assistant</span><span>✦ Community contributions</span><span>✦ Admin-reviewed uploads</span></div>
        </div>
        <div className="hero-side-note">KASHMIR GOVERNMENT POLYTECHNIC COLLEGE · SRINAGAR</div>
      </section>
      <section className="stats-strip wrap" aria-label="Library highlights">
        <div><strong>01</strong><span>Browse resources</span></div>
        <div><strong>02</strong><span>Ask Study AI</span></div>
        <div><strong>03</strong><span>Upload material</span></div>
        <div><strong>04</strong><span>Everyone benefits</span></div>
      </section>
      <section id="library" className="library-section wrap">
        <div className="section-heading">
          <div><div className="eyebrow muted-eyebrow">THE LIBRARY</div><h2>Study material, <em>all in one place.</em></h2></div>
          <p>Browse the approved collection. New student submissions appear here after admin review.</p>
        </div>
        <ResourceBrowser />
      </section>
      <section className="contribute-band">
        <div className="wrap contribute-inner">
          <div><div className="eyebrow">MAKE THE LIBRARY BETTER</div><h2>Have something useful?<br /><em>Pass it forward.</em></h2></div>
          <a className="button button-light" href="/submit">Upload a resource <span>↗</span></a>
        </div>
      </section>
    </>
  );
}

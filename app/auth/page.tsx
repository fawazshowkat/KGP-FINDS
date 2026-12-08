import AuthPanel from "@/components/AuthPanel";

export default function AuthPage() {
  return <section className="standalone-section wrap"><div className="auth-layout"><div className="auth-intro"><div className="eyebrow muted-eyebrow">WELCOME TO KGP FINDS</div><h1>Your campus library.<br /><em>One student account.</em></h1><p>Sign in to share notes, past papers and practical files with the KGP community.</p><a className="text-link" href="/">← Back to library</a></div><AuthPanel /></div></section>;
}

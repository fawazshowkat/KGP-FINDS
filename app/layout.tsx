import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "KGP FINDS | Student Resource Library",
  description: "A shared academic resource library for Kashmir Government Polytechnic College students.",
};

function SiteNav() {
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link href="/" className="brand" aria-label="KGP FINDS home">
          <span className="brand-mark">K</span>
          <span>KGP <b>FINDS</b><small>STUDENT RESOURCE LIBRARY</small></span>
        </Link>
        <nav className="nav-links">
          <Link href="/">Explore</Link>
          <Link href="/submit">Contribute</Link>
          <Link href="/admin">Admin</Link>
          <Link href="/auth" className="nav-cta">Sign in</Link>
        </nav>
      </div>
    </header>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteNav />
        <main>{children}</main>
        <footer className="site-footer">
          <div className="footer-inner">
            <span>© {new Date().getFullYear()} KGP FINDS</span>
            <span>Built for students, shared by students.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}

import AdminPanel from "@/components/AdminPanel";

export default function AdminPage() {
  return <section className="standalone-section wrap"><div className="page-intro"><div className="eyebrow muted-eyebrow">ADMINISTRATION</div><h1>Review the <em>community library.</em></h1><p>Approve, reject or remove student-submitted resources. Permissions are enforced by database policies, not just this screen.</p></div><AdminPanel /></section>;
}

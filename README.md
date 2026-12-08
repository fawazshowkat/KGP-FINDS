# KGP FINDS

A student resource portal for Kashmir Government Polytechnic College. Students can create accounts and submit study material; all uploads are private until an administrator approves them. Approved resources are discoverable by public visitors and are delivered through short-lived signed download links.

## Features

- Student email/password sign-up and sign-in.
- Student uploads for PYQs, assignments, notes, practical files, important questions, projects, lab reports, feedback and suggestions.
- PDF, DOC, DOCX, PPT and PPTX uploads up to 25 MB.
- Persistent PostgreSQL records and private object storage in Supabase.
- Pending / approved / rejected moderation workflow.
- Admin dashboard with approve, reject, preview and delete actions.
- Database Row Level Security (RLS) enforces student/admin permissions.
- Public visitors can see approved resource metadata and download only approved files.
- Responsive layout for phones and desktops.

## 1. Create the Supabase project

1. Open [Supabase](https://database.new) and create a project.
2. Open **Project Settings → API** (or the Connect dialog) and copy the Project URL and publishable key.
3. Open **SQL Editor**, create a new query, paste the full contents of `supabase/setup.sql`, and run it.
4. In **Authentication → URL Configuration**, set the Site URL to your local address while developing (`http://localhost:3000`). Add your eventual deployed URL to Redirect URLs.
5. Under **Authentication → Providers → Email**, choose whether email confirmation is required. If enabled, configure the email provider and confirm the test account from its inbox.

The SQL creates the profile/resource tables, role checks, RLS policies, and a **private** storage bucket named `kgp-resources`.

## 2. Configure the application

Copy `.env.example` to `.env.local` and set:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SECRET
```

Find a server-only secret key (`sb_secret_...`) or the legacy `service_role` key in Supabase Project Settings → API Keys. It is used only by the server route which checks that a file is approved before creating a short-lived download link. **Never put this key in a `NEXT_PUBLIC_` variable, in browser code, or in GitHub.** Keep `.env.local` private; it is already ignored by `.gitignore`.

Install Node.js 20.9 or newer, then install and run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## 3. Make your account an administrator

1. Sign up through the website with the email address you will use as the site administrator.
2. In Supabase → Authentication → Users, find that account and copy its User UID.
3. Run this statement in the SQL Editor, replacing the value with that UID:

```sql
update public.profiles
set role = 'admin'
where id = 'PASTE-YOUR-USER-UID-HERE';
```

Only use this operation for accounts you personally authorize as admins. New registrations are always assigned the `student` role by a database trigger; a sign-up form cannot select or change its role.

## 4. Deploy with Vercel and GitHub

1. Push this project to your GitHub repository named `KGP-FINDS`.
2. In [Vercel](https://vercel.com), choose **Add New → Project**, import `KGP-FINDS`, and keep the default Next.js build settings.
3. In Vercel → Project Settings → Environment Variables, add the same three values from `.env.local`. The service secret must be configured as a server-side environment variable and must not be public.
4. Deploy. Add the resulting Vercel URL to Supabase Authentication → URL Configuration as the Site URL and an allowed Redirect URL.
5. Redeploy after changing environment variables.

Every push to the connected GitHub branch will trigger a new Vercel deployment once the integration is enabled.

## 5. Admin workflow

Students sign in and use **Contribute**. The file is uploaded into their own UID folder in the private bucket, then a `pending` database record is created. Admins use **Admin** to approve, reject or delete submissions. Only `approved` records are visible in the public library. Public downloads pass through a server endpoint which checks approval status and returns a 60-second signed URL.

## Security notes

- RLS is enabled on both public tables.
- Students may insert only their own `pending` records and cannot change review status or reviewer fields.
- Only users with `profiles.role = 'admin'` can moderate or delete any submission.
- Storage is private; the website does not expose raw storage object URLs.
- Public download requests are checked server-side against the current approval status.
- The Supabase service key is used only in server-side code. Do not expose or commit it.
- Before accepting real submissions, test a student account and an admin account in separate browser sessions.

## Notes / current boundaries

- This starter uses email/password auth. Add OAuth, profile editing, pagination, reporting and analytics as later improvements if needed.
- Admin preview is intentionally protected by a server-side role check.
- The GitHub repository and Vercel project must be created in your own accounts. This source bundle does not claim those accounts or services have already been provisioned.

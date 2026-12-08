import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const admin = getSupabaseAdmin();
  if (!url || !key || !admin) return NextResponse.json({ error: "Server is not configured." }, { status: 503 });

  const cookieStore = await cookies();
  const sessionClient = createServerClient(url, key, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(values) { for (const { name, value, options } of values) cookieStore.set(name, value, options); },
    },
  });
  const { data: claims } = await sessionClient.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const { data: profile } = await admin.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });

  const { data: item } = await admin.from("resource_submissions").select("file_path").eq("id", id).maybeSingle();
  if (!item) return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  const { data: signed, error } = await admin.storage.from("kgp-resources").createSignedUrl(item.file_path, 60);
  if (error || !signed?.signedUrl) return NextResponse.json({ error: "Could not create preview link." }, { status: 500 });
  return NextResponse.redirect(signed.signedUrl, { headers: { "Cache-Control": "no-store" } });
}

import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "Download service is not configured." }, { status: 503 });

  const { data, error } = await admin
    .from("resource_submissions")
    .select("file_path,status")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (error || !data) return NextResponse.json({ error: "Resource not found or not approved." }, { status: 404 });
  const { data: signed, error: signError } = await admin.storage
    .from("kgp-resources")
    .createSignedUrl(data.file_path, 60);
  if (signError || !signed?.signedUrl) return NextResponse.json({ error: "Could not create download link." }, { status: 500 });
  return NextResponse.redirect(signed.signedUrl, { headers: { "Cache-Control": "no-store" } });
}

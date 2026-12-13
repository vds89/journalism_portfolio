import { isSupabaseConfigured } from "@/lib/config";
import { admin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Controllo di salute + attività giornaliera (Vercel Cron) che evita la pausa per inattività
 * del progetto Supabase Free. Non espone dati.
 */
export async function GET() {
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  if (!isSupabaseConfigured()) return Response.json({ ok: false, database: "non configurato" }, { status: 503, headers });
  const { error } = await admin().from("profile").select("id").eq("id", 1).maybeSingle();
  if (error) return Response.json({ ok: false, database: "errore" }, { status: 503, headers });
  return Response.json({ ok: true }, { headers });
}

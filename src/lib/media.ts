import "server-only";
import { getAdminEmail } from "./auth";
import { isSupabaseConfigured, isDemo } from "./config";
import { admin, BUCKET } from "./supabase-admin";

export type MediaKind = "article" | "podcast" | "project" | "profile" | "hero";
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface Resolved { path: string; isPublic: boolean }

/** Individua il file e se il visitatore anonimo può vederlo. Non restituisce nulla se manca. */
async function lookup(kind: MediaKind, field: "image" | "pdf", id: string): Promise<Resolved | null> {
  const db = admin();
  if (kind === "article") {
    const { data } = await db.from("articles")
      .select("image_path, pdf_path, pdf_visible, status, rights_confirmed").eq("id", id).maybeSingle();
    if (!data) return null;
    const path = field === "pdf" ? data.pdf_path : data.image_path;
    if (!path) return null;
    const isPublic = data.status === "published" && data.rights_confirmed && (field === "image" || data.pdf_visible);
    return { path, isPublic };
  }
  if (field === "pdf") return null;
  if (kind === "profile" || kind === "hero") {
    const col = kind === "hero" ? "hero_image_path" : "portrait_path";
    const { data } = await db.from("profile").select(col).eq("id", 1).maybeSingle();
    const path = (data as unknown as Record<string, string | null> | null)?.[col];
    return path ? { path, isPublic: true } : null;
  }
  const table = kind === "podcast" ? "podcasts" : "projects";
  const { data } = await db.from(table).select("image_path, published").eq("id", id).maybeSingle();
  return data?.image_path ? { path: data.image_path, isPublic: Boolean(data.published) } : null;
}

/** Restituisce la risposta HTTP con il file, oppure 404 (identico per "non esiste" e "non autorizzato"). */
export async function serveMedia(kind: MediaKind, field: "image" | "pdf", id: string): Promise<Response> {
  const notFound = () => new Response("Non trovato", { status: 404, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
  if (isDemo()) return serveDemoImage(kind, id);
  if (!isSupabaseConfigured() || (kind !== "profile" && kind !== "hero" && !UUID_RE.test(id))) return notFound();

  const found = await lookup(kind, field, id);
  if (!found) return notFound();
  const isPublic = found.isPublic;
  if (!isPublic) {
    if (!(await getAdminEmail())) return notFound();
  }

  const { data, error } = await admin().storage.from(BUCKET).download(found.path);
  if (error || !data) return notFound();

  const headers = new Headers({
    "Content-Type": data.type || (field === "pdf" ? "application/pdf" : "application/octet-stream"),
    "Content-Disposition": field === "pdf" ? 'inline; filename="documento.pdf"' : "inline",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
    // I PDF non vanno mai in cache condivisa: il ritiro deve avere effetto immediato.
    "Cache-Control": field === "image" && isPublic ? "public, max-age=60, s-maxage=60" : "private, no-store",
  });
  if (field === "pdf") headers.set("Content-Security-Policy", "sandbox");
  return new Response(data.stream(), { status: 200, headers });
}


/** Solo sviluppo con DEMO_DATA=true: immagini di esempio dalla cartella locale `import/`, mai in produzione. */
async function serveDemoImage(kind: MediaKind, id: string): Promise<Response> {
  const { readdir, readFile } = await import("node:fs/promises");
  const path = await import("node:path");
  const dir = path.join(process.cwd(), "import", "covers-da-caricare");
  try {
    const files = (await readdir(dir)).filter((f) => f.endsWith(".jpg")).sort();
    if (!files.length) throw new Error("vuota");
    const n = Number.parseInt(id.slice(-4), 16) || 0;
    const pick = kind === "hero" ? files[files.length - 3] ?? files[0] : files[n % files.length];
    return new Response(await readFile(path.join(dir, pick)), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" } });
  } catch {
    return new Response("Non trovato", { status: 404 });
  }
}

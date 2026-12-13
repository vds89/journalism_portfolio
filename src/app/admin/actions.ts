"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { getAdminEmail, isAdminEmail, requireAdminAction } from "@/lib/auth";
import { adminGetArticle } from "@/lib/admin-data";
import { slugify } from "@/lib/format";
import { admin, BUCKET } from "@/lib/supabase-admin";
import { sessionClient } from "@/lib/supabase-server";
import { checkUploadedContent, checkUploadRequest, extensionFor, type UploadField } from "@/lib/uploads";
import { fetchPageMetadata, type PageMetadata } from "@/lib/url-metadata";
import {
  articleSchema, firstError, PASSWORD_MIN, podcastSchema, profileSchema, projectSchema, publishProblem,
} from "@/lib/validation";
import { HOME_FEATURED_MAX } from "@/lib/types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");
const on = (fd: FormData, k: string) => fd.get(k) === "on";

function flash(path: string, kind: "ok" | "err", text: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}${kind}=${encodeURIComponent(text)}`);
}

function dbError(path: string, message: string): never {
  console.error("[admin] errore database:", message);
  return flash(path, "err", "Operazione non riuscita. Riprova; se il problema persiste controlla la connessione al database.");
}

// ---------------------------------------------------------------- sessione

export async function login(fd: FormData) {
  const email = str(fd, "email").trim();
  const password = str(fd, "password");
  if (!isAdminEmail(email)) return flash("/admin/login", "err", "Credenziali non valide.");
  const supabase = await sessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return flash("/admin/login", "err", "Credenziali non valide.");
  if (!(await getAdminEmail())) {
    await supabase.auth.signOut();
    return flash("/admin/login", "err", "Accesso non consentito.");
  }
  redirect("/admin");
}

export async function changePassword(fd: FormData) {
  const email = await requireAdminAction();
  const current = str(fd, "current");
  const next = str(fd, "next");
  const confirm = str(fd, "confirm");
  const back = "/admin/account";
  if (next.length < PASSWORD_MIN) return flash(back, "err", `La nuova password deve avere almeno ${PASSWORD_MIN} caratteri.`);
  if (next !== confirm) return flash(back, "err", "Le due password nuove non coincidono.");
  if (next === current) return flash(back, "err", "La nuova password deve essere diversa da quella attuale.");
  const supabase = await sessionClient();
  const check = await supabase.auth.signInWithPassword({ email, password: current });
  if (check.error) return flash(back, "err", "La password attuale non è corretta.");
  const { error } = await supabase.auth.updateUser({ password: next });
  if (error) return flash(back, "err", "La password non rispetta le regole di sicurezza (lunghezza e complessità). Provane un'altra.");
  return flash(back, "ok", "Password cambiata.");
}

export async function logout() {
  const supabase = await sessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------------------------------------------------------------- articoli

function articleInput(fd: FormData) {
  return articleSchema.safeParse({
    title: str(fd, "title"), outlet: str(fd, "outlet"), topic: str(fd, "topic"), summary: str(fd, "summary"),
    body_text: str(fd, "body_text"), original_url: str(fd, "original_url"), published_on: str(fd, "published_on"),
    image_alt: str(fd, "image_alt"), image_credit: str(fd, "image_credit"),
    paywalled: on(fd, "paywalled"), rights_confirmed: on(fd, "rights_confirmed"), pdf_visible: on(fd, "pdf_visible"),
  });
}

export async function createArticle(fd: FormData) {
  await requireAdminAction();
  const parsed = articleInput(fd);
  if (!parsed.success) return flash("/admin/articoli/nuovo", "err", firstError(parsed.error));
  const base = slugify(parsed.data.title);
  for (let attempt = 0; attempt < 6; attempt++) {
    const slug = attempt === 0 ? base : `${base}-${attempt + 1}`;
    // Le visibilità del PDF si attivano solo dopo il caricamento, nella pagina di modifica.
    const { data, error } = await admin().from("articles")
      .insert({ ...parsed.data, pdf_visible: false, slug, status: "draft" }).select("id").single();
    if (!error && data) return flash(`/admin/articoli/${data.id}`, "ok", "Bozza creata. Ora puoi caricare immagine e PDF.");
    if (error?.code !== "23505") return dbError("/admin/articoli/nuovo", error?.message ?? "insert");
  }
  return flash("/admin/articoli/nuovo", "err", "Impossibile generare un indirizzo univoco per il titolo.");
}

export async function saveArticle(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const back = `/admin/articoli/${id}`;
  const parsed = articleInput(fd);
  if (!parsed.success) return flash(back, "err", firstError(parsed.error));
  const current = await adminGetArticle(id);
  if (!current) return flash("/admin/articoli", "err", "Articolo non trovato.");
  const next = { ...current, ...parsed.data };
  if (current.status === "published") {
    const problem = publishProblem(next);
    if (problem) return flash(back, "err", `Modifiche non salvate: ${problem}`);
  }
  const { error } = await admin().from("articles").update(parsed.data).eq("id", id);
  if (error) return dbError(back, error.message);
  return flash(back, "ok", "Articolo salvato.");
}

export async function setArticleStatus(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const to = str(fd, "to");
  const back = str(fd, "back") === "list" ? "/admin/articoli" : `/admin/articoli/${id}`;
  const article = await adminGetArticle(id);
  if (!article) return flash("/admin/articoli", "err", "Articolo non trovato.");

  if (to === "published") {
    const problem = publishProblem(article);
    if (problem) return flash(back, "err", problem);
    const { error } = await admin().from("articles")
      .update({ status: "published", published_on: article.published_on ?? new Date().toISOString().slice(0, 10) }).eq("id", id);
    if (error) return dbError(back, error.message);
    return flash(back, "ok", article.status === "withdrawn" ? "Articolo ripristinato." : "Articolo pubblicato.");
  }
  if (to === "withdrawn") {
    // Il ritiro libera anche il posto in Home; PDF e immagini diventano subito inaccessibili al pubblico.
    const { error } = await admin().from("articles").update({ status: "withdrawn", featured_position: null }).eq("id", id);
    if (error) return dbError(back, error.message);
    return flash(back, "ok", "Articolo ritirato: non è più visibile e il PDF non è più accessibile.");
  }
  return flash(back, "err", "Operazione non valida.");
}

export async function deleteArticle(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const article = await adminGetArticle(id);
  if (!article) return flash("/admin/articoli", "err", "Articolo non trovato.");
  if (article.status === "published") return flash("/admin/articoli", "err", "Ritira l’articolo prima di eliminarlo.");
  const { error } = await admin().from("articles").delete().eq("id", id);
  if (error) return dbError("/admin/articoli", error.message);
  const files = [article.image_path, article.pdf_path].filter((p): p is string => Boolean(p));
  if (files.length) await admin().storage.from(BUCKET).remove(files);
  return flash("/admin/articoli", "ok", "Articolo eliminato.");
}

// ---------------------------------------------------------------- Home

async function featuredIds(): Promise<string[]> {
  const { data } = await admin().from("articles").select("id").not("featured_position", "is", null).order("featured_position");
  return (data ?? []).map((r) => r.id as string);
}

async function writeFeaturedOrder(ids: string[]): Promise<string | null> {
  const db = admin();
  const cleared = await db.from("articles").update({ featured_position: null }).not("featured_position", "is", null);
  if (cleared.error) return cleared.error.message;
  for (let i = 0; i < ids.length; i++) {
    const { error } = await db.from("articles").update({ featured_position: i + 1 }).eq("id", ids[i]);
    if (error) return error.message;
  }
  return null;
}

export async function featureArticle(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const article = await adminGetArticle(id);
  if (!article || article.status !== "published") return flash("/admin/home", "err", "Solo gli articoli pubblicati possono andare in Home.");
  const ids = await featuredIds();
  if (ids.includes(id)) return flash("/admin/home", "ok", "Già in Home.");
  if (ids.length >= HOME_FEATURED_MAX) return flash("/admin/home", "err", `In Home ci sono già ${HOME_FEATURED_MAX} articoli: rimuovine uno prima.`);
  const err = await writeFeaturedOrder([...ids, id]);
  return err ? dbError("/admin/home", err) : flash("/admin/home", "ok", "Articolo aggiunto alla Home.");
}

export async function unfeatureArticle(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const err = await writeFeaturedOrder((await featuredIds()).filter((x) => x !== id));
  return err ? dbError("/admin/home", err) : flash("/admin/home", "ok", "Articolo tolto dalla Home.");
}

export async function moveFeatured(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const dir = str(fd, "dir") === "up" ? -1 : 1;
  const ids = await featuredIds();
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return flash("/admin/home", "ok", "Ordine invariato.");
  [ids[i], ids[j]] = [ids[j], ids[i]];
  const err = await writeFeaturedOrder(ids);
  return err ? dbError("/admin/home", err) : flash("/admin/home", "ok", "Ordine aggiornato.");
}

// ---------------------------------------------------------------- podcast e progetti

export async function savePodcast(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const parsed = podcastSchema.safeParse({
    title: str(fd, "title"), description: str(fd, "description"), youtube_url: str(fd, "youtube_url"),
    spotify_url: str(fd, "spotify_url"), image_alt: str(fd, "image_alt"),
    position: Number(str(fd, "position") || 0), published: on(fd, "published"),
  });
  const back = id ? `/admin/podcast/${id}` : "/admin/podcast/nuovo";
  if (!parsed.success) return flash(back, "err", firstError(parsed.error));
  if (parsed.data.published && !parsed.data.youtube_url && !parsed.data.spotify_url) {
    return flash(back, "err", "Per pubblicare un podcast inserisci almeno un link YouTube o Spotify.");
  }
  if (id) {
    const { error } = await admin().from("podcasts").update(parsed.data).eq("id", id);
    return error ? dbError(back, error.message) : flash(back, "ok", "Podcast salvato.");
  }
  const { data, error } = await admin().from("podcasts").insert(parsed.data).select("id").single();
  if (error || !data) return dbError(back, error?.message ?? "insert");
  return flash(`/admin/podcast/${data.id}`, "ok", "Podcast creato. Ora puoi caricare la copertina.");
}

export async function deletePodcast(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const { data } = await admin().from("podcasts").select("image_path").eq("id", id).maybeSingle();
  const { error } = await admin().from("podcasts").delete().eq("id", id);
  if (error) return dbError("/admin/podcast", error.message);
  if (data?.image_path) await admin().storage.from(BUCKET).remove([data.image_path]);
  return flash("/admin/podcast", "ok", "Podcast eliminato.");
}

export async function saveProject(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const parsed = projectSchema.safeParse({
    title: str(fd, "title"), kind: str(fd, "kind"), description: str(fd, "description"), url: str(fd, "url"),
    image_alt: str(fd, "image_alt"), position: Number(str(fd, "position") || 0), published: on(fd, "published"),
  });
  const back = id ? `/admin/progetti/${id}` : "/admin/progetti/nuovo";
  if (!parsed.success) return flash(back, "err", firstError(parsed.error));
  if (id) {
    const { error } = await admin().from("projects").update(parsed.data).eq("id", id);
    return error ? dbError(back, error.message) : flash(back, "ok", "Progetto salvato.");
  }
  const { data, error } = await admin().from("projects").insert(parsed.data).select("id").single();
  if (error || !data) return dbError(back, error?.message ?? "insert");
  return flash(`/admin/progetti/${data.id}`, "ok", "Progetto creato. Ora puoi caricare l’immagine.");
}

export async function deleteProject(fd: FormData) {
  await requireAdminAction();
  const id = str(fd, "id");
  const { data } = await admin().from("projects").select("image_path").eq("id", id).maybeSingle();
  const { error } = await admin().from("projects").delete().eq("id", id);
  if (error) return dbError("/admin/progetti", error.message);
  if (data?.image_path) await admin().storage.from(BUCKET).remove([data.image_path]);
  return flash("/admin/progetti", "ok", "Progetto eliminato.");
}

export async function setProjectsVisible(fd: FormData) {
  await requireAdminAction();
  const show = str(fd, "show") === "1";
  const { error } = await admin().from("profile").update({ show_projects: show }).eq("id", 1);
  if (error) return dbError("/admin/progetti", error.message);
  return flash("/admin/progetti", "ok", show ? "La sezione «Altri progetti» è di nuovo visibile nel sito." : "La sezione «Altri progetti» è nascosta nel sito (Home e menu).");
}

// ---------------------------------------------------------------- profilo

export async function saveProfile(fd: FormData) {
  await requireAdminAction();
  const parsed = profileSchema.safeParse({
    headline: str(fd, "headline"), bio_short: str(fd, "bio_short"), bio_long: str(fd, "bio_long"),
    areas: str(fd, "areas"), services: str(fd, "services"), public_email: str(fd, "public_email"),
    linkedin_url: str(fd, "linkedin_url"), instagram_url: str(fd, "instagram_url"), portrait_alt: str(fd, "portrait_alt"),
  });
  if (!parsed.success) return flash("/admin/profilo", "err", firstError(parsed.error));
  const { error } = await admin().from("profile").update(parsed.data).eq("id", 1);
  return error ? dbError("/admin/profilo", error.message) : flash("/admin/profilo", "ok", "Profilo salvato.");
}

// ---------------------------------------------------------------- file (chiamate dal browser)

export type UploadKind = "article" | "podcast" | "project" | "profile" | "hero";
type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

const TARGETS: Record<UploadKind, { table: string; image: string; pdf?: string }> = {
  article: { table: "articles", image: "image_path", pdf: "pdf_path" },
  podcast: { table: "podcasts", image: "image_path" },
  project: { table: "projects", image: "image_path" },
  profile: { table: "profile", image: "portrait_path" },
  hero: { table: "profile", image: "hero_image_path" },
};

const rowKey = (kind: UploadKind, id: string) => (kind === "profile" || kind === "hero" ? 1 : id);

function column(kind: UploadKind, field: UploadField): string | null {
  return field === "pdf" ? TARGETS[kind].pdf ?? null : TARGETS[kind].image;
}

/** Passo 1: valida la richiesta e restituisce un token per caricare direttamente nello storage. */
export async function requestUpload(input: {
  kind: UploadKind; id: string; field: UploadField; contentType: string; size: number;
}): Promise<Result<{ path: string; token: string }>> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }
  const { kind, id, field } = input;
  if (!TARGETS[kind] || !column(kind, field)) return { ok: false, error: "Tipo di file non previsto per questo contenuto." };
  const problem = checkUploadRequest(field, input.contentType, input.size);
  if (problem) return { ok: false, error: problem };
  const exists = await admin().from(TARGETS[kind].table).select("id", { head: true, count: "exact" }).eq("id", rowKey(kind, id));
  if (exists.error || !exists.count) return { ok: false, error: "Contenuto non trovato." };

  const path = `${kind}/${id}/${field}-${randomUUID()}.${extensionFor(input.contentType)}`;
  const { data, error } = await admin().storage.from(BUCKET).createSignedUploadUrl(path);
  if (error || !data) return { ok: false, error: "Impossibile avviare il caricamento. Riprova." };
  return { ok: true, path, token: data.token };
}

/** Passo 2: controlla il file caricato (dimensione e firma reale), lo collega al contenuto e rimuove il precedente. */
export async function confirmUpload(input: { kind: UploadKind; id: string; field: UploadField; path: string }): Promise<Result> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }
  const { kind, id, field, path } = input;
  const col = TARGETS[kind] && column(kind, field);
  if (!col || !path.startsWith(`${kind}/${id}/${field}-`) || path.includes("..")) return { ok: false, error: "Richiesta non valida." };

  const storage = admin().storage.from(BUCKET);
  const { data: blob, error } = await storage.download(path);
  if (error || !blob) return { ok: false, error: "Il file non risulta caricato. Riprova." };
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const problem = checkUploadedContent(field, bytes);
  if (problem) {
    await storage.remove([path]);
    return { ok: false, error: problem };
  }

  const table = TARGETS[kind].table;
  const key = rowKey(kind, id);
  const { data: old } = await admin().from(table).select(col).eq("id", key).maybeSingle();
  const patch: Record<string, unknown> = { [col]: path };
  if (kind === "article" && field === "pdf") patch.pdf_visible = false;
  const { error: upErr } = await admin().from(table).update(patch).eq("id", key);
  if (upErr) {
    await storage.remove([path]);
    return { ok: false, error: "Salvataggio non riuscito. Riprova." };
  }
  const previous = (old as unknown as Record<string, string | null> | null)?.[col];
  if (previous && previous !== path) await storage.remove([previous]);
  return { ok: true };
}

export async function removeAsset(input: { kind: UploadKind; id: string; field: UploadField }): Promise<Result> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }
  const { kind, id, field } = input;
  const col = TARGETS[kind] && column(kind, field);
  if (!col) return { ok: false, error: "Richiesta non valida." };
  const table = TARGETS[kind].table;
  const key = rowKey(kind, id);
  const { data: old } = await admin().from(table).select(col).eq("id", key).maybeSingle();
  const patch: Record<string, unknown> = { [col]: null };
  if (kind === "article" && field === "pdf") patch.pdf_visible = false;
  if (kind === "article" && field === "image") patch.image_alt = "";
  const { error } = await admin().from(table).update(patch).eq("id", key);
  if (error) return { ok: false, error: "Operazione non riuscita. Riprova." };
  const previous = (old as unknown as Record<string, string | null> | null)?.[col];
  if (previous) await admin().storage.from(BUCKET).remove([previous]);
  return { ok: true };
}

export async function fetchMetadata(url: string): Promise<Result<{ data: PageMetadata }>> {
  try {
    await requireAdminAction();
  } catch {
    return { ok: false, error: "Sessione scaduta: accedi di nuovo." };
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("protocollo");
    return { ok: true, data: await fetchPageMetadata(parsed.toString()) };
  } catch {
    return { ok: false, error: "Non è stato possibile leggere i dati dalla pagina (sito protetto o non raggiungibile). Compila i campi a mano." };
  }
}

import { z } from "zod";

const isHttpUrl = (v: string) => {
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

const text = (label: string, max: number) =>
  z.string().trim().max(max, `${label}: massimo ${max} caratteri.`);
const required = (label: string, max: number) =>
  z.string().trim().min(1, `${label} è obbligatorio.`).max(max, `${label}: massimo ${max} caratteri.`);
const optionalUrl = (label: string) =>
  z.string().trim().max(2000, `${label}: indirizzo troppo lungo.`)
    .refine((v) => v === "" || isHttpUrl(v), `${label}: inserisci un indirizzo che inizia con http:// o https://.`)
    .transform((v) => (v === "" ? null : v));
const optionalDate = z.string().trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Data non valida.")
  .transform((v) => (v === "" ? null : v));

export const articleSchema = z.object({
  title: required("Titolo", 300),
  outlet: text("Testata", 120),
  topic: text("Tema", 120),
  summary: text("Sintesi", 600),
  body_text: text("Testo", 100000),
  original_url: optionalUrl("URL originale"),
  published_on: optionalDate,
  image_alt: text("Testo alternativo", 300),
  image_credit: text("Credito immagine", 200),
  paywalled: z.boolean(),
  rights_confirmed: z.boolean(),
  pdf_visible: z.boolean(),
});

export const podcastSchema = z.object({
  title: required("Titolo", 200),
  description: text("Descrizione", 1500),
  youtube_url: optionalUrl("Link YouTube"),
  spotify_url: optionalUrl("Link Spotify"),
  image_alt: text("Testo alternativo", 300),
  position: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const projectSchema = z.object({
  title: required("Titolo", 200),
  kind: text("Tipologia", 80),
  description: text("Descrizione", 1500),
  url: optionalUrl("Link"),
  image_alt: text("Testo alternativo", 300),
  position: z.number().int().min(0).max(9999),
  published: z.boolean(),
});

export const profileSchema = z.object({
  headline: required("Titolo del profilo", 200),
  bio_short: text("Bio breve", 800),
  bio_long: text("Bio estesa", 10000),
  areas: text("Ambiti", 1000),
  services: text("Servizi", 1000),
  public_email: z.string().trim().max(200)
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Email pubblica non valida.")
    .transform((v) => (v === "" ? null : v)),
  linkedin_url: optionalUrl("LinkedIn"),
  instagram_url: optionalUrl("Instagram"),
  portrait_alt: text("Testo alternativo", 300),
});

export function firstError(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Dati non validi.";
}

export type Publishable = {
  title: string;
  original_url: string | null;
  body_text: string;
  image_path: string | null;
  image_alt: string;
  pdf_path: string | null;
  pdf_visible: boolean;
  rights_confirmed: boolean;
};

/** Regole da rispettare prima di rendere pubblico un articolo. Restituisce il primo problema, se c'è. */
export function publishProblem(a: Publishable): string | null {
  if (!a.title.trim()) return "Manca il titolo.";
  const hasMaterial = Boolean(a.image_path || a.pdf_path || a.body_text.trim());
  if (hasMaterial && !a.rights_confirmed) {
    return "Conferma di avere l’autorizzazione a pubblicare immagine, PDF e testo prima di pubblicare.";
  }
  if (a.image_path && !a.image_alt.trim()) return "Aggiungi il testo alternativo dell’immagine.";
  if (!a.original_url && !a.body_text.trim()) {
    return "Senza URL originale serve il testo dell’articolo: la scheda aprirà una pagina interna.";
  }
  if (a.pdf_visible && !a.pdf_path) return "Hai attivato il PDF ma non ne hai caricato uno.";
  return null;
}

export const PASSWORD_MIN = 12;
